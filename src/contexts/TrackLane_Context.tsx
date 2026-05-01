import React, { createContext, useContext, useState, useRef, ReactNode, Dispatch, SetStateAction } from "react";

import type { EditAutoParam } from "models/track/type";

import { setIfDefined } from "utils/edit/set";

type LoopData = { start: number; end: number };
type LastClickedTarget = "track" | "region" | "midi" | "anchor" | "none";
type RegionRefsMap = Record<number, HTMLDivElement | null>;
export type TrackDragPreview = {
  isActive: boolean;
  trackIndexes: number[];
  mouseY: number;
  mouseX: number;
  offsetY: number;
  offsetX: number;
  dropIndex: number | null;
};

export function getFactoryTrackDragPreview(): TrackDragPreview {
  return { isActive: false, trackIndexes: [], mouseY: 0, mouseX: 0, offsetY: 0, offsetX: 0, dropIndex: null };
}

export interface TrackLane_SavedValues_Type {
  pixelsPerMs: number;
  playheadMs: number;
  isZooming: boolean;
  soloTogState: boolean;
  muteTogState: boolean;
  loopState: boolean;
  loopData: LoopData;
  rowHeights: number[];
  headersPanelSize: { width: number; height: number; scrollLeft: number };
  timelineMaxScrollMs: number;
  showHiddenTracks: boolean;
  enableAutomation: boolean;
  toolbarExpandData: EditAutoParam;
  showAuxTracksInTimeline: boolean;
  // FT-STATE
  // FT-REF
}

const tracklaneContext_FactoryValues = {
  pixelsPerMs: 0.05,
  playheadMs: 0,
  isZooming: false,
  soloTogState: true,
  muteTogState: false,
  loopState: false,
  loopData: { start: -2000, end: 0 },
  rowHeights: [86, 86],
  headersPanelSize: { width: 0, height: 0, scrollLeft: 0 },
  timelineMaxScrollMs: 40000,
  showHiddenTracks: false,
  enableAutomation: true,
  toolbarExpandData: { param: "volume", shown: false },
  showAuxTracksInTimeline: true,
  showRegionHeader: true, // addToCtx.js
  // F-STATE
  // F-REF
};

export interface TrackLaneContext_Type {
  trackLaneContext_Reset: () => void;
  trackLaneContext_Load: (context: TrackLane_SavedValues_Type, reloadPlayPos?: boolean) => void;
  trackLaneContext_GetSavedValues: () => TrackLane_SavedValues_Type;
  // T-FUNC

  minRowHeight: number;
  maxRowHeight: number;
  defaultRowHeight: number;
  maxTimeInTimelineS: number;
  minPxPerMs: number;
  maxPxPerMs: number;
  // T-CONST

  pixelsPerMs: number;
  setPixelsPerMs: Dispatch<SetStateAction<number>>;
  playheadMs: number;
  setPlayheadMs: Dispatch<SetStateAction<number>>;
  isZooming: boolean;
  setIsZooming: Dispatch<SetStateAction<boolean>>;
  soloTogState: boolean;
  setSoloTogState: Dispatch<SetStateAction<boolean>>;
  muteTogState: boolean;
  setMuteTogState: Dispatch<SetStateAction<boolean>>;
  loopState: boolean;
  setLoopState: Dispatch<SetStateAction<boolean>>;
  loopData: LoopData;
  setLoopData: Dispatch<SetStateAction<LoopData>>;
  rowHeights: number[];
  setRowHeights: Dispatch<SetStateAction<number[]>>;
  headersPanelSize: { width: number; height: number; scrollLeft: number };
  setheadersPanelSize: Dispatch<SetStateAction<{ width: number; height: number; scrollLeft: number }>>;
  hoverTrackIdx: number | null;
  setHoverTrackIdx: Dispatch<SetStateAction<number | null>>;
  timelineLocatorPosMs: number | null;
  setTimelineLocator: Dispatch<SetStateAction<number | null>>;
  selBoxStart: MouseEvent | null;
  setSelBoxStart: Dispatch<SetStateAction<MouseEvent | null>>;
  timelineMaxScrollMs: number;
  setTimelineMaxScrollMs: Dispatch<SetStateAction<number>>;
  showHiddenTracks: boolean;
  setShowHiddenTracks: Dispatch<SetStateAction<boolean>>;
  trackDragPreview: TrackDragPreview;
  setTrackDragPreview: Dispatch<SetStateAction<TrackDragPreview>>;
  enableAutomation: boolean;
  setEnableAutomation: Dispatch<SetStateAction<boolean>>;
  toolbarExpandData: EditAutoParam;
  setToolbarExpandData: Dispatch<SetStateAction<EditAutoParam>>;
  showAuxTracksInTimeline: boolean;
  setShowAuxTracksInTimeline: Dispatch<SetStateAction<boolean>>;
  visibleTrackIndexes: number[];
  setVisibleTrackIndexes: Dispatch<SetStateAction<number[]>>;
  showRegionHeader: boolean;
  setShowRegionHeader: Dispatch<React.SetStateAction<boolean>>; // addToCtx.js
  // T-STATE

