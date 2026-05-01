import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";

import { ContextMenuOption } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";

import { getSelectionCtxOptions } from "shared/contextMenuOptions/selectionCtx";
import { getTrackCtxCreateOption, getTrackCtxOptions } from "shared/contextMenuOptions/tracksCtx";
import { getTrRegionsCtxOption, regionsCreateCtxOption } from "shared/contextMenuOptions/regionsTrCtx";
import { getHoverTrack } from "models/region/utils";
import { getTrack_Panel_Global_ContextOptions } from "./trackPanelCtx";

export function buildTrTimelineCtxOpts(e: MouseEvent, region: Region | null, ctx: GlobalContextMerged): ContextMenuOption[] {
  const { tracks, selectedRegionIds, setSelectedTracksIndexes, selectedTracksIndexes } = ctx;
  const track = getHoverTrack(e, ctx);
  if (track) {
    var trackIdx = tracks.indexOf(track);
    if (trackIdx !== -1 && !selectedTracksIndexes.includes(trackIdx)) setSelectedTracksIndexes([trackIdx]);
  }

  const options: ContextMenuOption[] = [];

  if (!track) options.push(getTrackCtxCreateOption(ctx));
  if (region) options.push(getTrRegionsCtxOption(e, region, track, ctx));
  if (track) options.push(regionsCreateCtxOption(e, track, ctx));
  if (track) options.push(getTrackCtxCreateOption(ctx));
  if (selectedRegionIds.length && !region) options.push(getTrRegionsCtxOption(e, null, track, ctx));
  if (!track) options.push(regionsCreateCtxOption(e, track, ctx));

  options.push(getTrackCtxOptions(e, ctx));
  options.push(getSelectionCtxOptions(e, region, track, ctx));
  options.push(...getTrack_Panel_Global_ContextOptions(e, ctx));
  return options;
}
