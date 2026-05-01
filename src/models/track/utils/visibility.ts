import type { GlobalContextMerged } from "contexts/_index";

import { cloneTrack } from "models/track/utils/copy";

export function hideSelectedTracks(ctx: GlobalContextMerged) {
  const { setTracks, setVisibleTrackIndexes, setSelectedTracksIndexes, tracks, selectedTracksIndexes } = ctx;
  setTracks((prev) =>
    prev.map((t, _) => {
      const tcopy = cloneTrack(t, false);
      if (selectedTracksIndexes.includes(_)) tcopy.isHidden = !tcopy.isHidden;
      return tcopy;
    }),
  );
  setVisibleTrackIndexes(tracks.filter((t) => t.isHidden).map((t) => tracks.indexOf(t)));
  setSelectedTracksIndexes((prev) => prev.filter((idx) => !tracks[idx].isHidden));
}
