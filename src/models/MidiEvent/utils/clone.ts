import { MidiEvent } from "models/MidiEvent/type";
import { newMidiEventData } from "models/MidiEvent/utils/new";

export function cloneMidiEvents(midiEvents: MidiEvent[], newRegionIndex: number | null = null): MidiEvent[] {
  return midiEvents.map((mev) => cloneMidiEvent(mev, newRegionIndex));
}

export function cloneMidiEvent(event: MidiEvent, newRegionDataId: number | null = null): MidiEvent {
  return {
    ...newMidiEventData(newRegionDataId ?? event.RegionDataId, event.startMs, event.endMs, event.velocity, event.note),
    copyId: event.id,
    originalId: event.originalId ?? event.id,
  };
}
