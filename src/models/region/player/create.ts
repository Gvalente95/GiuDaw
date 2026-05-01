import * as Tone from "tone";

import type { GlobalContextMerged } from "contexts/_index";
import type { ExtendedPlayer } from "services/playback/type";
import type { Region } from "models/region/type";
import type { TrackPlayer } from "models/track/player/type";

import { TonePlayer } from "services/playback/type";
import { getRegionEndMs, getRegionStartMs } from "models/region/utils";
import { getRegionGainAtPosition } from "./update";

export function createRegionPlayer(trackPlayer: TrackPlayer, region: Region, buffer: any, ctx: GlobalContextMerged) {
  const tonePlayer = new TonePlayer();
  const regionPlayer = tonePlayer.withPlayer(buffer, undefined, { managed: false }) as ExtendedPlayer;

  const regionStart = getRegionStartMs(region);
  const regionEnd = getRegionEndMs(region);
  regionPlayer.lastStartMs = regionStart;
  regionPlayer.lastEndMs = regionEnd;

  const contentDurationSec = Math.max(0, buffer.duration - region.truncStart / 1000 - region.truncEnd / 1000);
  const timelineDurationSec = Math.max(0, (region.endMs - region.startMs - region.truncStart - region.truncEnd) / 1000);
  const playbackRate = contentDurationSec > 0 && timelineDurationSec > 0 ? contentDurationSec / timelineDurationSec : 1;

  regionPlayer.playbackRate = playbackRate;
  const visibleStartMs = regionStart;
  const elapsedTimelineSec = Math.max(0, (ctx.playheadMs - visibleStartMs) / 1000);
  const offset = elapsedTimelineSec * playbackRate + region.truncStart / 1000;
  const remainingTimelineSec = Math.max(0, (regionEnd - ctx.playheadMs) / 1000);
  const duration = remainingTimelineSec * playbackRate;

  regionPlayer.start(0, offset, duration);
  const regionGain = new Tone.Gain(getRegionGainAtPosition(region, ctx));
  const regionPitcher = new Tone.PitchShift(0);

  regionPlayer.connect(regionPitcher);
  regionPitcher.connect(regionGain);

  regionGain.connect(trackPlayer.fxInputNode);

  regionPlayer.gainNode = regionGain;
  regionPlayer.pitchShiftNode = regionPitcher;

  regionPlayer.panVolNode = trackPlayer.panVolNode;

  ctx.regionPlayersRef.current.set(region.id, regionPlayer);
  trackPlayer.activeRegionPlayerId = region.id;
}
