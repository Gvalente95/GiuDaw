import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Track } from "models/track/type";
import type { TrackModuleSlot } from "models/track/module/type";
import type { Region } from "models/region/type";
import type { MidiEvent } from "models/MidiEvent/type";

import { placeRegion } from "models/region/utils/place";
import { placeMidiEvent } from "../../models/MidiEvent/utils/place";
import { cloneTracks } from "models/track/utils/copy";
import { cloneMidiEvents } from "models/MidiEvent/utils/clone";
import { cloneRegions } from "models/region/utils/clone";
import { scrollToPlayPositionIfOutOfSight } from "utils/navigation/scroll";
import { canPaste, cloneModuleData, prMouseXToMs, trMouseXToMs } from "utils";
import { updateModule } from "models/track/module/utils/update";

function getOffset(startMs: number, copies: any) {
  const offset = startMs - copies[0].startMs;
  var fartestMidi = startMs;
  for (const r of copies) {
    if (r.endMs + r.truncEnd > fartestMidi) fartestMidi = r.endMs + r.truncEnd;
    r.startMs += offset;
    r.endMs += offset;
  }
  return fartestMidi + offset;
}

function getMidiEventsOffset(startMs: number, copies: MidiEvent[], context: GlobalContextMerged) {
  const { regions } = context;
  const firstRegion = regions.find((r) => r.id === copies[0].RegionDataId);
  if (!firstRegion) return startMs;

  const firstAbsoluteStart = firstRegion.startMs + copies[0].startMs;
  const offset = startMs - firstAbsoluteStart;
  let farthestEnd = startMs;

  for (const ev of copies) {
    const region = regions.find((r) => r.id === ev.RegionDataId);
    if (!region) continue;
    const absoluteStart = region.startMs + ev.startMs;
    const absoluteEnd = region.startMs + ev.endMs;
    const nextAbsoluteStart = absoluteStart + offset;
    const nextAbsoluteEnd = absoluteEnd + offset;
    ev.startMs = nextAbsoluteStart - region.startMs;
    ev.endMs = nextAbsoluteEnd - region.startMs;
    if (nextAbsoluteEnd > farthestEnd) farthestEnd = nextAbsoluteEnd;
  }

  return farthestEnd;
}

function pasteCopyMidiEvents(e: MouseEvent | null, copies: any, context: GlobalContextMerged) {
  const { setSelectedMidiEventsIds, setPrPlayheadMs, prPlayheadPosition } = context;
  const startMs = e ? prMouseXToMs(e, context) : prPlayheadPosition;
  var newPlayPosition = getMidiEventsOffset(startMs, copies, context);
  for (const r of copies) placeMidiEvent(r, context, r.startMs, r.endMs, r.note);
  const newSelIds = copies.map((r: MidiEvent) => r.id);
  setSelectedMidiEventsIds(newSelIds);
  if (!e) setPrPlayheadMs(newPlayPosition);
}
function pasteCopyRegions(e: MouseEvent | null, copies: any, context: GlobalContextMerged) {
  const { playheadMs, setRegions, setPlayheadMs, setSelectedRegionIds } = context;

  for (const r of copies) {
    r.label += "_copy";
    r.copyId = r.originalId = undefined;
  }
  const startMs = e ? trMouseXToMs(e, context) : playheadMs;
  var newPlayPosition = getOffset(startMs, copies);
  setRegions((prev: Region[]) => {
    let next = [...prev];
    for (const r of copies) next = placeRegion(r, next);
    return next;
  });
  if (!e) setPlayheadMs(newPlayPosition);
  scrollToPlayPositionIfOutOfSight(context, newPlayPosition, false);
  const newSelIds = copies.map((r: Region) => r.id);
  setSelectedRegionIds(newSelIds);
}
function pasteCopyTracks(copies: any, context: GlobalContextMerged) {
  const { setTracks } = context;
  for (const r of copies) r.label += "_copy";
  setTracks((prev: Track[]) => [...prev, ...copies]);
}
export function pasteCopyData(context: GlobalContextMerged, e: MouseEvent | null = null) {
  const { pasteData, setPasteData } = context;
  var pasteType = pasteData["type"];
  var data = pasteData.data;
  const copyFunctionMap = new Map<any, Function>([
    ["tracks", cloneTracks],
    ["midi", cloneMidiEvents],
    ["regions", cloneRegions],
  ]);
  const copyFn = copyFunctionMap.get(pasteType);
  const copies = copyFn ? copyFn(data) : [];
  if (!copies.length) {
    console.error("Unknown or unimplemented type in pasteCopyData: " + pasteData.type);
    return;
  }
  if (pasteType === "midi") pasteCopyMidiEvents(e, copies, context);
  else if (pasteType === "regions") pasteCopyRegions(e, copies, context);
  else if (pasteData["type"] === "tracks") pasteCopyTracks(copies, context);
  setPasteData({ data: copies, type: pasteType });
}

export function pasteModule(track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  const { pasteData } = ctx;
  if (!canPaste(slot.type, pasteData)) return;
  const element = pasteData.data[0];
  if (!element) return;
  updateModule(cloneModuleData(element), track, { type: slot.type, idx: slot.idx }, ctx);
}
