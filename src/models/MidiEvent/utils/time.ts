import { MidiEvent } from "models/MidiEvent/type";
import { MidiRegion } from "models/region/type";

export function getMidiEventAbsoluteStartMs(midiEvent: MidiEvent, region: MidiRegion): number {
  return region.startMs + midiEvent.startMs;
}

export function getMidiEventAbsoluteEndMs(midiEvent: MidiEvent, region: MidiRegion): number {
  return region.startMs + midiEvent.endMs;
}

export function toMidiEventRelativeMs(absoluteMs: number, region: MidiRegion): number {
  return absoluteMs - region.startMs;
}
