import { GlobalContextMerged } from "contexts/Global_Context";
import { ContextMenuOption } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";

import { getTrack_Panel_Global_ContextOptions } from "./trackPanelCtx";

import { getHoverTrack } from "models/region/utils";
import { getTrackCtxCreateOption, getTrackCtxOptions } from "shared/contextMenuOptions/tracksCtx";

export function buildTrHeadersContainerCtxOpts(e: MouseEvent, ctx: GlobalContextMerged): ContextMenuOption[] {
  const { setSelectedTracksIndexes, selectedTracksIndexes, tracks } = ctx;

  const track = getHoverTrack(e, ctx);
  if (track) {
    var trackIdx = tracks.indexOf(track);
    if (trackIdx !== -1 && !selectedTracksIndexes.includes(trackIdx)) setSelectedTracksIndexes([trackIdx]);
  }
  var createOptions = getTrackCtxCreateOption(ctx);
  var trackOptionsMaster = getTrackCtxOptions(e, ctx);
  var defaultOptions = getTrack_Panel_Global_ContextOptions(e, ctx);
  if (track) return [trackOptionsMaster, createOptions, ...defaultOptions];
  return [createOptions, trackOptionsMaster, ...defaultOptions];
}
