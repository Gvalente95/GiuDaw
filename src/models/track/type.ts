import type { Automation } from "models/Automation";
import type { BusId } from "models/Bus/type";
import type { TrackModuleSend, TrackModuleFx, TrackModuleInstrument, TrackModuleMidi } from "./module/type";
import { EqAnchor } from "features/FloatingEq/utils/type";

export type StereoPair = { l: number; r: number };
export const TrackTypes = ["audio", "midi", "stack", "aux", "master"] as const;
export type TrackType = (typeof TrackTypes)[number];

export const TRACK_TYPE_COLORS: Record<TrackType, string> = {
  audio: "#52C27A",
  midi: "#A36BFF",
  aux: "#4FA3FF",
  stack: "#848484",
  master: "#F5B14C",
};

export type TrackEqDataType = { smoothing: number; size: number; anchors: EqAnchor[]; path: any };

export type Track = {
  id: number;
  type: TrackType;
  color: string;
  label: string;
  volume: number;
  gain: number;
  isMute: boolean;
  isSolo: boolean;
  isMon: boolean;
  isRecReady: boolean;
  isHidden: boolean;
  isStereo: boolean;
  pan: number;
  sends: TrackModuleSend[];
  eqData: TrackEqDataType;
  effectModules: TrackModuleFx[];
  midiTransformerModules: TrackModuleMidi[];
  instrumentModule: TrackModuleInstrument | null;
  inputBusId: BusId | null;
  outputBusId: BusId | null;
  automations: Automation[];
  editAutoParam: EditAutoParam;
};

export type TrackInit = Partial<Omit<Track, "id" | "type" | "color" | "editAutoParam">>;
export type EditAutoParam = {
  param: string;
  shown: boolean;
};