  TrHeadersRef: React.RefObject<HTMLDivElement | null>;
  headersContainerRef: React.RefObject<HTMLDivElement | null>;
  trTimelinePanelRef: React.RefObject<HTMLDivElement | null>;
  tmTracksRowContainerRef: React.RefObject<HTMLDivElement | null>;
  TrHeadersContainerRef: React.RefObject<HTMLDivElement | null>;
  lastClickedRef: React.RefObject<LastClickedTarget>;
  regionRefs: React.RefObject<RegionRefsMap>;
  tracklanePanelRef: React.RefObject<HTMLDivElement | null>;
  centerFocusMs: React.RefObject<number | null>;
  // T-REF
}

export const TRACKLANE_CONTEXT_OBJECT = createContext<TrackLaneContext_Type | undefined>(undefined);

export function useTrackLaneContext(): TrackLaneContext_Type {
  const ctx = useContext(TRACKLANE_CONTEXT_OBJECT);
  if (!ctx) throw new Error("useTrackLaneContext must be used within a TRACKLANE_PROVIDER");
  return ctx;
}

interface TRACKLANE_PROVIDERProps {
  children: ReactNode;
}

export function TRACKLANE_PROVIDER({ children }: TRACKLANE_PROVIDERProps) {
  function trackLaneContext_Load(context: TrackLane_SavedValues_Type, reloadPlayPos: boolean = true) {
    setIfDefined(context.pixelsPerMs, setPixelsPerMs);
    if (reloadPlayPos) setIfDefined(context.playheadMs, setPlayheadMs);
    setIfDefined(context.isZooming, setIsZooming);
    setIfDefined(context.soloTogState, setSoloTogState);
    setIfDefined(context.muteTogState, setMuteTogState);
    setIfDefined(context.loopState, setLoopState);
    setIfDefined(context.loopData, setLoopData);
    setIfDefined(context.rowHeights, setRowHeights);
    setIfDefined(context.headersPanelSize, setheadersPanelSize);
    setIfDefined(context.showHiddenTracks, setShowHiddenTracks);
    setIfDefined(context.enableAutomation, setEnableAutomation);
    setIfDefined(context.toolbarExpandData, setToolbarExpandData);
    setIfDefined(context.showAuxTracksInTimeline, setShowAuxTracksInTimeline);
    // RELOAD
  }
  function trackLaneContext_Reset() {
    trackLaneContext_Load(tracklaneContext_FactoryValues);
  }

  function trackLaneContext_GetSavedValues(): TrackLane_SavedValues_Type {
    return {
      pixelsPerMs,
      playheadMs,
      isZooming,
      soloTogState,
      muteTogState,
      loopState,
      loopData,
      rowHeights,
      headersPanelSize,
      timelineMaxScrollMs,
      showHiddenTracks,
      toolbarExpandData,
      enableAutomation,
      showAuxTracksInTimeline,
      // SAVE
    };
  }
  // D-FUNC

  const minRowHeight = 32;
  const maxRowHeight = 256;
  const defaultRowHeight = 86;
  const maxTimeInTimelineS = 70;
  const minPxPerMs = 0.005;
  const maxPxPerMs = 5;
  // D-CONST

  const [pixelsPerMs, setPixelsPerMs] = useState<number>(tracklaneContext_FactoryValues.pixelsPerMs);
  const [playheadMs, setPlayheadMs] = useState<number>(tracklaneContext_FactoryValues.playheadMs);
  const [isZooming, setIsZooming] = useState<boolean>(tracklaneContext_FactoryValues.isZooming);
  const [soloTogState, setSoloTogState] = useState<boolean>(tracklaneContext_FactoryValues.soloTogState);
  const [muteTogState, setMuteTogState] = useState<boolean>(tracklaneContext_FactoryValues.muteTogState);
  const [loopState, setLoopState] = useState<boolean>(tracklaneContext_FactoryValues.loopState);
  const [selBoxStart, setSelBoxStart] = useState<MouseEvent | null>(null);
  const [loopData, setLoopData] = useState<LoopData>(tracklaneContext_FactoryValues.loopData);
  const [rowHeights, setRowHeights] = useState<number[]>(tracklaneContext_FactoryValues.rowHeights);
  const [headersPanelSize, setheadersPanelSize] = useState<{ width: number; height: number; scrollLeft: number }>(tracklaneContext_FactoryValues.headersPanelSize);
  const [hoverTrackIdx, setHoverTrackIdx] = useState<number | null>(null);
  const [timelineLocatorPosMs, setTimelineLocator] = useState<number | null>(null);
  const [timelineMaxScrollMs, setTimelineMaxScrollMs] = useState<number>(tracklaneContext_FactoryValues.timelineMaxScrollMs);
  const [showHiddenTracks, setShowHiddenTracks] = useState<boolean>(tracklaneContext_FactoryValues.showHiddenTracks);
  const [enableAutomation, setEnableAutomation] = useState<boolean>(tracklaneContext_FactoryValues.enableAutomation);
  const [trackDragPreview, setTrackDragPreview] = useState<TrackDragPreview>(getFactoryTrackDragPreview());
  const [toolbarExpandData, setToolbarExpandData] = useState<EditAutoParam>(tracklaneContext_FactoryValues.toolbarExpandData);
  const [showAuxTracksInTimeline, setShowAuxTracksInTimeline] = useState<boolean>(tracklaneContext_FactoryValues.showAuxTracksInTimeline);
  const [visibleTrackIndexes, setVisibleTrackIndexes] = useState<number[]>([]);
  const [showRegionHeader, setShowRegionHeader] = useState<boolean>(true); // addToCtx.js
  // D-STATE

  const TrHeadersContainerRef = useRef<HTMLDivElement | null>(null);
  const TrHeadersRef = useRef<HTMLDivElement | null>(null);
  const headersContainerRef = useRef<HTMLDivElement | null>(null);
  const trTimelinePanelRef = useRef<HTMLDivElement | null>(null);
  const tmTracksRowContainerRef = useRef<HTMLDivElement | null>(null);
  const lastClickedRef = useRef<LastClickedTarget>("none");
  const regionRefs = useRef<RegionRefsMap>({});
  const centerFocusMs = useRef<number | null>(null);
  const tracklanePanelRef = useRef<HTMLDivElement | null>(null);
  // D-REF

  const value: TrackLaneContext_Type = {
    trackLaneContext_Reset,
    trackLaneContext_Load,
    trackLaneContext_GetSavedValues,
    // V-FUNC

    minRowHeight,
    maxRowHeight,
    defaultRowHeight,
    maxTimeInTimelineS,
    minPxPerMs,
    maxPxPerMs,
    toolbarExpandData,
    setToolbarExpandData,
    // V-CONST

    pixelsPerMs,
    setPixelsPerMs,
    playheadMs,
    setPlayheadMs,
    soloTogState,
    setSoloTogState,
    muteTogState,
    setMuteTogState,
    loopState,
    setLoopState,
    loopData,
    setLoopData,
    rowHeights,
    setRowHeights,
    headersPanelSize,
    setheadersPanelSize,
    hoverTrackIdx,
    setHoverTrackIdx,
    timelineLocatorPosMs,
    setTimelineLocator,
    isZooming,
    setIsZooming,
    selBoxStart,
    setSelBoxStart,
    timelineMaxScrollMs,
    setTimelineMaxScrollMs,
    centerFocusMs,
    showHiddenTracks,
    setShowHiddenTracks,
    trackDragPreview,
    setTrackDragPreview,
    enableAutomation,
    setEnableAutomation,
    visibleTrackIndexes,
    setVisibleTrackIndexes,
    showAuxTracksInTimeline,
    setShowAuxTracksInTimeline,
    showRegionHeader,
    setShowRegionHeader, // addToCtx.js
    // V-STATE

    TrHeadersRef,
    headersContainerRef,
    trTimelinePanelRef,
    tmTracksRowContainerRef,
    lastClickedRef,
    regionRefs,
    TrHeadersContainerRef,
    tracklanePanelRef,
    // V-REF
  };

  return <TRACKLANE_CONTEXT_OBJECT.Provider value={value}>{children}</TRACKLANE_CONTEXT_OBJECT.Provider>;
}
