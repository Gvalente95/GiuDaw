import type { GlobalContextMerged } from "contexts/Global_Context";

import { copyPasteCtxOption } from "./copyPasteCtx";
import { ctxOption, ContextMenuOption, ctxSimpleOption, ctxOptionsParent } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";

import { addTrack } from "models/track/factory";
import { DuplicateItem, toLabel } from "utils";
import {
  deleteSelectedTracks,
  getSelectedTracks,
  hideSelectedTracks,
  setSelectedTracksAllAutomationsState,
  setSelectedTracksAutomationDisplay,
  setSelectedTracksAutomationState,
} from "models/track/utils/_index";

export function getTrackCtxCreateOption(allContextMerged: GlobalContextMerged): ContextMenuOption {
  return ctxOptionsParent("Add Track", [
    ctxOption("Audio", () => addTrack(allContextMerged, "audio")),
    ctxOption("Midi", () => addTrack(allContextMerged, "midi")),
    ctxOption("Aux", () => addTrack(allContextMerged, "aux")),
    ctxOption("Stack", () => addTrack(allContextMerged, "stack"), false, "bottom"),
  ]);
}

export function getTrackCtxEditOption(ctx: GlobalContextMerged): ContextMenuOption[] {
  const { selectedTracksIndexes } = ctx;
  const count = selectedTracksIndexes.length;
  if (!count) return [];
  var selectedTracks = getSelectedTracks(ctx);
  var automationsCount = 0;

  selectedTracks.forEach((t) => (automationsCount += t.automations.length));
  return [
    ctxSimpleOption(`Duplicate`, () => DuplicateItem(ctx), count),
    ctxSimpleOption(`Delete`, () => deleteSelectedTracks(ctx), count),
    ctxOptionsParent(
      `Automations`,
      [
        ctxSimpleOption("Show", () => setSelectedTracksAutomationDisplay(ctx, true)),
        ctxSimpleOption("Hide", () => setSelectedTracksAutomationDisplay(ctx, false)),
        ctxSimpleOption("Enable", () => setSelectedTracksAutomationState(ctx, true), count),
        ctxSimpleOption("Disable", () => setSelectedTracksAutomationState(ctx, false), count),
        ctxSimpleOption("Enable All", () => setSelectedTracksAllAutomationsState(ctx, true), automationsCount),
        ctxSimpleOption("Disable All", () => setSelectedTracksAllAutomationsState(ctx, false), automationsCount),
      ],
      toLabel(count),
    ),
    ctxSimpleOption(`Hide`, () => hideSelectedTracks(ctx), count),
  ];
}

export function getTrackCtxOptions(e: MouseEvent, ctx: GlobalContextMerged): ContextMenuOption {
  var editOptions = getTrackCtxEditOption(ctx);
  var copyPasteOptions = copyPasteCtxOption(e, "tracks", ctx.selectedTracksIndexes, ctx.tracks, ctx);
  return ctxOptionsParent("Selected Tracks", [...editOptions, ...copyPasteOptions], toLabel(ctx.selectedTracksIndexes.length));
}
