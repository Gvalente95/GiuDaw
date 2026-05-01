import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleFx, TrackModuleSlot } from "models/track/module/type";

import { ContextMenuOption, ctxOption, ctxOptionsParent, ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { clearTrackModuleAtId, createModule, updateModule } from "models/track/module/utils/_index";
import { canCopy, canPaste, pasteModule, saveModuleAsCopyData } from "utils";
import { isEmptyModule } from "models/track/module/utils/bool";
import { fxDefaultsControlsData, instrumentDefaultsControlsData, midiDefaultsControlsData } from "features/LeftPanel/TrackEditor/Controllers/default";
import { ControllerCategory } from "features/LeftPanel/TrackEditor/Controllers/type";
import { insertToneFx } from "models/track/player/effect/set_fx";

const typeToOpts = {
  fx: getFxSlot_SetOptions,
  instrument: getInstrumentSlot_SetOptions,
  send: getSendSlot_SetOptions,
  "midi-transformer": getMidiSlot_SetOptions,
};

export const getMidiOptions = (t: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged): ContextMenuOption[] => {
  return midiDefaultsControlsData.map((opt) => ctxSimpleOption(opt.label, () => createModule(opt.label, opt.data, t, slot, ctx)));
};

export const getFxOptions = (t: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged): ContextMenuOption[] => {
  return fxDefaultsControlsData.map((opt) =>
    ctxSimpleOption(opt.label, () => {
      const newModule = createModule(opt.label, opt.data, t, slot, ctx);
      insertToneFx(newModule as TrackModuleFx, slot.idx, t, ctx);
    }),
  );
};

export const getInstrumentOptions = (t: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged): ContextMenuOption[] => {
  return instrumentDefaultsControlsData.map((opt) =>
    ctxSimpleOption(opt.label, () => {
      createModule(opt.label, opt.data, t, slot, ctx);
    }),
  );
};

export function getLastSlotIndex(t: Track, slot: ControllerCategory) {
  let modules = slot === "midi-transformer" ? t.midiTransformerModules : slot === "fx" ? t.effectModules : null;
  if (!modules || !modules.length) return 0;
  return modules.length;
}

export function getAllTrackControlsOptions(t: Track, ctx: GlobalContextMerged, lastSlotType?: ControllerCategory | null) {
  let fxSlot: TrackModuleSlot = { type: "fx", idx: getLastSlotIndex(t, "fx") };
  if (t.type !== "midi") return getFxOptions(t, fxSlot, ctx);

  let options = [];

  if (!lastSlotType || lastSlotType === "midi-transformer") {
    let midiSlot: TrackModuleSlot = { type: "midi-transformer", idx: getLastSlotIndex(t, "midi-transformer") };
    let instrumentSlot: TrackModuleSlot = { type: "instrument", idx: 0 };
    options.push(ctxOptionsParent("instrument", getInstrumentOptions(t, instrumentSlot, ctx)));
    options.push(ctxOptionsParent("midi-transformer", getMidiOptions(t, midiSlot, ctx)));
    if (lastSlotType === "midi-transformer") return options;
  }
  options.push(ctxOptionsParent("fx", getFxOptions(t, fxSlot, ctx)));
  return options;
}

export function getTrackControlsOptions(t: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged): ContextMenuOption[] {
  let options = [];
  if (slot.type === "instrument") return getInstrumentOptions(t, slot, ctx);
  if (t.type === "midi") options.push(ctxOptionsParent("Midi", getMidiOptions(t, slot, ctx)));
  options.push(ctxOptionsParent("Fx", getFxOptions(t, slot, ctx)));
  return options;
}

function getSendSlot_SetOptions(track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  return ctx.buses.map((b) => ctxOption(b.name, () => updateModule({ slotIdx: slot.idx, type: slot.type as any, id: slot.idx, label: b.name, data: { volume: 0, outIdx: 0 } }, track, slot, ctx)));
}

function getMidiSlot_SetOptions(track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  let options = getMidiOptions(track, slot, ctx);
  return options;
}

function getInstrumentSlot_SetOptions(track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  let options = getInstrumentOptions(track, slot, ctx);
  return options;
}

function getFxSlot_SetOptions(track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  let fxOptions = getFxOptions(track, slot, ctx);
  return fxOptions;
}

function getMixerSlot_DeleteOptions(module: TrackModule | null, track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged): ContextMenuOption[] {
  const type = slot.type;
  var options: ContextMenuOption[] = [];
  if (module) options.push(ctxOption("Remove ", () => clearTrackModuleAtId(track, module.id, ctx)));
  const count = type === "fx" ? track.effectModules.length : type === "send" ? track.sends.length : track.instrumentModule === null ? 0 : 1;
  if (count > 1) {
    options.push(
      ctxSimpleOption(
        "Remove all " + type,
        () => {
          if (type === "send") track.sends = [];
          else track.effectModules = [];
          ctx.setTracks(ctx.tracks);
        },
        count,
      ),
    );
  }
  return options;
}

function getMxSlotCopyPasteOpts(module: TrackModule | null, track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged) {
  const opts = [];
  if (module && !isEmptyModule(module) && canCopy(slot.type, [module], ctx.pasteData)) opts.push(ctxOption("Copy", () => saveModuleAsCopyData(module, slot.type, ctx)));
  if (canPaste(slot.type, ctx.pasteData)) opts.push(ctxOption("Paste", () => pasteModule(track, slot, ctx)));
  return opts;
}

export function getMixerSlot_Options(module: TrackModule | null, track: Track, slot: TrackModuleSlot, ctx: GlobalContextMerged, isDropdown = false): ContextMenuOption[] {
  var options: ContextMenuOption[] = [];

  const setoption = typeToOpts[slot.type];
  if (!setoption) {
    console.warn("Error in getMixerSlot_Options - no Set Options found for type " + slot.type);
    return [];
  }

  options.push(ctxOptionsParent("set", typeToOpts[slot.type](track, slot, ctx)));
  if (!isEmptyModule(module)) {
    options.push(ctxOption("Open", () => {}));
    options.push(...getMixerSlot_DeleteOptions(module, track, slot, ctx));
  }
  options.push(...getMxSlotCopyPasteOpts(module, track, slot, ctx));
  if (options.length === 1) return [...options];
  return options;
}
