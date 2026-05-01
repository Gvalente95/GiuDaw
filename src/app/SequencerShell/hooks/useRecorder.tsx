import { useEffect, useRef, useState } from "react";
import { usePlaybackContext } from "contexts/Playback_Context";
import { useDataContext } from "contexts/Data_Context";
import * as Tone from "tone";
import { buildAudioRegionImages, cloneAudioBuffer, placeRegion, updateRegionDisplay } from "models/region/utils";
import { useTrackLaneContext } from "contexts/TrackLane_Context";
import { GlobalContextMerged, useGlobalContextMerged } from "contexts/Global_Context";
import { createAudioRegion, createMidiRegion } from "models/region/factory";

function trimAudioBuffer(buffer: AudioBuffer, trimStartMs: number, keepDurationMs?: number): AudioBuffer {
  const sampleRate = buffer.sampleRate;
  const trimStartSamples = Math.floor((trimStartMs / 1000) * sampleRate);
  let newLength = buffer.length - trimStartSamples;
  if (keepDurationMs !== undefined) {
    const keepSamples = Math.floor((keepDurationMs / 1000) * sampleRate);
    newLength = Math.max(Math.min(keepSamples, buffer.length - trimStartSamples), 1);
  }
  const ctx = Tone.getContext().rawContext;
  const trimmed = ctx.createBuffer(buffer.numberOfChannels, newLength, sampleRate);

  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const oldData = buffer.getChannelData(ch);
    const newData = trimmed.getChannelData(ch);
    for (let i = 0; i < newLength; i++) {
      newData[i] = oldData[i + trimStartSamples] || 0;
    }
  }
  return trimmed;
}

export async function blobToAudioBuffer(blob: Blob) {
  const ctx = Tone.getContext().rawContext;
  const arrayBuffer = await blob.arrayBuffer();
  return await ctx.decodeAudioData(arrayBuffer);
}

interface useRecorderReturn {
  startRecorder: () => void;
  stopRecorder: () => void;
  recorderIsRunning: boolean;
  recorderIsStarted: boolean;
}
export function useRecorder(): useRecorderReturn {
  const { recordedBlobRef, recStartMs, recRegionsCreated } = usePlaybackContext();
  const { setRegions } = useDataContext();
  const { playheadMs } = useTrackLaneContext();
  const allContextMerged = useGlobalContextMerged();

  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [recorderIsRunning, setRecorderIsRunning] = useState(false);
  const [recorderIsStarted, setRecorderIsStarted] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<any[]>([]);
  const playheadRef = useRef(playheadMs);
  const recStartRef = useRef(0);
  const recorderStartOffset = useRef(0);

  useEffect(() => {
    playheadRef.current = playheadMs;
  }, [playheadMs]);

  async function startRecorder() {
    setRecorderIsStarted(true);
    recStartRef.current = recStartMs;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    recorderRef.current = new MediaRecorder(stream);
    audioChunksRef.current = [];
    recorderStartOffset.current = recStartRef.current - playheadRef.current;
    recorderRef.current.ondataavailable = (e) => audioChunksRef.current.push(e.data);
    recorderRef.current.start();
    createRecRegions(allContextMerged, recStartMs);
    setRecorderIsRunning(true);
  }

  function stopRecorder() {
    setRecorderIsStarted(false);
    return new Promise((resolve) => {
      if (!recorderRef.current) return resolve(null);
      recorderRef.current.onstop = () => {
        if (playheadRef.current >= recStartRef.current) {
          let audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
          resolve(audioBlob);
          recordedBlobRef.current = audioBlob;
          blobToAudioBuffer(audioBlob).then((buffer) => {
            const trimmedBuffer = trimAudioBuffer(buffer, recorderStartOffset.current);
            setAudioBuffer(trimmedBuffer);
            if (recRegionsCreated.current) finalizeRecRegions(allContextMerged, trimmedBuffer);
            recRegionsCreated.current = false;
          });
        }
        setRecorderIsRunning(false);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };
      recorderRef.current.stop();
    });
  }

  return { startRecorder, stopRecorder, recorderIsRunning, recorderIsStarted };
}

function finalizeRecRegions(ctx: GlobalContextMerged, buffer: AudioBuffer) {
  const { playheadMs, recStartMs, setRegions, regions, tracks } = ctx;

  const shouldDiscard = playheadMs < recStartMs;
  const bufferDurationMs = buffer.duration * 1000;
  if (shouldDiscard) {
    setRegions((prev) => prev.filter((r) => !r.isRecording));
    return;
  }
  let recRegions = regions.filter((r) => r.isRecording);
  let newRegions = regions;
  for (const r of recRegions) {
    r.isRecording = false;
    r.label = tracks[r.trackIndex].label + "_" + r.id;
    r.startMs = recStartMs;
    if (r.type === "audio") {
      r.audioBuffer = buffer;
      r.endMs = r.startMs + bufferDurationMs;
      buildAudioRegionImages(r, ctx);
    }
    newRegions = placeRegion(r, newRegions);
  }
  setRegions(newRegions);
}

export function createRecRegions(allContextMerged: GlobalContextMerged, pos: number) {
  const { tracks, regions, setRegions, recRegionsCreated } = allContextMerged;

  var tracksReady = tracks.filter((t) => t.isRecReady && (t.type === "audio" || t.type === "midi"));

  const newRegions = tracksReady.map((tr) => {
    const trackIdx = tracks.indexOf(tr);
    var newRegion;
    if (tr.type === "audio") {
      newRegion = createAudioRegion(trackIdx, pos, "", null);
      newRegion.wasBufferRecorded = true;
    } else newRegion = createMidiRegion(trackIdx, pos, pos);
    newRegion.isRecording = true;
    return newRegion;
  });

  setRegions([...regions, ...newRegions]);
  recRegionsCreated.current = true;
}
