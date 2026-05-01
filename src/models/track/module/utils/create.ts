import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleSlot } from "models/track/module/type";

import { refreshTrackModuleState, writeModule } from "./update";

let moduleIdCounter = 1;
function generateModuleId(): number {
  return moduleIdCounter++;
}
export function createModule(label: string, data: any, track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged): TrackModule {
  const newModule: TrackModule = {
    slotIdx: slot.idx,
    type: slot.type as any,
    label,
    data,
    id: generateModuleId(),
  };
  writeModule(newModule, track, slot);
  refreshTrackModuleState(track, ctx);
  return newModule;
}
