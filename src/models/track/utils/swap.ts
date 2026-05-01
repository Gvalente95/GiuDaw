import type { Region } from "models/region/type";
import type { Track } from "models/track/type";

export function swapTracks(a_idx: number, b_idx: number, tracks: any[], setTracks: React.Dispatch<React.SetStateAction<Region[]>>, regions: Region[]): boolean {
  if (a_idx === b_idx || a_idx < 0 || a_idx >= tracks.length || b_idx < 0 || b_idx >= tracks.length) return false;
  for (const r of regions) {
    if (r.trackIndex === a_idx) r.trackIndex = b_idx;
    else if (r.trackIndex === b_idx) r.trackIndex = a_idx;
  }
  [tracks[a_idx], tracks[b_idx]] = [tracks[b_idx], tracks[a_idx]];
  setTracks((prev) => [...prev]);
  return true;
}

export function reorderSelectedTracksOnDrop(
  selectedTracksIndexes: number[],
  dropIndex: number,
  tracks: Track[],
  regions: Region[],
  setTracks: React.Dispatch<React.SetStateAction<Track[]>>,
): number[] {
  if (!selectedTracksIndexes?.length || dropIndex == null || dropIndex < 0 || dropIndex > tracks.length) return [];

  const selected = Array.from(new Set(selectedTracksIndexes)).sort((a, b) => a - b);
  const validSelected = selected.filter((idx) => idx >= 0 && idx < tracks.length);
  if (!validSelected.length) return [];

  const selectedSet = new Set(validSelected);
  const selectedEntries = validSelected.map((idx) => ({ idx, track: tracks[idx] }));
  const restEntries = tracks.map((track, idx) => ({ idx, track })).filter((entry) => !selectedSet.has(entry.idx));

  const insertionPos = restEntries.filter((entry) => entry.idx < dropIndex).length;
  const nextEntries = [...restEntries.slice(0, insertionPos), ...selectedEntries, ...restEntries.slice(insertionPos)];

  const indexMap = new Map<number, number>();
  nextEntries.forEach((entry, nextIdx) => indexMap.set(entry.idx, nextIdx));

  for (const region of regions) {
    const nextTrackIndex = indexMap.get(region.trackIndex);
    if (nextTrackIndex != null) region.trackIndex = nextTrackIndex;
  }

  const nextTracks = nextEntries.map((entry) => entry.track);
  setTracks(nextTracks);

  return validSelected.map((idx) => indexMap.get(idx) ?? idx).sort((a, b) => a - b);
}
