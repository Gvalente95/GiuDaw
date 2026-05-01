import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModuleCategories } from "models/track/module/type";

import { getEmptyModule, getModuleIndexAtId, getModulesFromType, getTrackModuleAtId } from "models/track/module/utils/get";
import { updateModule } from "models/track/module/utils/update";

export function clearTrackModuleAtId(track: Track, moduleId: number, ctx: GlobalContextMerged) {
  const module = getTrackModuleAtId(track, moduleId);
  if (!module) {
    console.warn("Error in clearTrackModuleAtId - module not found");
    return;
  }
  const type: TrackModuleCategories = module.type;
  if (type === "instrument") {
    updateModule(getEmptyModule(module.slotIdx, type), track, { type, idx: 0 }, ctx);
    return;
  }

  let modules = getModulesFromType(track, type);
  if (!modules || !Array.isArray(modules)) return;

  let idx = getModuleIndexAtId(modules, moduleId);
  if (idx === null || idx === -1) console.warn("Can't clear module in clearTrackModuleAtId - id not in modules");
  else modules.splice(idx, 1);
}
