import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleFx, TrackModuleInstrument, TrackModuleMidi, TrackModuleSend, TrackModuleSlot } from "models/track/module/type";
import { getEmptyModule } from "./get";

export function refreshTrackModuleState(targetTrack: Track, ctx: GlobalContextMerged) {
  const targetTrackIdx = ctx.tracks.indexOf(targetTrack);
  if (targetTrackIdx === -1) {
    ctx.setMasterTrack((prev) => {
      const next = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev);
      next.effects = [...prev.effectModules];
      next.midiTransformerModules = [...prev.midiTransformerModules];
      next.sends = [...prev.sends];
      next.instrument = prev.instrumentModule ? { ...prev.instrumentModule } : null;
      return next;
    });
  } else ctx.setTracks((prev) => [...prev]);
}

export function updateModule(newModule: TrackModule, track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  writeModule(newModule, track, slot);
  refreshTrackModuleState(track, ctx);
}

export function writeModule(module: TrackModule, track: Track, slot: TrackModuleSlot) {
  if (slot.type === "midi-transformer") {
    while (track.midiTransformerModules.length < module.slotIdx) track.midiTransformerModules.push(getEmptyModule(track.midiTransformerModules.length, "midi-transformer") as TrackModuleMidi);
    track.midiTransformerModules[module.slotIdx] = { ...(module as TrackModuleMidi) };
  } else if (slot.type === "fx") {
    while (track.effectModules.length < module.slotIdx) track.effectModules.push(getEmptyModule(track.effectModules.length, "fx") as TrackModuleFx);
    track.effectModules[module.slotIdx] = { ...(module as TrackModuleFx) };
  } else if (slot.type === "send") {
    while (track.sends.length < module.slotIdx) track.sends.push(getEmptyModule(track.sends.length, "send") as TrackModuleSend);
    track.sends[module.slotIdx] = { ...(module as TrackModuleSend) };
  } else track.instrumentModule = { ...(module as TrackModuleInstrument) };
}
