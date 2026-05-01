import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackPlayer } from "models/track/player/type";

import { getTrackPlayer } from "models/track/player/get";
import { disposeTrackPlayer } from "models/track/player/delete";

export function stopTrackPlayback(track: Track, ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  const player = getTrackPlayer(track.id, trackPlayersRef);
  if (player) disposeTrackPlayer(player);
  trackPlayersRef.current.delete(track.id);
}

export function stopTrackPlayer(player: TrackPlayer) {
  player.stop();
}

export function stopAllTrackPlayers(ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  trackPlayersRef.current.forEach((player) => stopTrackPlayer(player));
}
