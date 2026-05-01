import type { GlobalContextMerged } from "contexts/_index";
import type { MidiRegion, Region } from "models/region/type";
import type { Track } from "models/track/type";
import type { MidiEvent } from "models/MidiEvent/type";

import { getMidiEvents, isQuantizable } from "models/MidiEvent/utils";
import { getVisibleTracks } from "models/track/utils/get";
import { getHoverTrackIndex } from "utils";

export function getRegionIndex(regions: Region[], predicate: (r: Region) => boolean): number | undefined {
  return regions.findIndex((r) => predicate(r));
}
export function getRegion(regions: Region[], predicate: (region: Region) => boolean): Region | undefined {
  return regions.find((t) => predicate(t));
}
export function getRegions(regions: Region[], predicate: (region: Region) => boolean): Region[] {
  return regions.reduce((acc: Region[], t, i) => {
    if (predicate(t)) acc.push(t);
    return acc;
  }, []);
}

export function getSelectedRegions(regions: Region[], ctx: GlobalContextMerged): Region[] {
  return getRegions(regions, (r) => ctx.selectedRegionIds.includes(r.id));
}

export function getRegionIndexes(regions: Region[], predicate: ((region: Region) => boolean) | null = null): number[] {
  if (predicate) {
    return regions.reduce((acc: number[], t, i) => {
      if (predicate(t)) acc.push(i);
      return acc;
    }, []);
  }
  return regions.map((_, i) => i);
}

export function getPianoRollRegions(ctx: GlobalContextMerged): MidiRegion[] {
  const { regionLockId, selectedTracksIndexes, tracks, regions } = ctx;
  if (regionLockId !== null) {
    const locked = regions.find((r) => r.id === regionLockId && r.type === "midi");
    return locked ? [locked] : [];
  }

  const visibleTrackIdx = tracks.findIndex((t, _) => t.type === "midi" && selectedTracksIndexes.includes(_));
  if (visibleTrackIdx === -1) return [];
  return regions.filter((r): r is MidiRegion => r.type === "midi" && r.trackIndex === visibleTrackIdx && r.originalId === undefined);
}

export function getQuantizableMidiEvents(r: Region, ctx: GlobalContextMerged): MidiEvent[] {
  if (r.type === "audio") return [];
  return getMidiEvents(ctx.midiEvents, (m) => m.RegionDataId === r.id && isQuantizable(m, ctx));
}

export function getRegionMidiEventIds(r: MidiRegion, ctx: GlobalContextMerged): Number[] {
  return ctx.midiEvents.filter((mev) => mev.RegionDataId === r.id).map((m) => m.id);
}

export function getRegionMidiEvents(r: MidiRegion, ctx: GlobalContextMerged): MidiEvent[] {
  return ctx.midiEvents.filter((mev) => mev.RegionDataId === r.id);
}

export function getRegionsMidiEventIds(regions: MidiRegion[], ctx: GlobalContextMerged): Number[] {
  const ids = regions.map((r) => r.id);
  return ctx.midiEvents.filter((mev) => ids.includes(mev.RegionDataId)).map((m) => m.id);
}
export function getRegionsMidiEvents(regions: MidiRegion[], ctx: GlobalContextMerged): MidiEvent[] {
  const ids = regions.map((r) => r.id);
  return ctx.midiEvents.filter((mev) => ids.includes(mev.RegionDataId));
}

export function getHoverTrack(e: MouseEvent, ctx: GlobalContextMerged): Track | null {
  const visibleTracks = getVisibleTracks(ctx);
  var hover = getHoverTrackIndex(e.clientY, ctx);
  return hover === -1 || hover > visibleTracks.length ? null : visibleTracks[hover];
}

export function getRegionAt(positionMs: number, regions: Region[], trackIndex?: number) {
  return getRegion(regions, (r) => (!trackIndex || r.trackIndex === trackIndex) && r.startMs <= positionMs && r.endMs >= positionMs);
}

export function getRegionsAt(positionMs: number, regions: Region[]) {
  return getRegions(regions, (r) => r.startMs <= positionMs && r.endMs >= positionMs);
}

export function getRegionStartMs(r: Region) {
  return r.startMs + r.truncStart;
}

export function getRegionEndMs(r: Region) {
  return r.endMs - r.truncEnd;
}

export function getRegionWidthMs(r: Region) {
  return getRegionEndMs(r) - getRegionStartMs(r);
}
