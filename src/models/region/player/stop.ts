import type { GlobalContextMerged } from "contexts/_index";

import type { RegionPlayer } from "models/region/player/type";
import type { Region } from "models/region/type";

import { disposeTrackInstrumentRuntimes } from "models/instrument/dispose";
import { ActiveMidiNotePlayer } from "models/instrument/type";
import { getTrackPlayer } from "models/track/player/get";

export function stopAllRegionPlayers(ctx: GlobalContextMerged) {
  const { regionPlayersRef, playingNotesRef, trackMidiInstrumentRef } = ctx;
  regionPlayersRef.current.forEach((player) => stopRegionPlayer(player));
  regionPlayersRef.current.clear();
  playingNotesRef.current.forEach((player) => stopMidiNotePlayer(player));
  playingNotesRef.current.clear();
  disposeTrackInstrumentRuntimes(trackMidiInstrumentRef.current);
}

export function stopRegionPlayer(player: RegionPlayer) {
  player.stop();
  player.dispose();
}

export function stopMidiNotePlayer(player: ActiveMidiNotePlayer) {
  player.release();
}

export function stopRegionPlayback(region: Region, ctx: GlobalContextMerged) {
  const { regionPlayersRef, playingNotesRef, midiEvents } = ctx;
  const player = regionPlayersRef.current.get(region.id);
  if (player) {
    stopRegionPlayer(player);
    const regionTrack = ctx.tracks[region.trackIndex];
    const trackPlayer = getTrackPlayer(regionTrack.id, ctx.trackPlayersRef);
    if (trackPlayer && trackPlayer.activeRegionPlayerId === region.id) trackPlayer.activeRegionPlayerId = -1;
  }
  if (region.type === "midi") {
    const regionMidiEvents = midiEvents.filter((me) => me.RegionDataId === region.id);
    for (const me of regionMidiEvents) {
      const synth = playingNotesRef.current.get(me.id);
      if (synth) {
        stopMidiNotePlayer(synth);
        playingNotesRef.current.delete(me.id);
      }
    }
    regionPlayersRef.current.delete(region.id);
  }
}
