import type { GlobalContextMerged } from "contexts/_index";
import type { TrackPlayer } from "models/track/player/type";
import type { Track, TrackType } from "models/track/type";

import { getTrackPlayer } from "models/track/player/get";
import { deleteRegionPlayer } from "models/region/player/delete";
import { getTrackIds } from "models/track/utils/get";
import { disposeTrackEqNodes } from "models/track/player/eq";

export function deleteAllTrackPlayers(ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  trackPlayersRef.current.forEach((player) => disposeTrackPlayer(player));
  trackPlayersRef.current.clear();
}

export function disposeTrackPlayer(player: TrackPlayer) {
  if (player.effectsChain && Array.isArray(player.effectsChain)) {
    for (const effectObj of player.effectsChain) {
      if (effectObj.effect && typeof effectObj.effect.dispose === "function") {
        effectObj.effect.disconnect();
        effectObj.effect.dispose();
      }
    }
    player.effectsChain.length = 0;
  }
  disposeTrackEqNodes(player.eqNodes);
  player.eqNodes = [];
  const attachedNodes = [player.meterNode, player.analyzer, player.panVolNode, player.fxInputNode];
  for (const n of attachedNodes) {
    if (n) {
      n.disconnect();
      n.dispose();
    }
  }
  player.stop();
  player.dispose();
}

export function deleteTrackPlayer(trackId: number, ctx: GlobalContextMerged) {
  const player = getTrackPlayer(trackId, ctx.trackPlayersRef);
  if (!player) return;
  const regionPlayerId = player?.activeRegionPlayerId;
  if (regionPlayerId && regionPlayerId !== -1) deleteRegionPlayer(regionPlayerId, ctx.regionPlayersRef);
  disposeTrackPlayer(player);
  ctx.trackPlayersRef.current.delete(trackId);
}

export function deleteTracksPlayers(ids: number[], ctx: GlobalContextMerged) {
  for (const id of ids) deleteTrackPlayer(id, ctx);
}

export function cleanupTrackPlayers(ctx: GlobalContextMerged, insertTracks?: Track[]) {
  const { tracks, trackPlayersRef, masterTrack } = ctx;
  const allTracks = insertTracks ? [...tracks, ...insertTracks] : tracks;
  const validTypes: TrackType[] = ["midi", "audio", "stack", "aux"];
  const ids = getTrackIds(allTracks, (t) => validTypes.includes(t.type));
  for (const key of Array.from(trackPlayersRef.current.keys())) {
    if (key !== masterTrack.id && !ids.includes(key)) deleteTrackPlayer(key, ctx);
  }
}
