import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";

import { applyFade } from "../utils/fade";

export function toLinearGain(gain: number) {
  return Math.pow(10, gain / 20);
}

export function getRegionGainAtPosition(r: Region, ctx: GlobalContextMerged) {
  const fade = applyFade(r, ctx.playheadMs, r.gain);
  return toLinearGain(fade);
}

export function updateRegionPlayer(r: Region, ctx: GlobalContextMerged) {
  const player = ctx.regionPlayersRef.current.get(r.id);
  if (!player) return;
  if (player.gainNode) player.gainNode.gain.value = getRegionGainAtPosition(r, ctx);
  if (player.pitchShiftNode) player.pitchShiftNode.pitch = r.depitchSemitones;
}
