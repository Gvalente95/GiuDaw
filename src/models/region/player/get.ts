import type { Region } from "models/region/type";
import type { RegionPlayer } from "./type";

export function getRegionPlayer(regionId: number, regionPlayersRef: React.RefObject<Map<number, RegionPlayer>>) {
  const player = regionPlayersRef.current.get(regionId);
  return player;
}
export function getRegionsPlayers(trackIndex: number, regions: Region[], regionPlayersRef: React.RefObject<Map<number, RegionPlayer>>) {
  const trackRegions = regions.filter((r) => r.trackIndex === trackIndex);
  return trackRegions.map((region) => regionPlayersRef.current.get(region.id)).filter(Boolean); // Only return existing players
}
