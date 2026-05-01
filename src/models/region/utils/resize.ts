import type { GlobalContextMerged } from "contexts/_index";
import type { MidiRegion, Region } from "models/region/type";

import { toMidiEventRelativeMs } from "models/MidiEvent/utils/time";

export function keepMidiEventsAtPosition(region: MidiRegion, newStartMs: number, ctx: GlobalContextMerged) {
  const absStart = toMidiEventRelativeMs(newStartMs, region);
  ctx.setMidiEvents((prev) =>
    prev.map((mev) => {
      if (mev.RegionDataId === region.id) return { ...mev, startMs: mev.startMs - absStart, endMs: mev.endMs - absStart };
      return mev;
    }),
  );
}

export function tryStretchRegion(region: Region, newStartMs: number = region.startMs, newEndMs: number = region.endMs, ctx: GlobalContextMerged) {
  if (region.type === "midi" && newStartMs !== region.endMs) {
    keepMidiEventsAtPosition(region, newStartMs, ctx);
  }
  region.startMs = newStartMs;
  region.endMs = newEndMs;
}

export function truncateRegion(r: Region, newTruncStart: number, newTruncEnd: number, ctx: GlobalContextMerged) {
  r.truncStart = newTruncStart;
  r.truncEnd = newTruncEnd;
}
