import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { Region } from "models/region/type";

import { selectAllTracks, selectAllRegions, reverseStateArrayByIds, findIndexesBy } from "utils";
import { ContextMenuOption, ctxOption, ctxOptionsParent, ctxSimpleOption } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";
import { getVisibleTracks, getSelectedTracks, getTrackRegionsCount, selectTrackRegions } from "models/track/utils/_index";
import { TrackTypes } from "models/track/type";

export function getTrackCtxSelectOption(allContextMerged: GlobalContextMerged): ContextMenuOption {
  const { setSelectedTracksIndexes, tracks, selectedTracksIndexes } = allContextMerged;
  const selTracks = getSelectedTracks(allContextMerged);
  const regionCount: number = selTracks.reduce((sum, t) => sum + getTrackRegionsCount(t, allContextMerged), 0);

  const allTracksCount = tracks.length;
  const opts = [ctxSimpleOption("All", () => selectAllTracks(allContextMerged), allTracksCount)];

  if (regionCount > 0) opts.push(ctxSimpleOption(`Regions`, () => selectAllRegions(allContextMerged, true), regionCount));

  var typeOptions: any = [];
  var visibleTracks = getVisibleTracks(allContextMerged);
  TrackTypes.forEach((type) => {
    const indexes = findIndexesBy(visibleTracks, (t) => t.type === type);
    const filteredIndexes = indexes.filter((i) => !selectedTracksIndexes.includes(i));
    if (filteredIndexes.length > 0) typeOptions.push(ctxSimpleOption(type, () => setSelectedTracksIndexes(indexes), indexes.length));
  });
  if (typeOptions.length) opts.push(ctxOptionsParent("Type", typeOptions));
  if (selectedTracksIndexes.length) opts.push(ctxOption("None", () => setSelectedTracksIndexes([])));
  return ctxOptionsParent("Tracks", opts);
}

export function regionsSelectionCtxOption(t: Track | null, ctx: GlobalContextMerged) {
  const { selectedRegionIds, regions, setSelectedRegionIds } = ctx;
  var allRegionsCount = regions.length;

  const opts = [ctxSimpleOption("All", () => selectAllRegions(ctx), allRegionsCount)];
  if (t) {
    var tCount = getTrackRegionsCount(t, ctx);
    if (tCount > 0) opts.push(ctxSimpleOption(`From track`, () => selectTrackRegions(t, ctx), tCount));
  }
  if (selectedRegionIds.length) {
    if (selectedRegionIds.length && selectedRegionIds.length !== regions.length) {
      const revCount = regions.length - selectedRegionIds.length;
      opts.push(ctxSimpleOption(`reverse`, () => reverseStateArrayByIds(setSelectedRegionIds, regions, selectedRegionIds), revCount));
    }
    opts.push(ctxOption("None", () => setSelectedRegionIds([])));
  }

  return ctxOptionsParent("Regions", opts);
}

export function getSelectionCtxOptions(e: MouseEvent, r: Region | null, track: Track | null, ctx: GlobalContextMerged): ContextMenuOption {
  var opts = [];
  if (ctx.regions.length) opts.push(regionsSelectionCtxOption(track, ctx));
  opts.push(getTrackCtxSelectOption(ctx));

  var selectionOption = ctxOptionsParent("Select", opts);
  return selectionOption;
}
