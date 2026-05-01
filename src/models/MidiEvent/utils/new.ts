import type { MidiEvent } from "models/MidiEvent/type";

let nextMidiEventId = 0;
export function newMidiEventData(RegionDataId: number, startMs: number, endMs: number, velocity: number = 0.5, note: string, isRecording = false): MidiEvent {
  return {
    id: nextMidiEventId++,
    originalId: undefined,
    copyId: undefined,
    positionMode: "relative",
    RegionDataId,
    startMs,
    endMs,
    velocity,
    note,
    isRecording,
  };
}
