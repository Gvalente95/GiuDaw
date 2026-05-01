import { GlobalContextMerged } from "contexts/_index";
import { MidiEvent } from "models/MidiEvent/type";

export function getMidiEventIndex(midiEvents: MidiEvent[], predicate: (m: MidiEvent) => boolean): number | undefined {
  return midiEvents.findIndex((r) => predicate(r));
}
export function getMidiEvent(midiEvents: MidiEvent[], predicate: (m: MidiEvent) => boolean): MidiEvent | undefined {
  return midiEvents.find((t) => predicate(t));
}
export function getMidiEvents(midiEvents: MidiEvent[], predicate: (m: MidiEvent) => boolean): MidiEvent[] {
  return midiEvents.reduce((acc: MidiEvent[], t, _i) => {
    if (predicate(t)) acc.push(t);
    return acc;
  }, []);
}
export function getMidiEventIndexes(midiEvents: MidiEvent[], predicate: ((m: MidiEvent) => boolean) | null = null): number[] {
  if (predicate) {
    return midiEvents.reduce((acc: number[], t, i) => {
      if (predicate(t)) acc.push(i);
      return acc;
    }, []);
  }
  return midiEvents.map((_, i) => i);
}

export function getSelectedMidiEventsNotes(ctx: GlobalContextMerged) {
  const { midiEvents, selectedMidiEventsIds } = ctx;
  return midiEvents.filter((mev) => selectedMidiEventsIds.includes(mev.id)).map((smev) => smev.note);
}

export function selectSelectedMidiEventsNotes(ctx: GlobalContextMerged) {
  var notes = getSelectedMidiEventsNotes(ctx);
  ctx.setSelectedNotes(notes);
}
