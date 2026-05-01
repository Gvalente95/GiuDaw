import * as Tone from "tone";

import type { Track } from "models/track/type";

import { GlobalContext, GlobalContextMerged } from "contexts/Global_Context";
import { saveProject } from "services/project/save";
import { deselectAll } from "utils/selection/Selection";
import { goToNextAction, goToPreviousAction } from "services/RedoManager";
import { deleteSelectedRegions } from "models/region/utils/delete";
import { deleteSelectedTracks } from "models/track/utils/delete";
import { deleteSelectedMidiEvents } from "models/MidiEvent/utils/delete";
import { QuantizeSelectedMidiEvents } from "models/MidiEvent/utils/quantize";
import { splitSelectedRegionsAtLocator, splitSelectedRegionsAtPlayhead } from "models/region/utils/split";
import { setSelectedTracksAutomationDisplay, setSelectedTracksAutomationState } from "models/track/utils/automation";
import { cloneTrack } from "models/track/utils/copy";
import { joinSelectedRegions } from "models/region/utils/join";

import { toggleRecording, togglePlayback } from "services/playback/togglePlayback";
import {
  moveToSelectedEdge,
  onArrow,
  togglePanelVisibility,
  DuplicateItem,
  pasteCopyData,
  saveSelectedAsCopyData,
  placeLoopToSelection,
  togglePanelRotation,
  moveToBar,
  scrollToPlayPosition,
  selectAll,
  handleCut,
} from "utils/index";
import { hideSelectedTracks } from "models/track/utils/visibility";
import { setTracksProperty } from "models/track/utils/set";
import { KeyBinding } from "./type";

export const DEFAULT_KEY_BINDINGS: KeyBinding[] = [
  // TOGGLE
  { key: " ", fct: "onSpace_Key", hidden: true, type: "Toggle" },
  { key: "D", fct: "toggleDebugger_Key", shift: true, isConfig: true, type: "Toggle" },
  { key: "Tab", fct: "onTab_Key", isConfig: true, ignSecial: true, type: "Toggle" },
  { key: "Escape", fct: "onEscape_Key", ignSecial: true, type: "Global" },

  { key: "z", fct: "onPreviousAction", meta: true, type: "Global" },
  { key: "z", fct: "onNextAction", meta: true, shift: true, type: "Global" },

  { key: "x", fct: "toggleMixer_Key", isConfig: true, type: "Layout" },
  { key: "t", fct: "toggleTrackEditor_Key", isConfig: true, type: "Layout" },
  { key: "w", fct: "toggleRoutingPanel_Key", isConfig: true, type: "Layout" },
  { key: "p", fct: "togglePlayRoll_Key", isConfig: true, type: "Layout" },
  { key: "k", fct: "toggleMediaManager_Key", isConfig: true, type: "Layout" },

  { key: "k", fct: "toggleKeyboard_Key", meta: true, shift: true, isConfig: true, type: "Toggle" },

  { key: "v", fct: "toggleAutomations_Key", isConfig: true, type: "Toggle" },
  { key: "h", fct: "toggleHideSelectedTracks_Key", type: "Global" },
  { key: "H", fct: "toggleShowHiddenTracks_Key", shift: true, type: "Global" },
  { key: "h", fct: "toggleTracksAutomationsShown_Key", meta: true, type: "Global" },

  { key: "ArrowUp", fct: "toggleNorthPanel_Key", hidden: true, alt: true, type: "Navigation" },
  { key: "ArrowDown", fct: "toggleBottomPanel_Key", hidden: true, alt: true, type: "Navigation" },
  { key: "ArrowLeft", fct: "toggleWestPanel_Key", hidden: true, alt: true, type: "Navigation" },
  { key: "ArrowRight", fct: "toggleEastPanel_Key", hidden: true, alt: true, type: "Navigation" },

  { key: "r", fct: "toggleRecording_Key", meta: false, type: "Toggle" },
  { key: "n", fct: "toggleMetronome_Key", type: "Toggle" },
  { key: "c", fct: "toggleLoop_Key", isConfig: true, type: "Toggle" },
  // SELECTION
  { key: "a", fct: "selectAll_Key", ignSecial: true, type: "Selection" },
  { key: "u", fct: "placeLoopToSelection_Key", label: "Loop at selected regions", isConfig: true, type: "Selection" },
  // EDIT
  { key: "d", fct: "dupplicateItem_Key", isConfig: true, meta: true, type: "Edit" },
  { key: "i", fct: "monitorSelectedTracks", type: "Edit" },
  { key: "m", fct: "muteSelectedTracks_Key", type: "Edit" },
  { key: "s", fct: "soloSelectedTracks_Key", meta: false, type: "Edit" },
  { key: "l", fct: "splitRegions_Key", isConfig: true, type: "Edit" },
  { key: "q", fct: "quantizeMidiEvents_Key", isConfig: true, type: "Edit" },
  { key: "j", fct: "joinRegions_Key", isConfig: true, type: "Edit" },
  { key: "c", fct: "handleCopy_Key", meta: true, hidden: true, type: "Edit" },
  { key: "v", fct: "handlePaste_Key", meta: true, hidden: true, type: "Edit" },
  { key: "x", fct: "handleCut_Key", meta: true, isConfig: true, hidden: false, type: "Edit" },

  // DELETE
  { key: "Backspace", fct: "removeSelectedTracks_Key", meta: true, type: "Delete" },
  { key: "Backspace", fct: "handleDelete_Key", type: "Delete" },
  { key: "delete", fct: "removeSelectedTracks_Key", meta: true, type: "Delete" },
  { key: "delete", fct: "handleDelete_Key", type: "Delete" },
  // NAVIGATION
  { key: "g", fct: "scrollToPlayPosition_Key", isConfig: true, type: "Navigation" },

  { key: "g", fct: "moveToSelectedStart_Key", isConfig: true, ignSecial: true, type: "Navigation" },
  { key: "e", fct: "moveToSelectedEnd_Key", isConfig: true, ignSecial: true, type: "Navigation" },
  { key: "Enter", fct: "resetPlayPosition_Key", isConfig: true, type: "Navigation" },

  { key: "ArrowUp", fct: "navigateArrow_Key", hidden: true, ignSecial: true, type: "Navigation" },
  { key: "ArrowDown", fct: "navigateArrow_Key", hidden: true, ignSecial: true, type: "Navigation" },
  { key: "ArrowLeft", fct: "navigateArrow_Key", hidden: true, ignSecial: true, type: "Navigation" },
  { key: "ArrowRight", fct: "navigateArrow_Key", hidden: true, ignSecial: true, type: "Navigation" },

  { key: "0", isConfig: true, fct: "moveToBar_Key", type: "Navigation" },
  { key: "1", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "2", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "3", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "4", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "5", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "6", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "7", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "8", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },
  { key: "9", isConfig: false, fct: "moveToMarker_Key", type: "Navigation" },

  // PROJECT
  { key: "s", fct: "saveProject_Key", meta: true, type: "Project" },
];

