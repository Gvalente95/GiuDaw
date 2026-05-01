import type { GlobalContextMerged } from "contexts/Global_Context";
import type { MidiEvent } from "models/MidiEvent/type";
import type { Region } from "models/region/type";
import { stopRegionPlayback } from "models/region/player/stop";

export function deleteRegion(region: Region, context: GlobalContextMerged) {
  const { setMidiEvents, setRegions, setSelectedRegionIds, regionLockId, setRegionLockId } = context;

  if (regionLockId === region.id) setRegionLockId(null);
  setMidiEvents((prev: MidiEvent[]) => prev.filter((me) => me.RegionDataId !== region.id));
  setRegions((prev: Region[]) => prev.filter((r) => r.id !== region.id));
  setSelectedRegionIds((prev: number[]) => prev.filter((id) => id !== region.id));
  if (!context.isPaused) stopRegionPlayback(region, context);
}

export function deleteSelectedRegions(context: GlobalContextMerged) {
  const { setMidiEvents, selectedRegionIds, isPaused, setSelectedRegionIds, setRegions, regions } = context;
  if (!selectedRegionIds.length) return;

  if (!isPaused) {
    for (const id of selectedRegionIds) {
      const region = regions.find((r) => r.id === id);
      stopRegionPlayback(region, context);
    }
  }

  setMidiEvents((prev: MidiEvent[]) => prev.filter((me) => !selectedRegionIds.includes(me.RegionDataId)));
  setRegions((prev: Region[]) => prev.filter((region) => !selectedRegionIds.includes(region.id)));
  setSelectedRegionIds([]);
}
