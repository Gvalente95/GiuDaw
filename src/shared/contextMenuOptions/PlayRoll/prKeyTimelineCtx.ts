import type { GlobalContextMerged } from "contexts/Global_Context";
import type { MidiRegion } from "models/region/type";

import { closeEditor } from "features/BottomPanel/Piano-roll/components/utils";
import { ContextMenuOption, ctxOption, ctxOptionsParent } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";
import { getMevCtxOpts } from "shared/contextMenuOptions/midiEventCtx";
import { getSnapCtxOptions } from "shared/contextMenuOptions/Parameters/snapCtx";

export function buildPrTimelineCtxOpts(e: MouseEvent, region: MidiRegion | null, ctx: GlobalContextMerged): ContextMenuOption[] {
  const { BottomPanelRef, setLastClickedPanel, setPrKeyboardActive, prKeyboardActive, regionLockId, setRegionLockId } = ctx;
  var options: ContextMenuOption[] = [];
  options.push(getMevCtxOpts(e, null, region, ctx));
  options.push(ctxOptionsParent("Snap", getSnapCtxOptions(ctx, false)));
  if (region) options.push(ctxOption(`${regionLockId === region.id ? "Unfocus" : "Focus"} Region`, () => setRegionLockId((prev) => (prev ? null : region.id))));
  options.push(ctxOption(`${prKeyboardActive ? "Disable" : "Enable"} Keyboard`, () => setPrKeyboardActive(!prKeyboardActive)));

  options.push(ctxOption("Close Editor", () => closeEditor(BottomPanelRef, setLastClickedPanel)));
  return options;
}
