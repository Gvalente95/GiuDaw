import type { Track } from "models/track/type";

import { createTrack } from "models/track/factory";

export function cloneTrack(track: Track, addCopyPrefixToLabel = true): Track {
  const { id: _id, type: _type, color: _color, editAutoParam: _editAutoParam, ...init } = track;
  return createTrack(track.type, {
    ...init,
    label: track.label + (addCopyPrefixToLabel ? "_copy" : ""),
  });
}

export function cloneTracks(tracks: Track[]): Track[] {
  return tracks.map((tr) => cloneTrack(tr, false));
}
