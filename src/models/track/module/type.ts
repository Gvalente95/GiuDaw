import { fxLabelType, instrumentLabelType, midiTransformerLabelType } from "features/LeftPanel/TrackEditor/Controllers/type";
import { ControllerCategory, FxType, MidiControllerType, InstrumentType } from "features/LeftPanel/TrackEditor/Controllers/type";

export type TrackModuleCategories = "send" | ControllerCategory;
export type TrackModuleSend = { disabled?: boolean; slotIdx: number; type: "send"; id: number; label: string; data: { volume: number; outIdx: number } };
export type TrackModuleMidi = { disabled?: boolean; slotIdx: number; type: "midi-transformer"; id: number; label: midiTransformerLabelType; data: MidiControllerType };
export type TrackModuleFx = { disabled?: boolean; slotIdx: number; type: "fx"; id: number; label: fxLabelType; data: FxType };
export type TrackModuleInstrument = { disabled?: boolean; slotIdx: number; type: "instrument"; id: number; label: instrumentLabelType; data: InstrumentType };
export type TrackModule = TrackModuleSend | TrackModuleInstrument | TrackModuleFx | TrackModuleMidi;

export type TrackModuleByCategory = {
  send: TrackModuleSend;
  fx: TrackModuleFx;
  instrument: TrackModuleInstrument;
  "midi-transformer": TrackModuleMidi;
};

export type TrackModuleSlot = {
  type: TrackModuleCategories;
  idx: number;
};
