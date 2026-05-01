import { GlobalContextMerged } from "contexts/Global_Context";
import { MidiEvent } from "models/MidiEvent/type";

export function removeMidiEvent(midiEvent: MidiEvent, context: GlobalContextMerged) {
  const { setMidiEvents, setSelectedMidiEventsIds } = context;
  setMidiEvents((prev: MidiEvent[]) => prev.filter((me) => me.id !== midiEvent.id));
  setSelectedMidiEventsIds((prev: number[]) => prev.filter((id) => id !== midiEvent.id));
}

export function deleteSelectedMidiEvents(context: GlobalContextMerged) {
  const { setMidiEvents, selectedMidiEventsIds, setSelectedMidiEventsIds } = context;
  setMidiEvents((prev: MidiEvent[]) => prev.filter((me) => !selectedMidiEventsIds.includes(me.id)));
  setSelectedMidiEventsIds([]);
}
