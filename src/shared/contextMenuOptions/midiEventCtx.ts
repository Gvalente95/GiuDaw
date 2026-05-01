import type { GlobalContextMerged } from "contexts/Global_Context";
import type { MidiRegion } from "models/region/type";
import type { MidiEvent } from "models/MidiEvent/type";

import { QuantizeSelectedMidiEvents } from "models/MidiEvent/utils/quantize";
import { ContextMenuOption, ctxOption, ctxSimpleOption, ctxOptionsParent } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";
import { deleteSelectedMidiEvents } from "models/MidiEvent/utils/delete";
import { addMidiEventAtMouse } from "models/MidiEvent/factory";
import { copyPasteCtxOption } from "./copyPasteCtx";
import { getRegionMidiEvents } from "models/region/utils";
import { getNoteAtMouse } from "features/BottomPanel/Piano-roll/components/utils";

export function mevSelectionCtxOpts(region: MidiRegion, ctx: GlobalContextMerged) {
  const { selectedMidiEventsIds, setSelectedMidiEventsIds } = ctx;
  var regionMidiEvents = getRegionMidiEvents(region, ctx);
  var selectedRegionMidiEvents = regionMidiEvents.filter((mev) => selectedMidiEventsIds.includes(mev.id));

  const opts = [];
  opts.push(ctxSimpleOption("All", () => setSelectedMidiEventsIds(regionMidiEvents.map((r) => r.id)), regionMidiEvents.length));

  if (selectedRegionMidiEvents.length) {
    opts.push(ctxSimpleOption("None", () => setSelectedMidiEventsIds([])));
  }
  return ctxOptionsParent("Selection", opts);
}

export function mevCreateCtxOpts(e: MouseEvent, region: MidiRegion, ctx: GlobalContextMerged): ContextMenuOption {
  const noteName = getNoteAtMouse(e, ctx);
  const opt = [ctxOption(`new Midi Note [${noteName}]`, () => addMidiEventAtMouse(e, region, ctx))];
  return ctxOptionsParent(`Create`, opt);
}

export function mevEditSelectionCtxOpts(ctx: GlobalContextMerged) {
  const { selectedMidiEventsIds } = ctx;
  const count = selectedMidiEventsIds.length;
  const opts = [
    ctxSimpleOption(`Split`, () => {}, count),
    ctxSimpleOption(`Delete`, () => deleteSelectedMidiEvents(ctx), count),
    ctxSimpleOption(`Quantize`, () => QuantizeSelectedMidiEvents(ctx), count, "quantizeMidiEvents_Key"),
  ];
  return ctxOptionsParent(`Edit`, opts);
}

export function getMevCtxOpts(e: MouseEvent, midiEvent: MidiEvent | null, region: MidiRegion | null, ctx: GlobalContextMerged): ContextMenuOption {
  const { selectedMidiEventsIds } = ctx;
  const opts: ContextMenuOption[] = [];
  if (region) opts.push(mevCreateCtxOpts(e, region, ctx));
  if (selectedMidiEventsIds.length || midiEvent) opts.push(mevEditSelectionCtxOpts(ctx));
  if (region) opts.push(mevSelectionCtxOpts(region, ctx));
  opts.push(...copyPasteCtxOption(e, "midi", ctx.selectedMidiEventsIds, ctx.midiEvents, ctx));
  return ctxOptionsParent(`Notes`, opts);
}
