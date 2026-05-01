import { GlobalContextMerged } from "contexts/_index";

import { pasteCopyData } from "utils/edit/paste";
import { canCopy, canPaste, canCut, handleCut } from "utils";
import { ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { getSelectionClones } from "utils";

export function copyPasteCtxOption(e: MouseEvent | null, type: any, selectedEvents: number[], events: any[], ctx: GlobalContextMerged) {
  const { pasteData, setPasteData } = ctx;

  function copy() {
    setPasteData({ type: type, data: getSelectionClones(events, selectedEvents, type) });
  }
  const opts = [];
  if (canCopy(type, selectedEvents, pasteData)) opts.push(ctxSimpleOption("Copy", () => copy(), undefined, "handleCopy_Key"));
  if (canCut(type, selectedEvents, pasteData)) opts.push(ctxSimpleOption("Cut", () => handleCut(ctx), undefined, "handleCut_Key"));

  if (e && canPaste(type, ctx.pasteData)) opts.push(ctxSimpleOption(`Paste ${ctx.pasteData.type}`, () => pasteCopyData(ctx, e), pasteData.data.length, "handlePaste_Key"));
  return opts;
}

export function copyPasteMidiEvents(e: MouseEvent | null, ctx: GlobalContextMerged) {
  return copyPasteCtxOption(e, "midi", ctx.selectedMidiEventsIds, ctx.midiEvents, ctx);
}

export function copyPasteRegionsCtxOption(e: MouseEvent | null, ctx: GlobalContextMerged) {
  return copyPasteCtxOption(e, "regions", ctx.selectedRegionIds, ctx.regions, ctx);
}

export function copyPasteTracksCtxOption(e: MouseEvent | null, ctx: GlobalContextMerged) {
  return copyPasteCtxOption(e, "tracks", ctx.selectedTracksIndexes, ctx.tracks, ctx);
}
