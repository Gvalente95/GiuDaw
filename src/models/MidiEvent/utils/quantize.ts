import { GlobalContextMerged } from "contexts/Global_Context";
import { MidiRegion } from "models/region/type";
import { MidiEvent } from "models/MidiEvent/type";
import { getMidiEventsAfterPlacement } from "models/MidiEvent/utils/place";
import { cloneMidiEvent } from "models/MidiEvent/utils/clone";
import { getMidiEventAbsoluteStartMs, toMidiEventRelativeMs } from "models/MidiEvent/utils/time";

export function isQuantizable(mev: MidiEvent, ctx: GlobalContextMerged) {
  const { prQuantizeFactor, bpm, regions } = ctx;
  const msPerBeat = 60000 / bpm;
  const msStep = msPerBeat * prQuantizeFactor;
  const region = regions.find((r) => r.id === mev.RegionDataId);
  if (!region || region.type !== "midi") return false;

  const absoluteStart = getMidiEventAbsoluteStartMs(mev, region);
  const closest = Math.round(absoluteStart / msStep) * msStep;
  return absoluteStart !== closest;
}

export function QuantizeSelectedMidiEvents(ctx: GlobalContextMerged, midiEventsIds: number[] | null = null) {
  const { prQuantizeFactor, bpm, selectedMidiEventsIds, setMidiEvents, setSelectedMidiEventsIds, setRegions, regions } = ctx;
  const msPerBeat = 60000 / bpm;
  const msStep = msPerBeat * prQuantizeFactor;
  if (!midiEventsIds) midiEventsIds = selectedMidiEventsIds;
  if (!midiEventsIds.length) return;

  // Quantize MIDI events
  let quantizedEvents: MidiEvent[] = [];
  setMidiEvents((prev) => {
    let updated = prev;
    quantizedEvents = [];
    for (const id of midiEventsIds!) {
      const mev = updated.find((r) => r.id === id);
      if (!mev) continue;
      const region = regions.find((r) => r.id === mev.RegionDataId);
      if (!region || region.type !== "midi") continue;
      const absoluteStart = getMidiEventAbsoluteStartMs(mev, region);
      const closestAbsolute = Math.round(absoluteStart / msStep) * msStep;
      const closestRelative = toMidiEventRelativeMs(closestAbsolute, region);
      const w = mev.endMs - mev.startMs;
      const quantized = cloneMidiEvent(mev);
      quantized.startMs = closestRelative;
      quantized.endMs = closestRelative + w;
      updated = getMidiEventsAfterPlacement(
        updated.filter((r) => r.id !== id),
        quantized,
        quantized.startMs,
        quantized.endMs,
        quantized.note,
      );
      quantizedEvents.push(quantized);
    }
    setSelectedMidiEventsIds(quantizedEvents.map((me) => me.id));

    return updated.slice().sort((a, b) => a.startMs - b.startMs);
  });

  setRegions((prev) => {
    let regionMap = new Map(prev.map((r) => [r.id, r]));
    for (const mev of quantizedEvents) {
      const region = regionMap.get(mev.RegionDataId);
      if (!region) continue;
      const regionDuration = region.endMs - region.startMs;
      if (mev.startMs < 0 || mev.endMs > regionDuration) {
        const nextStart = mev.startMs < 0 ? region.startMs - mev.startMs : region.startMs;
        const nextEnd = mev.endMs > regionDuration ? region.startMs + mev.endMs : region.endMs;
        region.startMs = nextStart;
        region.endMs = nextEnd;
        regionMap.set(region.id, region);
      }
    }
    return Array.from(regionMap.values());
  });
}

export function QuantizeRegionMidiEvents(region: MidiRegion, allContextMerged: GlobalContextMerged) {
  const { midiEvents } = allContextMerged;
  const ids = midiEvents.filter((r) => r.RegionDataId === region.id).map((r) => r.id);
  if (!ids.length) return;
  QuantizeSelectedMidiEvents(allContextMerged, ids);
}
