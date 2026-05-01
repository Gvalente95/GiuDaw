import type { GlobalContextMerged } from "contexts/_index";
import type { RegionPlayer } from "./type";

export function deleteAllRegionPlayers(ctx: GlobalContextMerged) {
  const { regionPlayersRef } = ctx;
  regionPlayersRef.current.forEach((player) => disposeRegionPlayer(player));
  regionPlayersRef.current.clear();
}

export function disposeRegionPlayer(player: RegionPlayer) {
  player.stop();
  player.dispose();
}

export function deleteRegionPlayer(regionId: number, regionPlayersRef: React.RefObject<Map<number, RegionPlayer>>) {
  const player = regionPlayersRef.current.get(regionId);
  if (player) {
    disposeRegionPlayer(player);
    regionPlayersRef.current.delete(regionId);
  }
}
