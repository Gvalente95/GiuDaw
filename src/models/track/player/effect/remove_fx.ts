import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";

import { getTrackPlayer } from "../get";
import { rebuildPlayerFxChain } from "./update_fx";

export function removeToneFxFromChain(id: number, track: Track, ctx: GlobalContextMerged) {
  if (ctx.isPaused) return;
  const player = getTrackPlayer(track.id, ctx.trackPlayersRef);
  if (!player) {
    console.warn(`Error in removeToneFxFromChain - can't remove module at id ${id}: No Player: `);
    return;
  }
  const chain = player.effectsChain;
  if (!chain.length) {
    console.warn(`Error in removeToneFxFromChain - can't remove module at id ${id}: Player has no chain: `);
    return;
  }

  const idx = chain.findIndex((c) => c.id === id);
  if (idx === -1) {
    console.warn(`Error in removeToneFxFromChain - can't remove module at id ${id}: not in chain: `);
    return;
  }
  rebuildPlayerFxChain(track, player);
  console.warn("Module at index " + idx + " successfully removed.");
}
