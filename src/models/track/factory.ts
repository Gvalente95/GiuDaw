import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Track, TrackType, TrackInit } from "models/track/type";
import type { BusId } from "models/Bus/type";

import { TRACK_TYPE_COLORS } from "models/track/type";
import { createAutomations } from "models/Automation/factory";
import { findMasterBus } from "models/Bus/factory";
import { createTrackPlayer } from "models/track/player/create";

let trackId = 0;

export function createTrack(type: TrackType = "audio", init: TrackInit = {}): Track {
  const base: Track = {
    id: trackId++,
    type,
    eqData: { smoothing: 0.8, size: 1024, anchors: [], path: null },
    color: TRACK_TYPE_COLORS[type],
    label: type === "master" ? "Master" : type[0].toUpperCase() + type.slice(1),
    volume: 0,
    gain: type === "master" ? 0 : 1,
    isMute: false,
    isSolo: false,
    isMon: false,
    isRecReady: false,
    isHidden: type === "aux",
    isStereo: true,
    pan: 0,
    sends: [],
    midiTransformerModules: [],
    effectModules: [],
    instrumentModule: null,
    inputBusId: null,
    outputBusId: null,
    automations: [],
    editAutoParam: { param: "volume", shown: false },
    ...init,
  };
  return createAutomations(base);
}

export function createFactoryAudioTrack(stereoInBusId: BusId, masterBusId: BusId): Track {
  return createTrack("audio", { isRecReady: true, inputBusId: stereoInBusId, outputBusId: masterBusId });
}

export function createFactoryMidiTrack(outputBusId: BusId): Track {
  return createTrack("midi", { outputBusId });
}

export function createFactoryAuxTrack(inputBusId: BusId, outputBusId: BusId): Track {
  return createTrack("aux", { inputBusId, outputBusId });
}

export function createStackTrack(outputBusId: BusId): Track {
  return createTrack("stack", { outputBusId });
}

export function addTrack(ctx: GlobalContextMerged, type: TrackType, label: string | null = null, insertIndex: number | null = null): { track: Track; idx: number } {
  const { tracks, setTracks, setRowHeights, defaultRowHeight, buses } = ctx;

  if (!label) label = type.toUpperCase() + "_Track_" + tracks.length;

  const masterOut = findMasterBus(buses);
  const lab = label || `Track_${tracks.length}`;
  const nextTrack = createTrack(type, { label: lab, outputBusId: masterOut!.id });
  createTrackPlayer(nextTrack, ctx);
  let idx: number;
  if (insertIndex != null) idx = Math.min(Math.max(insertIndex, 0), tracks.length);
  else if (type === "aux") idx = tracks.length;
  else {
    idx = tracks.findIndex((t) => t.type === "aux");
    if (idx === -1) idx = tracks.length;
  }
  setTracks((prev) => [...prev.slice(0, idx), nextTrack, ...prev.slice(idx)]);
  if (type !== "aux") {
    setRowHeights((prev) => {
      const lastHeight = prev.length > 0 ? prev[prev.length - 1] : defaultRowHeight;

      let idx: number;
      if (insertIndex != null) idx = Math.min(Math.max(insertIndex, 0), prev.length);
      else idx = prev.length;
      return [...prev.slice(0, idx), lastHeight, ...prev.slice(idx)];
    });
  }
  return { track: nextTrack, idx };
}
