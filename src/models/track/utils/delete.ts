import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Region } from "models/region/type";
import type { MidiEvent } from "models/MidiEvent/type";
import type { Track } from "models/track/type";

import { clamp } from "utils";
import { createTrack } from "models/track/factory";
import { getSelectedTracks, getTrackIndexesFromIds } from "models/track/utils/get";
import { deleteTracksPlayers } from "models/track/player/delete";

function removeTrackIndexes(indexes: number[], ctx: GlobalContextMerged) {
  const { tracks, regions, setMidiEvents, rowHeights, defaultRowHeight, setRowHeights, setSelectedTracksIndexes, setTracks, setRegions } = ctx;

  const validIndexes = Array.from(new Set(indexes)).filter((i) => Number.isInteger(i) && i >= 0 && i < tracks.length);
  if (validIndexes.length === 0) return;

  const removedSet = new Set(validIndexes);
  const minSelected = Math.min(...validIndexes);

  const removedRegionIds = new Set(regions.filter((region: Region) => removedSet.has(region.trackIndex)).map((region: Region) => region.id));

  const trackIndexRemap = new Map<number, number>();
  let nextTrackIdx = 0;
  for (let i = 0; i < tracks.length; i++) {
    if (!removedSet.has(i)) {
      trackIndexRemap.set(i, nextTrackIdx);
      nextTrackIdx++;
    }
  }

  setMidiEvents((prev: MidiEvent[]) => prev.filter((me) => !removedRegionIds.has(me.RegionDataId)));

  setRegions((prev: Region[]) => {
    const nextRegions = prev
      .filter((region) => !removedSet.has(region.trackIndex))
      .map((region) => {
        const remappedTrackIdx = trackIndexRemap.get(region.trackIndex);
        if (remappedTrackIdx === undefined) return null;
        return { ...region, trackIndex: remappedTrackIdx };
      })
      .filter((region): region is Region => region !== null);

    return nextRegions;
  });

  const remainingTracks = tracks.filter((_: Track, i: number) => !removedSet.has(i));
  const remainingHeights = rowHeights.filter((_, i) => !removedSet.has(i));

  const nextTracks = remainingTracks.length ? remainingTracks : [createTrack("audio", undefined)];
  const nextHeights = remainingHeights.length ? remainingHeights : [defaultRowHeight];
  const nextIndex = clamp(minSelected - 1, 0, nextTracks.length - 1);

  setTracks(nextTracks);
  setRowHeights(nextHeights);
  setSelectedTracksIndexes([nextIndex]);
}

export function deleteTracksFromIds(ids: number[], ctx: GlobalContextMerged) {
  const trackIndexes = getTrackIndexesFromIds(ids, ctx);
  removeTrackIndexes(trackIndexes, ctx);
  deleteTracksPlayers(ids, ctx);
}

export function deleteSelectedTracks(ctx: GlobalContextMerged) {
  const { selectedTracksIndexes } = ctx;
  if (!selectedTracksIndexes.length) return;
  const deleteIds = getSelectedTracks(ctx).map((t) => t.id);
  if (deleteIds.length) deleteTracksFromIds(deleteIds, ctx);
}

export const deleteTrack = (track: Track, ctx: GlobalContextMerged) => deleteTracksFromIds([track.id], ctx);

export const deleteTracks = (tracks: Track[], ctx: GlobalContextMerged) =>
  deleteTracksFromIds(
    tracks.map((t) => t.id),
    ctx,
  );
