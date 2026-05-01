import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleSend, TrackModuleSlot, TrackModuleCategories } from "models/track/module/type";

import { isEmptyModule } from "models/track/module/utils/bool";

export function getModulesFromType(track: Track, type: TrackModuleCategories): TrackModule | null | TrackModule[] {
  if (type === "instrument") return track.instrumentModule;
  else if (type === "fx") return track.effectModules;
  else if (type === "midi-transformer") return track.midiTransformerModules;
  return track.sends;
}

export function getModuleAtId(modules: TrackModule[], id: number): TrackModule | undefined {
  return modules.find((m) => m && m.id === id);
}

export function getModuleIndexAtId(modules: TrackModule[], id: number): number {
  return modules.findIndex((m) => m && m.id === id);
}

export function getTrackModuleAtSlot(track: Track, slot: TrackModuleSlot): TrackModule | null {
  let modules = getModulesFromType(track, slot.type);
  if (!modules) return null;
  if (Array.isArray(modules)) return modules.find((module) => module && !isEmptyModule(module) && module.slotIdx === slot.idx) as TrackModuleSend;
  return modules;
}

export function getEmptyModule(slotIdx: number, type: TrackModuleCategories): TrackModule {
  if (type === "send") return { slotIdx: slotIdx, label: "", data: { volume: 0, outIdx: -1 } } as TrackModuleSend;
  return { slotIdx: slotIdx, label: "", id: -1, data: {} } as TrackModule;
}

export function getTrackModules(t: Track) {
  return [...t.midiTransformerModules, t.instrumentModule, ...t.effectModules, ...t.sends];
}

export function getTrackModuleAtId(t: Track, id: number): TrackModule | null {
  let modules = getTrackModules(t);
  let module = modules.find((m) => m && m.id === id);
  return module || null;
}
