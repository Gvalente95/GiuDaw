import * as Tone from "tone";
import type { Region, MidiRegion, AudioRegion } from "models/region/type";

import { getNextRegionId } from "models/region/factory";

export function cloneAudioBuffer(buffer: AudioBuffer): AudioBuffer {
  const ctx = Tone.getContext().rawContext;
  const newBuffer = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    newBuffer.copyToChannel(buffer.getChannelData(i), i);
  }
  return newBuffer;
}
function cloneRegionBase<T extends Region>(region: T, newTrackIndex: number): Omit<T, "id"> {
  const { id: _id, ...rest } = region;
  return {
    ...rest,
    trackIndex: newTrackIndex,
    label: `${region.label}_copy`,
    copyId: undefined,
    originalId: undefined,
    isRecording: false,
    displayImg: null,
  };
}

function cloneMidiRegion(region: MidiRegion, newTrackIndex: number = region.trackIndex, newId?: number): MidiRegion {
  return {
    ...cloneRegionBase(region, newTrackIndex),
    id: newId ?? getNextRegionId(),
    type: "midi",
  };
}

function cloneAudioRegion(region: AudioRegion, newTrackIndex: number = region.trackIndex, newId?: number): AudioRegion {
  return {
    ...cloneRegionBase(region, newTrackIndex),
    id: newId ?? getNextRegionId(),
    type: "audio",
    audioBuffer: region.audioBuffer ? cloneAudioBuffer(region.audioBuffer) : null,
    endMs: region.endMs,
  };
}

export function cloneRegion(region: Region, newTrackIndex: number = region.trackIndex, newId?: number): Region {
  switch (region.type) {
    case "audio":
      return cloneAudioRegion(region, newTrackIndex, newId);
    case "midi":
      return cloneMidiRegion(region, newTrackIndex, newId);
  }
}

export function cloneRegions(regionData: Region[], newTrackIndex: number | null = null): Region[] {
  return regionData.map((r) => cloneRegion(r, newTrackIndex || r.trackIndex));
}
