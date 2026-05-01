import { GlobalContextMerged } from "contexts/Global_Context";

import { cloneTrack } from "models/track/utils/copy";

import { AudioRegion, Region, MidiRegion } from "models/region/type";
import { cloneRegion } from "models/region/utils/clone";
import { placeRegion } from "models/region/utils/place";

export function DuplicateItem(context: GlobalContextMerged) {
  const { setSelectedTracksIndexes, playheadMs, selectedTracksIndexes, tracks, setTracks, setRegions, selectedRegionIds, regions, lastClickedRef } = context;
  const target = lastClickedRef.current;

  if (target === "region") {
    const copyRegions = regions
      .filter((r: Region) => selectedRegionIds.includes(r.id))
      .map((r: AudioRegion | MidiRegion) => {
        var w = r.endMs - r.startMs;
        const newR = cloneRegion(r);
        newR.startMs = playheadMs;
        newR.endMs = playheadMs + w;
        return newR;
      });
    let newRegions: Region[] = [...copyRegions];
    for (const regionId of selectedRegionIds) {
      const regionObj = regions.find((r: Region) => r.id === regionId);
      if (regionObj) {
        newRegions = placeRegion(regionObj, newRegions);
      }
    }
    setRegions(newRegions);
  } else if (target === "track") {
    let newTracks = [...tracks];
    const startIdx = Math.max(...selectedTracksIndexes) + 1;
    const sortedSelected = [...selectedTracksIndexes].sort((a, b) => b - a);
    let insertedCount = 0;
    for (let i = 0; i < sortedSelected.length; i++) {
      const idx = sortedSelected[i];
      const copy = tracks[idx] ? cloneTrack(tracks[idx], undefined) : null;
      if (!copy) continue;
      const insertIdx = startIdx;
      newTracks.splice(insertIdx, 0, copy);
      insertedCount++;
    }
    setTracks(newTracks);
    if (insertedCount > 0) {
      setRegions((prev: Region[]) => {
        for (const region of prev) {
          if (region.trackIndex >= startIdx) region.trackIndex += insertedCount;
        }
        return [...prev];
      });
    }
    setSelectedTracksIndexes(Array.from({ length: insertedCount }, (_, i) => startIdx + i));
  }
}