export const keyActions: Record<string, (event: KeyboardEvent, context: GlobalContextMerged, contextObj: GlobalContext) => void> = {
  // TOGGLE
  onPreviousAction: (event: KeyboardEvent, context: GlobalContextMerged, contextObj: GlobalContext) => {
    goToPreviousAction(context, contextObj);
  },
  onNextAction: (event: KeyboardEvent, context: GlobalContextMerged, contextObj: GlobalContext) => {
    goToNextAction(context, contextObj);
  },
  onEscape_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    context.setContextMenuData(null);
    deselectAll(context);
  },
  onSpace_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { audioPreviewRef, lastClickedPanel } = context;
    Tone.start();
    if (lastClickedPanel === "RightPanel" && audioPreviewRef.current) audioPreviewRef.current.handlePlayPause();
    else togglePlayback(context);
  },

  toggleHideSelectedTracks_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    hideSelectedTracks(context);
  },

  toggleShowHiddenTracks_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { setShowHiddenTracks, showHiddenTracks } = context;
    setShowHiddenTracks(!showHiddenTracks);
  },

  toggleTracksAutomationsShown_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    setSelectedTracksAutomationDisplay(context);
  },

  toggleDebugger_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    event.preventDefault();
    const { showDebugger, setShowDebugger } = context;
    setShowDebugger(!showDebugger);
  },
  toggleMetronome_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { setMetronomeActive } = context;
    setMetronomeActive((prev: Boolean) => !prev);
  },
  toggleMixer_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { BottomPanelRef, setLastClickedPanel, setBottomPanelCurrent, BottomPanelCurrent, BottomPanelSize } = context;
    togglePanelVisibility(BottomPanelRef, BottomPanelCurrent !== "mixer" || null, null, BottomPanelSize);
    setBottomPanelCurrent("mixer");
    setLastClickedPanel("BottomPanel");
  },
  toggleTrackEditor_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { leftPanelRef, setLastClickedPanel, setLeftPanelCurrent, leftPanelCurrent } = context;
    togglePanelVisibility(leftPanelRef, leftPanelCurrent !== "track-editor" || null, null, 40);
    setLeftPanelCurrent("track-editor");
    setLastClickedPanel("LeftPanel");
  },
  toggleRoutingPanel_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { leftPanelRef, setLastClickedPanel, setLeftPanelCurrent, leftPanelCurrent } = context;
    togglePanelVisibility(leftPanelRef, leftPanelCurrent !== "routing" || null, null, 40);
    setLeftPanelCurrent("routing");
    setLastClickedPanel("LeftPanel");
  },
  togglePlayRoll_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { BottomPanelRef, setBottomPanelCurrent, BottomPanelCurrent, setLastClickedPanel, BottomPanelSize } = context;
    togglePanelVisibility(BottomPanelRef, BottomPanelCurrent !== "midi-editor" || null, null, BottomPanelSize);
    setBottomPanelCurrent("midi-editor");
    setLastClickedPanel("BottomPanel");
  },
  toggleMediaManager_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { RightPanelRef, setLastClickedPanel } = context;
    togglePanelVisibility(RightPanelRef, null);
    setLastClickedPanel("RightPanel");
  },
  toggleKeyboard_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { prKeyboardActive, prKeyboardCollapsed } = context;
    if (prKeyboardCollapsed && prKeyboardActive) context.setPrKeyboardCollapsed(false);
    else {
      context.setPrKeyboardActive(!prKeyboardActive);
      context.setPrKeyboardCollapsed(prKeyboardActive);
    }
  },
  toggleRecording_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    toggleRecording(context);
  },
  toggleAutomations_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    setSelectedTracksAutomationState(context);
  },
  toggleLoop_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { loopState, setLoopState } = context;
    setLoopState(!loopState);
  },
  // SELECTION
  selectAll_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    if (event.shiftKey) deselectAll(context);
    else selectAll(context);
  },
  placeLoopToSelection_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    placeLoopToSelection(context);
  },
  moveToSelectedStart_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    moveToSelectedEdge(context, "start");
  },
  moveToSelectedEnd_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    moveToSelectedEdge(context, "end");
  },
  onTab_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    if (event.altKey) togglePanelRotation(context);
    else moveToSelectedEdge(context, "start", false, event.shiftKey ? "left" : "right");
  },

  resetPlayPosition_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { setPlayheadMs, setPendingPlayheadMs, trTimelinePanelRef } = context;
    setPendingPlayheadMs(0);
    setPlayheadMs(0);
    if (trTimelinePanelRef && trTimelinePanelRef.current) trTimelinePanelRef.current.scrollLeft = 0;
  },
  // EDIT
  dupplicateItem_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    event.preventDefault();
    DuplicateItem(context);
  },
  splitRegions_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    if (context.timelineLocatorPosMs !== null) splitSelectedRegionsAtLocator(context, context.timelineLocatorPosMs);
    else splitSelectedRegionsAtPlayhead(context);
  },
  joinRegions_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    joinSelectedRegions(context);
  },
  quantizeMidiEvents_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    QuantizeSelectedMidiEvents(context);
  },

  // COPY PASTE
  handlePaste_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    event.preventDefault();
    pasteCopyData(context);
  },
  handleCut_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    event.preventDefault();
    handleCut(context);
  },
  handleCopy_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    event.preventDefault();
    saveSelectedAsCopyData(context);
  },
  // DELETE
  handleDelete_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    context.setContextMenuData(null);
    if (context.lastClickedPanel === "BottomPanel") deleteSelectedMidiEvents(context);
    else deleteSelectedRegions(context);
  },
  removeSelectedTracks_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    deleteSelectedTracks(context);
  },
  monitorSelectedTracks: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { setTracks, selectedTracksIndexes } = context;
    setTracks((prev: Track[]) =>
      prev.map((track, idx) => {
        if (selectedTracksIndexes.includes(idx) && track.type === "audio") {
          const t = cloneTrack(track, false);
          if (!t) return track;
          t.isMon = !t.isMon;
          return t;
        }
        return track;
      }),
    );
  },
  muteSelectedTracks_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { muteTogState, setMuteTogState } = context;
    const nextMute = !muteTogState;
    setMuteTogState(nextMute);
    setTracksProperty("isMute", nextMute, false, context);
  },
  soloSelectedTracks_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    const { soloTogState, setSoloTogState } = context;
    if (event.shiftKey) {
      setSoloTogState(!soloTogState);
      return;
    }
    setTracksProperty("isSolo", undefined, false, context);
  },
  // NAVIGATION
  scrollToPlayPosition_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    scrollToPlayPosition(context);
  },
  navigateArrow_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    onArrow(event, context);
  },

  toggleBottomPanel_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    togglePanelVisibility(context.BottomPanelRef);
  },
  toggleEastPanel_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    togglePanelVisibility(context.RightPanelRef);
  },
  toggleWestPanel_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    togglePanelVisibility(context.leftPanelRef);
  },
  toggleNorthPanel_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    togglePanelVisibility(context.transportBarPanelRef);
  },

  moveToBar_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    var num: number = Number(event.key);
    moveToBar(context, num);
  },

  moveToMarker_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    let markers = context.markers;
    let key = event.key.toLowerCase();
    for (const m of markers) {
      if (m.key.toLowerCase() === key) {
        context.setPlayheadMs(m.position);
        context.setPendingPlayheadMs(m.position);
        break;
      }
    }
  },
  // PROJECT
  saveProject_Key: (event: KeyboardEvent, context: GlobalContextMerged) => {
    event.preventDefault();
    saveProject(context);
  },
};
