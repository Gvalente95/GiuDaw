import type { GlobalContextMerged } from "contexts/_index";
import type { Track, TrackType } from "models/track/type";

import { cleanupTrackPlayers } from "models/track/player/delete";
import { createTrackPlayer } from "models/track/player/create";
import { tryConnectToOutput } from "models/track/player/connect";

export function ensureTrackOutputs(ctx: GlobalContextMerged) {
  const { trackPlayersRef, tracks } = ctx;
  for (const [id, player] of trackPlayersRef.current.entries()) {
    const t = tracks.find((t) => t.id === id);
    if (t) tryConnectToOutput(t, player, ctx);
  }
}

export function ensureMasterPlayer(ctx: GlobalContextMerged) {
  const { masterTrack, trackPlayersRef } = ctx;
  if (!trackPlayersRef.current.has(masterTrack.id)) createTrackPlayer(masterTrack, ctx);
}

export function ensureTrackPlayers(ctx: GlobalContextMerged, insertTracks?: Track[]) {
  const { tracks, masterTrack } = ctx;

  ensureMasterPlayer(ctx);
  cleanupTrackPlayers(ctx);
  const allTracks = insertTracks ? [masterTrack, ...tracks, ...insertTracks] : [masterTrack, ...tracks];
  const validTypes: TrackType[] = ["midi", "audio", "stack", "aux"];
  const candidateTracks = allTracks.filter((t) => validTypes.includes(t.type));
  for (const t of candidateTracks) {
    createTrackPlayer(t, ctx);
  }
}
