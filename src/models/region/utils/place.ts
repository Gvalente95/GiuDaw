import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Region } from "models/region/type";

import { cloneRegion, getRegionEndMs, getRegionStartMs } from "models/region/utils";
import { SnapedMs } from "utils";

export function placeRegion(reg: Region, regions: Region[]) {
  let placed: Region = { ...reg };
  let newRegions: Region[] = [];

  const placedStart = getRegionStartMs(reg);
  const placedEnd = getRegionEndMs(reg);

  for (const r of regions) {
    if (r.id === reg.id) continue;
    if (r.trackIndex !== reg.trackIndex) {
      newRegions.push(r);
      continue;
    }
    const rStart = getRegionStartMs(r);
    const rEnd = getRegionEndMs(r);
    if (rStart >= placedStart && rEnd <= placedEnd) continue;
    newRegions.push({ ...r });
  }

  let regToCLone: Region | null = null;
  for (let i = 0; i < newRegions.length; i++) {
    const r = newRegions[i];
    if (r.trackIndex !== reg.trackIndex) continue;
    const rStart = getRegionStartMs(r);
    const rEnd = getRegionEndMs(r);

    if (placedStart >= rStart && placedEnd <= rEnd) {
      regToCLone = { ...r };
      const diff = r.endMs - placedStart;
      r.truncEnd = diff;
    } else if (rEnd > placedStart && rStart < placedEnd) {
      if (rStart < placedStart && rEnd > placedStart) {
        r.truncEnd = (r.truncEnd ?? 0) + (rEnd - placedStart);
      }
      if (rEnd > placedEnd && rStart < placedEnd) {
        r.truncStart = (r.truncStart ?? 0) + (placedEnd - rStart);
      }
    }
  }

  if (regToCLone) {
    const cloned = cloneRegion(regToCLone);
    const newTruncStart = placedEnd - regToCLone.startMs;
    cloned.truncStart = newTruncStart;
    newRegions.push(cloned);
  }

  newRegions.push(placed);
  newRegions = newRegions.sort((a, b) => getRegionStartMs(a) - getRegionStartMs(b));
  return newRegions;
}

export function snapRegionPosition(reg: Region, ctx: GlobalContextMerged) {
  const curStart = getRegionStartMs(reg);
  const snapped = SnapedMs(curStart, ctx.snapValue);
  const diff = curStart - snapped;
  if (Math.abs(diff) < 0.01) return reg.startMs;
  reg.startMs -= diff;
  reg.endMs -= diff;
  placeRegion(reg, ctx.regions);
  return reg.startMs - diff;
}
