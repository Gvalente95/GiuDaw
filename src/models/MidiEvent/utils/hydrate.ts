import { MidiEvent } from "models/MidiEvent/type";
import { newMidiEventData } from "models/MidiEvent/utils/new";

export function hydrateMidiEventData(raw: any, regionStartMs: number = 0): MidiEvent {
  const isRelative = raw?.positionMode === "relative";
  const startMs = isRelative ? raw.startMs : raw.startMs - regionStartMs;
  const endMs = isRelative ? raw.endMs : raw.endMs - regionStartMs;
  const ev = newMidiEventData(raw.RegionDataId, startMs, endMs, raw.velocity ?? 0.5, raw.note);
  if (typeof raw?.id === "number") ev.id = raw.id;
  if (typeof raw?.copyId === "number") ev.copyId = raw.copyId;
  if (typeof raw?.originalId === "number") ev.originalId = raw.originalId;
  ev.positionMode = "relative";
  return ev;
}
