import React, { createContext, useContext, useState, ReactNode, useRef } from "react";

import type { GlobalContextMerged } from "contexts/Global_Context";
import type { KeyBinding } from "services/input/type";
import type { Automation } from "models/Automation";
import type { PasteData } from "utils";
import type { MarkerType } from "features/Track-lane/components/timeline/TimelineBar/Marker/Marker";

import { setIfDefined } from "utils/edit/set";
import { usePanelRef } from "react-resizable-panels";
import { DEFAULT_KEY_BINDINGS } from "services/input/default";
import { ContextMenuData, AlerterProps } from "shared/ui";
import { createAutomation } from "models/Automation";

export type PanelNameType = "BottomPanel" | "LeftPanel" | "RightPanel" | "TopPanel" | "Main";
export const PanelNames: PanelNameType[] = ["BottomPanel", "LeftPanel", "RightPanel", "TopPanel", "Main"];

export type BottomPanelCurrentType = "mixer" | "midi-editor" | "region-editor";
export const BOTTOM_PANEL_MENUS: BottomPanelCurrentType[] = ["mixer", "midi-editor", "region-editor"];

export type LeftPanelCurrentType = "routing" | "track-editor";
export const LEFT_PANEL_MENUS: LeftPanelCurrentType[] = ["routing", "track-editor"];

export type RightPanelCurrentType = "media-manager";
export const RIGHT_PANEL_MENUS: RightPanelCurrentType[] = ["media-manager"];

export interface SettingsContext_Type {
  settingsContext_Reset: () => void;
  settingsContext_Load: (data: SettingsContext_SavedValues_Type) => void;
  settingsContext_GetSavedValues: () => SettingsContext_SavedValues_Type;
  // T-FUNC

  tracksOpenEqIds: number[];
  setTracksOpenEqIds: React.Dispatch<React.SetStateAction<number[]>>;
  projectId: number;
  setProjectId: React.Dispatch<React.SetStateAction<number>>;
  projectName: string;
  setProjectName: React.Dispatch<React.SetStateAction<string>>;
  schemeTheme: string;
  setSchemeTheme: React.Dispatch<React.SetStateAction<string>>;
  loadedProjects: GlobalContextMerged[];
  setLoadedProjects: React.Dispatch<React.SetStateAction<GlobalContextMerged[]>>;
  lastClickedPanel: PanelNameType | null;
  setLastClickedPanel: React.Dispatch<React.SetStateAction<PanelNameType | null>>;
  BottomPanelCurrent: BottomPanelCurrentType | null;
  setBottomPanelCurrent: React.Dispatch<React.SetStateAction<BottomPanelCurrentType | null>>;
  leftPanelCurrent: LeftPanelCurrentType | null;
  setLeftPanelCurrent: React.Dispatch<React.SetStateAction<LeftPanelCurrentType | null>>;
  rightPanelCurrent: RightPanelCurrentType | null;
  setRightPanelCurrent: React.Dispatch<React.SetStateAction<RightPanelCurrentType | null>>;
  KeyBinding: KeyBinding[];
  setKeyBinding: React.Dispatch<React.SetStateAction<KeyBinding[]>>;
  contextMenuData: ContextMenuData | null;
  setContextMenuData: React.Dispatch<React.SetStateAction<ContextMenuData | null>>;
  showDebugger: boolean;
  setShowDebugger: React.Dispatch<React.SetStateAction<boolean>>;
  bpm: number;
  setBpm: React.Dispatch<React.SetStateAction<number>>;
  snapValue: number;
  setSnapValue: React.Dispatch<React.SetStateAction<number>>;
  snapStrength: number;
  setSnapStrength: React.Dispatch<React.SetStateAction<number>>;
  snapBeatFactor: number;
  setSnapBeatFactor: React.Dispatch<React.SetStateAction<number>>;
  signature: [number, number];
  setSignature: React.Dispatch<React.SetStateAction<[number, number]>>;
  scale: string;
  setScale: React.Dispatch<React.SetStateAction<string>>;
  pasteData: PasteData;
  setPasteData: React.Dispatch<React.SetStateAction<PasteData>>;
  BottomPanelSize: number;
  setBottomPanelSize: React.Dispatch<React.SetStateAction<number>>;
  alertList: AlerterProps[];
  setAlert: React.Dispatch<React.SetStateAction<AlerterProps[]>>;
  moveToBar: number | null;
  setMoveToBar: React.Dispatch<React.SetStateAction<number | null>>;
  markers: MarkerType[];
  setMarkers: React.Dispatch<React.SetStateAction<MarkerType[]>>;
  globalAutomations: Automation[];
  setGlobalAutomations: React.Dispatch<React.SetStateAction<Automation[]>>;
  // T-STATE

