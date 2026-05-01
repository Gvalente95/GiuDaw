import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import { partitionArray } from "utils";

export function sortTracks(ctx: GlobalContextMerged) {
  const { tracks, selectedTracksIndexes, setTracks, setSelectedTracksIndexes } = ctx;

  const selectedIdSet = new Set(selectedTracksIndexes.map((index) => tracks[index]?.id).filter((id): id is Track["id"] => id !== undefined));
  const sortedTracks = partitionArray(tracks, (t: Track) => t.type === "aux");
  const newSelectedIndexes = sortedTracks.flatMap((track, index) => (selectedIdSet.has(track.id) ? [index] : []));
  setSelectedTracksIndexes(newSelectedIndexes);
  setTracks(sortedTracks);
}
