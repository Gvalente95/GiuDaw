import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Region } from "models/region/type";

import { trMouseXToMs, getHoverTrackIndex } from "utils";

import { cloneRegion } from "models/region/utils/clone";
import { getRegion, getRegionAt } from "models/region/utils/get";
import { toMidiEventRelativeMs } from "models/MidiEvent/utils/time";

function getVisibleStart(region: Region): number {
  return region.startMs + region.truncStart;
}

function getVisibleEnd(region: Region): number {
  return region.endMs - region.truncEnd;
}

// REGION TOOLS
export function getRegionsAfterSplit(region: Region, cutA_ms: number, cutB_ms: number, ctx: GlobalContextMerged): any[] {
  if (!region) return [];
  const visibleStart = getVisibleStart(region);
  const visibleEnd = getVisibleEnd(region);
  if (cutA_ms < visibleStart || cutB_ms > visibleEnd || cutA_ms > cutB_ms) return [cloneRegion(region)];

  const left = cloneRegion(region);
  const right = cloneRegion(region);

  left.rightFade = { amountMs: 0, curveFactor: 0.5 };
  right.leftFade = { amountMs: 0, curveFactor: 0.5 };

  if (region.type === "midi") {
    left.startMs = region.startMs;
    left.endMs = cutA_ms;
    right.startMs = cutB_ms;
    const relCutA = toMidiEventRelativeMs(cutA_ms, region);
    const relCutB = toMidiEventRelativeMs(cutB_ms, region);
    ctx.setMidiEvents((prev) =>
      prev.map((mev) => {
        if (mev.RegionDataId === region.id && mev.startMs) {
          if (mev.startMs < relCutA) return { ...mev, RegionDataId: left.id };
          else if (mev.startMs >= relCutB) return { ...mev, RegionDataId: right.id, startMs: mev.startMs - relCutB, endMs: mev.endMs - relCutB };
        }
        return mev;
      }),
    );
  } else {
    left.truncEnd = left.endMs - cutA_ms;
    right.truncStart = cutB_ms - right.startMs;
  }

  return [left, right];
}

function splitRegion(region: Region, pos: number, ctx: GlobalContextMerged) {
  const newRegions = getRegionsAfterSplit(region, pos, pos, ctx);
  if (!newRegions || newRegions.length !== 2) return false;
  ctx.setRegions((prev: Region[]) => [...prev.filter((r) => r.id !== region.id), newRegions[0], newRegions[1]]);
  ctx.setSelectedRegionIds(newRegions.map((r) => r.id));
  return true;
}

export function splitRegionAtMouse(e: MouseEvent, ctx: GlobalContextMerged, region?: Region) {
  const mouseX = trMouseXToMs(e, ctx);

  if (!region) {
    const hovIdx = getHoverTrackIndex(e.clientY, ctx);
    if (hovIdx === -1) return false;
    region = getRegion(ctx.regions, (r) => r.trackIndex === hovIdx && getVisibleStart(r) < mouseX && getVisibleEnd(r) > mouseX);
    if (!region) return false;
  }

  return splitRegion(region, mouseX, ctx);
}

export function splitRegionAtLocator(trackIdx: number, context: GlobalContextMerged) {
  const { timelineLocatorPosMs, regions } = context;
  if (timelineLocatorPosMs === null) return;
  const region = getRegionAt(timelineLocatorPosMs, regions, trackIdx);
  if (!region) return;
  return splitRegion(region, timelineLocatorPosMs, context);
}

export function splitAllRegionsAtPosition(pos: number, ctx: GlobalContextMerged) {
  const solved = ctx.regions.flatMap((r) => (getVisibleStart(r) < pos && getVisibleEnd(r) > pos ? getRegionsAfterSplit(r, pos, pos, ctx) : r));
  ctx.setRegions(solved);
}

export function splitSelectedRegionsAtPosition(pos: number, ctx: GlobalContextMerged) {
  const newSelected: number[] = [];
  const solved = ctx.regions.flatMap((r) => {
    if (ctx.selectedRegionIds.includes(r.id) && getVisibleStart(r) < pos && getVisibleEnd(r) > pos) {
      const split = getRegionsAfterSplit(r, pos, pos, ctx);
      if (split.length === 2) {
        newSelected.push(split[0].id, split[1].id);
        return split;
      }
    }
    return r;
  });
  ctx.setRegions(solved);
  if (newSelected.length) ctx.setSelectedRegionIds(newSelected);
}

export function splitSelectedRegionsAtPlayhead(ctx: GlobalContextMerged) {
  splitSelectedRegionsAtPosition(ctx.playheadMs, ctx);
}

export function splitAllRegionsAtPlayhead(ctx: GlobalContextMerged) {
  splitAllRegionsAtPosition(ctx.playheadMs, ctx);
}

export function splitSelectedRegionsAtLocator(ctx: GlobalContextMerged, locatorPos?: number | null) {
  if (locatorPos == null) locatorPos = ctx.timelineLocatorPosMs;
  if (locatorPos != null) splitSelectedRegionsAtPosition(locatorPos, ctx);
  else console.warn("POS NOT FOUND");
}

export function splitAllRegionsAtLocator(ctx: GlobalContextMerged, locatorPos?: number | null) {
  if (locatorPos == null) locatorPos = ctx.timelineLocatorPosMs;
  if (locatorPos != null) splitAllRegionsAtPosition(locatorPos, ctx);
  else console.warn("POS NOT FOUND");
}