  minBpm: number;
  maxBpm: number;
  // T-CONST

  ref: React.RefObject<HTMLDivElement | null>;
  BottomPanelRef: ReturnType<typeof usePanelRef>;
  RightPanelRef: ReturnType<typeof usePanelRef>;
  leftPanelRef: ReturnType<typeof usePanelRef>;
  transportBarPanelRef: ReturnType<typeof usePanelRef>;
  // T-REF
}

export interface SettingsContext_SavedValues_Type {
  projectId: number;
  projectName: string;
  KeyBinding: KeyBinding[];
  bpm: number;
  snapBeatFactor: number;
  snapValue: number;
  snapStrength: number;
  signature: [number, number];
  scale: string;
  schemeTheme: string;
  BottomPanelSize: number;
  markers: MarkerType[];
  globalAutomations: Automation[];
  // FT-STATE
  // FT-REF
}

const settingsContext_FactoryValues = {
  projectId: -1,
  projectName: "new_project",
  loadedProjects: [] as GlobalContextMerged[],
  BottomPanelCurrent: "mixer" as BottomPanelCurrentType,
  leftPanelCurrent: "track-editor" as LeftPanelCurrentType,
  rightPanelCurrent: "media-manager" as RightPanelCurrentType,

  KeyBinding: DEFAULT_KEY_BINDINGS,
  contextMenuData: null,
  showDebugger: false,
  bpm: 120,
  snapBeatFactor: 1,
  snapValue: 60000 / 20,
  snapStrength: 0.3,
  signature: [4, 4] as [number, number],
  scale: "DoM",
  pasteData: { type: "none", data: [] },
  schemeTheme: "dark",
  BottomPanelSize: 60,
  alertList: [],
  lastClickedPanel: "TrackLane",
  moveToBar: null,
  markers: [],
  globalAutomations: [createAutomation("bpm", 120, 20, 400), createAutomation("volume", 0, -48, 6), createAutomation("pan", 0, -1, 1)],
  // F-STATE
  // F-REF
};

const SETTINGSCONTEXT_OBJECT = createContext<SettingsContext_Type | undefined>(undefined);

export function useSettingsContext(): SettingsContext_Type {
  const ctx = useContext(SETTINGSCONTEXT_OBJECT);
  if (!ctx) throw new Error("useSettingsContext must be used within SETTINGS_PROVIDER");
  return ctx;
}

