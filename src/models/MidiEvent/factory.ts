import { GlobalContextMerged } from "contexts/Global_Context";
import { MidiRegion } from "models/region/type";
import { updateMidiRegionDisplay } from "models/region/utils/display";
import { prMouseXToMs } from "utils";
import { getNoteAtMouse } from "features/BottomPanel/Piano-roll/components/utils";
import { placeMidiEvent } from "models/MidiEvent/utils/place";
import { newMidiEventData } from "models/MidiEvent/utils/new";
import { toMidiEventRelativeMs } from "models/MidiEvent/utils/time";
import { insertInStateArray } from "utils";

export function createMidiEvent(regionParent: MidiRegion, startMs: number = 0, endMs: number = startMs + 50, note: string = "C", context: GlobalContextMerged, isRecording = false) {
  const { midiEvents, setRegions } = context;
  const relativeStartMs = toMidiEventRelativeMs(startMs, regionParent);
  const relativeEndMs = toMidiEventRelativeMs(endMs, regionParent);
  var newEvent = newMidiEventData(regionParent.id, relativeStartMs, relativeEndMs, 0.5, note, isRecording);
  placeMidiEvent(newEvent, context, relativeStartMs, relativeEndMs, note);
  const regionMidiEvents = [...midiEvents.filter((me) => me.RegionDataId === regionParent.id), newEvent];
  setRegions((prev) => {
    const target = prev.find((r) => r.id === regionParent.id) as MidiRegion | undefined;
    if (target) updateMidiRegionDisplay(target, context, regionMidiEvents);
    return [...prev];
  });
  return newEvent;
}

export function createMidiEventAtMouse(e: MouseEvent, regionParent: MidiRegion, context: GlobalContextMerged, duration: number = 1000) {
  var pos = prMouseXToMs(e, context);
  var note = getNoteAtMouse(e, context);
  const newMidiEvent = createMidiEvent(regionParent, pos, pos + duration, note, context);
  return newMidiEvent;
}

export function addMidiEvent(r: MidiRegion, pos: number, note: string, ctx: GlobalContextMerged, size: number = pos + 100, isRecording: boolean = false) {
  size = Math.max(pos + 5, size);
  var mev = createMidiEvent(r, pos, size, note, ctx);
  mev.isRecording = isRecording;
  insertInStateArray(ctx.setMidiEvents, mev);
  return mev;
}

export function addRecordedMidiEvent(r: MidiRegion, pos: number, note: string, ctx: GlobalContextMerged) {
  return addMidiEvent(r, pos, note, ctx, pos + 1, true);
}

export function addMidiEvents(r: MidiRegion, pos: number, notes: string[], ctx: GlobalContextMerged) {
  const { setMidiEvents, midiEvents } = ctx;
  const mevs = notes.map((n) => createMidiEvent(r, pos, pos + 0, n, ctx));
  setMidiEvents([...midiEvents, ...mevs]);
  return mevs;
}

export function addMidiEventAtMouse(e: MouseEvent, r: MidiRegion, ctx: GlobalContextMerged) {
  const mev = createMidiEventAtMouse(e, r, ctx);
  insertInStateArray(ctx.setMidiEvents, mev);
  return mev;
}
