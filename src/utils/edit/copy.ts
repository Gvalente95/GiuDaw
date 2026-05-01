import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Track } from "models/track/type";
import type { TrackModuleByCategory, TrackModuleCategories, TrackModuleFx, TrackModuleInstrument, TrackModuleMidi, TrackModuleSend } from "models/track/module/type";
import type { Region } from "models/region/type";
import type { MidiEvent } from "models/MidiEvent/type";

import { cloneTracks } from "models/track/utils/copy";
import { cloneRegions } from "models/region/utils/clone";
import { cloneMidiEvents } from "models/MidiEvent/utils/clone";
import { deleteSelectedMidiEvents } from "models/MidiEvent/utils/delete";
import { deleteSelectedTracks } from "models/track/utils/delete";
import { deleteSelectedRegions } from "models/region/utils";

export type PasteData =
  | { type: "none"; data: [] }
  | { type: "midi"; data: MidiEvent[] }
  | { type: "regions"; data: Region[] }
  | { type: "tracks"; data: Track[] }
  | { type: "send"; data: TrackModuleSend[] }
  | { type: "instrument"; data: TrackModuleInstrument[] }
  | { type: "midi-transformer"; data: TrackModuleMidi[] }
  | { type: "fx"; data: TrackModuleFx[] };

type CopyPasteType = Exclude<PasteData["type"], "none">;
type PasteDataByType<T extends PasteData["type"]> = Extract<PasteData, { type: T }>;

const copyPasteTypes: CopyPasteType[] = ["midi", "regions", "tracks", "fx", "send", "instrument"];

function isCopyPasteType(type: string): type is CopyPasteType {
  return copyPasteTypes.includes(type as CopyPasteType);
}

export const copyFunctionMap = new Map<any, Function>([
  ["tracks", cloneTracks],
  ["midi", cloneMidiEvents],
  ["regions", cloneRegions],
]);

export function getSelectionClones(elements: any[], selectedIds: number[], type: string) {
  if (!elements.length) return [];
  const selElements = elements.filter((r, _) => selectedIds.includes(type === "tracks" ? _ : r.id));
  const copyFn = copyFunctionMap.get(type);
  const copies = copyFn ? copyFn(selElements) : [];
  return copies;
}

export function saveSelectedAsCopyData(context: GlobalContextMerged, isCut: boolean = false) {
  const { lastClickedRef, setPasteData, selectedRegionIds, selectedTracksIndexes, selectedMidiEventsIds, midiEvents, regions, tracks } = context;
  const targetType =
    lastClickedRef.current === "track" && selectedTracksIndexes.length
      ? "tracks"
      : selectedMidiEventsIds.length
        ? "midi"
        : selectedRegionIds.length
          ? "regions"
          : selectedTracksIndexes.length
            ? "tracks"
            : "none";
  const targetEvents =
    targetType === "midi" ? [midiEvents, selectedMidiEventsIds] : targetType === "regions" ? [regions, selectedRegionIds] : targetType === "tracks" ? [tracks, selectedTracksIndexes] : [];
  const copies = getSelectionClones(targetEvents[0], targetEvents[1], targetType);
  if (!copies.length) console.warn(`saveSelectedAsCopyData couldn't copy elements (${targetEvents}) of type: ${targetType}`);
  if (isCut) {
    if (targetType === "tracks") deleteSelectedTracks(context);
    else if (targetType === "midi") deleteSelectedMidiEvents(context);
    else if (targetType === "regions") deleteSelectedRegions(context);
  }
  setPasteData({ data: copies, type: copies.length ? targetType : "none" });
}

export function handleCut(context: GlobalContextMerged) {
  saveSelectedAsCopyData(context, true);
}

function isSameAsPasteData(type: string, elements: any[], pasteData: PasteData): boolean {
  if (!isCopyPasteType(type)) return false;
  if (pasteData.type !== type) return false;
  return pasteData.data === elements;
}
export function canCopy(type: string, elements: any[], pasteData: PasteData): boolean {
  if (!isCopyPasteType(type)) return false;
  return elements.length > 0 && !isSameAsPasteData(type, elements, pasteData);
}

export function canCut(type: string, elements: any[], pasteData: PasteData): boolean {
  if (!isCopyPasteType(type)) return false;
  return elements.length > 0 && !isSameAsPasteData(type, elements, pasteData);
}

export function canPaste<T extends CopyPasteType>(type: T, pasteData: PasteData): pasteData is PasteDataByType<T>;
export function canPaste(type: string, pasteData: PasteData): boolean;
export function canPaste(type: string, pasteData: PasteData) {
  if (!isCopyPasteType(type)) return false;
  return pasteData.type === type && pasteData.data.length > 0;
}

export function cloneModuleData<T>(value: T): T {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function saveModuleAsCopyData<T extends TrackModuleCategories>(module: TrackModuleByCategory[T], type: T, ctx: GlobalContextMerged) {
  const { setPasteData } = ctx;
  const copy = cloneModuleData(module);
  setPasteData({ data: [copy], type } as PasteDataByType<T>);
}
