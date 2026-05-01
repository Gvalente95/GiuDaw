import * as Tone from "tone";

import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Region, AudioRegion, MidiRegion } from "models/region/type";

import { createAudioRegion, createMidiRegion } from "models/region/factory";
import { getRegionsMidiEventIds, getRegionStartMs } from "models/region/utils/get";
import { getMidiEventAbsoluteEndMs, getMidiEventAbsoluteStartMs, toMidiEventRelativeMs } from "models/MidiEvent/utils/time";

function joinMidiRegions(regA: MidiRegion, regB: MidiRegion, ctx: GlobalContextMerged): Region | null {
  const { setRegions, setMidiEvents, midiEvents } = ctx;
  const sharedMidiEventIds = getRegionsMidiEventIds([regA, regB], ctx);
  const map: Record<string, { trueStart: number; trueEnd: number }> = sharedMidiEventIds.reduce(
    (acc, id) => {
      const midiEvent = midiEvents.find((mev) => mev.id === id);
      const region = midiEvent?.RegionDataId === regA.id ? regA : regB;
      acc[id.toString()] = {
        trueStart: getMidiEventAbsoluteStartMs(midiEvent!, region),
        trueEnd: getMidiEventAbsoluteEndMs(midiEvent!, region),
      };
      return acc;
    },
    {} as Record<string, { trueStart: number; trueEnd: number }>,
  );
  const minStart = Math.min(regA.startMs, regB.startMs);
  const maxEnd = Math.max(regA.endMs, regB.endMs);
  const minTruncStart = Math.min(regA.truncStart, regB.truncStart);
  const maxTruncEnd = Math.max(regA.truncEnd, regB.truncEnd);
  const mixedLabel = regA.label + "_joined";
  const newMidiRegion = createMidiRegion(regA.trackIndex, minStart, maxEnd, mixedLabel, null, minTruncStart, maxTruncEnd);
  setRegions((prev) => [...prev.filter((r) => r.id !== regA.id && r.id !== regB.id), newMidiRegion]);
  setMidiEvents((prev) =>
    prev.map((mev) => {
      const inMap = map[mev.id.toString()];
      if (inMap) {
        return {
          ...mev,
          RegionDataId: newMidiRegion.id,
          startMs: toMidiEventRelativeMs(inMap.trueStart, newMidiRegion),
          endMs: toMidiEventRelativeMs(inMap.trueEnd, newMidiRegion),
        };
      }
      return mev;
    }),
  );
  return newMidiRegion;
}

function joinAudioRegions(regA: AudioRegion, regB: AudioRegion, ctx: GlobalContextMerged): Region | null {
  const { setRegions } = ctx;
  if (!regA.audioBuffer || !regB.audioBuffer) return null;

  var startOffset = regA.startMs;
  const buffA: AudioBuffer = regA.audioBuffer;
  const buffB: AudioBuffer = regB.audioBuffer;
  const aStartSample = Math.floor(((regA.truncStart || 0) / 1000) * buffA.sampleRate);
  const aEndSample = Math.floor(buffA.duration * buffA.sampleRate - ((regA.truncEnd || 0) / 1000) * buffA.sampleRate);
  const bStartSample = Math.floor(((regB.truncStart || 0) / 1000) * buffB.sampleRate);
  const bEndSample = Math.floor(buffB.duration * buffB.sampleRate - ((regB.truncEnd || 0) / 1000) * buffB.sampleRate);
  const aLen = aEndSample - aStartSample;
  const bLen = bEndSample - bStartSample;
  const numChannels = Math.max(buffA.numberOfChannels, buffB.numberOfChannels);
  const aTimelineEnd = regA.endMs - (regA.truncEnd || 0);
  const bTimelineStart = regB.startMs + (regB.truncStart || 0);
  let silenceSamples = 0;
  if (bTimelineStart > aTimelineEnd) {
    const silenceMs = bTimelineStart - aTimelineEnd;
    silenceSamples = Math.round((silenceMs / 1000) * buffA.sampleRate);
  }
  const totalLen = aLen + silenceSamples + bLen;

  const audioCtx = Tone.getContext().rawContext;
  const newBuffer = audioCtx.createBuffer(numChannels, totalLen, buffA.sampleRate);
  for (let ch = 0; ch < numChannels; ch++) {
    const aData = buffA.getChannelData(Math.min(ch, buffA.numberOfChannels - 1)).subarray(aStartSample, aEndSample);
    const bData = buffB.getChannelData(Math.min(ch, buffB.numberOfChannels - 1)).subarray(bStartSample, bEndSample);
    const newData = newBuffer.getChannelData(ch);
    newData.set(aData, 0);
    if (silenceSamples > 0) {
      for (let i = aLen; i < aLen + silenceSamples; i++) newData[i] = 0;
    }
    newData.set(bData, aLen + silenceSamples);
  }
  const newStartMs = startOffset;
  const newEndMs = (totalLen / buffA.sampleRate) * 1000 + startOffset;
  const newRegion = createAudioRegion(regA.trackIndex, newStartMs, regA.label + "_joined", newBuffer, 0, 0);
  newRegion.endMs = newEndMs;
  setRegions((prev: Region[]) => [...prev.filter((r) => r.id !== regA.id && r.id !== regB.id), newRegion]);
  return newRegion;
}

export function joinRegions(regA: Region, regB: Region, ctx: GlobalContextMerged): Region | null {
  if (regA.type === "audio" && regB.type === "audio") return joinAudioRegions(regA, regB, ctx);
  if (regA.type === "midi" && regB.type === "midi") return joinMidiRegions(regA, regB, ctx);
  return null;
}

export function joinSelectedRegions(ctx: GlobalContextMerged) {
  const { regions, selectedRegionIds, setSelectedRegionIds } = ctx;
  if (selectedRegionIds.length < 2) return;

  const regionGroups = new Map<Number, Region[]>();
  for (const r of regions) {
    if (!regionGroups.has(r.trackIndex)) regionGroups.set(r.trackIndex, []);
    regionGroups.get(r.trackIndex)?.push(r);
  }

  for (const groupRegions of regionGroups.values()) {
    const selectedRegions = groupRegions.filter((r) => selectedRegionIds.includes(r.id));
    let sortedRegions = selectedRegions.sort((a, b) => getRegionStartMs(a) - getRegionStartMs(b));
    let newRegion = sortedRegions[0];
    for (let i = 1; i < sortedRegions.length; i++) {
      const newAmalagame = joinRegions(newRegion, sortedRegions[i], ctx);
      if (!newAmalagame) break;
      newRegion = newAmalagame;
    }
    if (newRegion) setSelectedRegionIds([newRegion.id]);
  }
}
