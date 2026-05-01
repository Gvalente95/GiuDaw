import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackPlayer } from "models/track/player/type";

import { getTrackAutomatizedValue } from "models/Automation";

export function getTrackPanValues(t: Track, ctx: GlobalContextMerged): { volume: number; pan: number } {
  var autoPan = getTrackAutomatizedValue(t, "pan", ctx);
  var autoVolume = getTrackAutomatizedValue(t, "volume", ctx);
  var gainAutom = getTrackAutomatizedValue(t, "gain", ctx);
  const volume = autoVolume + gainAutom;
  return { volume: volume, pan: autoPan };
}

export function getTrackPlayer(trackId: number, trackPlayersRef: React.RefObject<Map<number, TrackPlayer>>) {
  if (!trackPlayersRef || !trackPlayersRef.current) return;
  const player = trackPlayersRef.current.get(trackId);
  return player;
}

export function getTracksPlayers(tracks: Track[], trackPlayersRef: React.RefObject<Map<number, TrackPlayer>>) {
  return tracks.map((t) => trackPlayersRef.current.get(t.id)).filter(Boolean);
}