export function SETTINGS_PROVIDER({ children }: { children: ReactNode }) {
  function settingsContext_Load(ctx: SettingsContext_SavedValues_Type) {
    setIfDefined(ctx.projectName, setProjectName);
    setIfDefined(ctx.KeyBinding, setKeyBinding);
    setIfDefined(ctx.bpm, setBpm);
    setIfDefined(ctx.snapBeatFactor, setSnapBeatFactor);
    setIfDefined(ctx.snapValue, setSnapValue);
    setIfDefined(ctx.snapStrength, setSnapStrength);
    setIfDefined(ctx.signature, setSignature);
    setIfDefined(ctx.scale, setScale);
    setIfDefined(ctx.schemeTheme, setSchemeTheme);
    setIfDefined(ctx.BottomPanelSize, setBottomPanelSize);
    setIfDefined(ctx.markers, setMarkers);
    setIfDefined(ctx.globalAutomations, setGlobalAutomations);
    // RELOAD
  }
  function settingsContext_Reset() {
    settingsContext_Load(settingsContext_FactoryValues);
  }

  function settingsContext_GetSavedValues(): SettingsContext_SavedValues_Type {
    return {
      projectId,
      projectName,
      KeyBinding,
      bpm,
      snapBeatFactor,
      snapValue,
      snapStrength,
      signature,
      scale,
      schemeTheme,
      BottomPanelSize,
      markers,
      globalAutomations,
      // SAVE
    };
  }

  const minBpm = 10;
  const maxBpm = 990;
  // D-CONST

  const [projectId, setProjectId] = useState<number>(-1);
  const [projectName, setProjectName] = useState<string>(settingsContext_FactoryValues.projectName);
  const [BottomPanelCurrent, setBottomPanelCurrent] = useState<BottomPanelCurrentType | null>(settingsContext_FactoryValues.BottomPanelCurrent);
  const [leftPanelCurrent, setLeftPanelCurrent] = useState<LeftPanelCurrentType | null>(settingsContext_FactoryValues.leftPanelCurrent);
  const [rightPanelCurrent, setRightPanelCurrent] = useState<RightPanelCurrentType | null>(settingsContext_FactoryValues.rightPanelCurrent);

  const [KeyBinding, setKeyBinding] = useState<KeyBinding[]>(settingsContext_FactoryValues.KeyBinding);
  const [contextMenuData, setContextMenuData] = useState<any>(settingsContext_FactoryValues.contextMenuData);
  const [showDebugger, setShowDebugger] = useState<boolean>(settingsContext_FactoryValues.showDebugger);
  const [bpm, setBpm] = useState<number>(settingsContext_FactoryValues.bpm);
  const [snapBeatFactor, setSnapBeatFactor] = useState<number>(settingsContext_FactoryValues.snapBeatFactor);
  const [snapValue, setSnapValue] = useState<number>(settingsContext_FactoryValues.snapValue);
  const [snapStrength, setSnapStrength] = useState<number>(settingsContext_FactoryValues.snapStrength);
  const [signature, setSignature] = useState<[number, number]>(settingsContext_FactoryValues.signature);
  const [scale, setScale] = useState<string>(settingsContext_FactoryValues.scale);
  const [pasteData, setPasteData] = useState<PasteData>(settingsContext_FactoryValues.pasteData as any);
  const [schemeTheme, setSchemeTheme] = useState(settingsContext_FactoryValues.schemeTheme);
  const [BottomPanelSize, setBottomPanelSize] = useState<number>(settingsContext_FactoryValues.BottomPanelSize);
  const [alertList, setAlert] = useState<AlerterProps[]>(settingsContext_FactoryValues.alertList);
  const [moveToBar, setMoveToBar] = useState<number | null>(settingsContext_FactoryValues.moveToBar);
  const [loadedProjects, setLoadedProjects] = useState<GlobalContextMerged[]>(settingsContext_FactoryValues.loadedProjects);
  const [markers, setMarkers] = useState<MarkerType[]>(settingsContext_FactoryValues.markers);
  const [globalAutomations, setGlobalAutomations] = useState<Automation[]>(settingsContext_FactoryValues.globalAutomations);
  const [tracksOpenEqIds, setTracksOpenEqIds] = useState<number[]>([]);

  // D-STATE

  const BottomPanelRef = usePanelRef();
  const RightPanelRef = usePanelRef();
  const leftPanelRef = usePanelRef();
  const transportBarPanelRef = usePanelRef();
  const ref = useRef<HTMLDivElement | null>(null);
  // D-REF

  const [lastClickedPanel, setLastClickedPanel] = useState<PanelNameType | null>("Main");
  const value: SettingsContext_Type = {
    settingsContext_Reset,
    settingsContext_Load,
    settingsContext_GetSavedValues,
    // V-FUNC

    minBpm,
    maxBpm,
    // V-CONST

    projectId,
    setProjectId,
    lastClickedPanel,
    setLastClickedPanel,
    BottomPanelCurrent,
    setBottomPanelCurrent,
    leftPanelCurrent,
    setLeftPanelCurrent,
    rightPanelCurrent,
    setRightPanelCurrent,
    KeyBinding,
    setKeyBinding,
    contextMenuData,
    setContextMenuData,
    showDebugger,
    setShowDebugger,
    bpm,
    setBpm,
    snapValue,
    setSnapValue,
    snapStrength,
    setSnapStrength,
    snapBeatFactor,
    setSnapBeatFactor,
    signature,
    setSignature,
    scale,
    setScale,
    pasteData,
    setPasteData,
    schemeTheme,
    setSchemeTheme,
    BottomPanelSize,
    setBottomPanelSize,
    projectName,
    setProjectName,
    alertList,
    setAlert,
    moveToBar,
    setMoveToBar,
    loadedProjects,
    setLoadedProjects,
    markers,
    setMarkers,
    globalAutomations,
    setGlobalAutomations,
    tracksOpenEqIds, 
	setTracksOpenEqIds,
    // V-STATE

    BottomPanelRef,
    RightPanelRef,
    leftPanelRef,
    transportBarPanelRef,
    ref,
    // V-REF
  };

  return <SETTINGSCONTEXT_OBJECT.Provider value={value}>{children}</SETTINGSCONTEXT_OBJECT.Provider>;
}
