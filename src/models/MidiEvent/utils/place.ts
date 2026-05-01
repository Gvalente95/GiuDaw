import type { GlobalContextMerged } from "contexts/Global_Context";
import type { MidiEvent } from "models/MidiEvent/type";

import { cloneMidiEvent } from "models/MidiEvent/utils/clone";

export function getMidiEventsAfterPlacement(midiEvents: MidiEvent[], midiEvent: MidiEvent, newStart: number, newEnd: number, newNote: string): MidiEvent[] {
  const filtered = midiEvents.filter((r) => r.id !== midiEvent.id);
  const placed = cloneMidiEvent(midiEvent);

  placed.startMs = newStart;
  placed.endMs = newEnd;
  placed.note = newNote;
  placed.id = midiEvent.id;
  let updated = filtered.flatMap((r) => {
    if (r.RegionDataId === midiEvent.RegionDataId) {
      if (r.note === newNote) {
        const isEngulfed = r.startMs <= newStart && r.endMs >= newEnd;
        if (isEngulfed) {
          const newR = cloneMidiEvent(r);
          newR.startMs = newEnd;
          const orig = cloneMidiEvent(r);
          orig.id = r.id;
          orig.endMs = newStart;
          return [orig, newR];
        } else {
          const isOverlap = (r.startMs >= newStart && r.startMs <= newEnd) || (r.endMs >= newStart && r.endMs <= newEnd);
          if (isOverlap) {
            if (r.startMs >= newStart && r.endMs <= newEnd) return [];
            else if (r.startMs >= newStart && r.startMs <= newEnd) {
              const copy = cloneMidiEvent(r);
              copy.id = r.id;
              copy.startMs = newEnd;
              return [copy];
            } else {
              const copy = cloneMidiEvent(r);
              copy.id = r.id;
              copy.endMs = newStart;
              return [copy];
            }
          }
        }
      }
    }
    return [r];
  });
  updated.push(placed);
  const byId = new Map<number, MidiEvent>();
  for (const ev of updated) byId.set(ev.id, ev);
  return Array.from(byId.values()).sort((a, b) => a.startMs - b.startMs);
}

export function placeMidiEvent(midiEvent: MidiEvent, ctx: GlobalContextMerged, newStart: number = midiEvent.startMs, newEnd: number = midiEvent.endMs, newNote: string = midiEvent.note) {
  const { setMidiEvents, setRegions, regions } = ctx;
  var offset = 0;
  setMidiEvents((prev) => {
    const nextMidiEvents = getMidiEventsAfterPlacement(prev, midiEvent, newStart, newEnd, newNote);
    const region = regions.find((r) => r.id === midiEvent.RegionDataId);
    if (region) {
      const regionMidiEvents = nextMidiEvents.filter((mev) => mev.RegionDataId === region.id);
      if (regionMidiEvents.length) {
        const regionDuration = region.endMs - region.startMs;
        const minStart = Math.min(...regionMidiEvents.map((ev) => ev.startMs));
        const maxEnd = Math.max(...regionMidiEvents.map((ev) => ev.endMs));
        if (minStart < 0 || maxEnd > regionDuration) {
          if (minStart < 0) {
            offset = -minStart;
            console.warn("OFSET=" + offset);
          }
          const nextRegionStart = minStart < 0 ? region.startMs + minStart : region.startMs;
          const nextRegionEnd = maxEnd > regionDuration ? region.startMs + maxEnd : region.endMs;
          region.startMs = nextRegionStart;
          region.endMs = nextRegionEnd;
          setRegions((prev) => prev.map((r) => (r.id === region.id ? { ...region, startMs: nextRegionStart, endMS: nextRegionEnd } : r)));
        }
      }
    }
    return nextMidiEvents.map((mev) => ({ ...mev, startMs: mev.startMs + offset, endMs: mev.endMs + offset }));
  });
}

// export function updateSelectedMidiEventsVelocity(ctx: GlobalContextMerged, delta: )
