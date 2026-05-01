import type { Track } from "models/track/type";

import { useGlobalContextMerged, useDataContext, useTrackLaneContext } from "contexts/_index";
import { setTrackOrSelectionProperty } from "models/track/utils/set";
import { getTrackAutomatizedValue } from "models/Automation";

import "./style.css";

export function useTrackButtons(track: Track) {
  const allContextMerged = useGlobalContextMerged();
  const { tracks } = useDataContext();
  const { soloTogState, setSoloTogState } = useTrackLaneContext();

  const solo = getTrackAutomatizedValue(track, "isSolo", allContextMerged);
  const mute = getTrackAutomatizedValue(track, "isMute", allContextMerged);
  const isRecReady = getTrackAutomatizedValue(track, "isRecReady", allContextMerged);
  const isMon = getTrackAutomatizedValue(track, "isMon", allContextMerged);

  const soloClassName = `tr-header__button tr-header__button--stack ${solo ? "tr-header__button--solo-on" : "tr-header__button--solo-off"}${soloTogState ? "" : " tr-header__button--solo-disabled"}`;
  const muteClassName = `tr-header__button tr-header__button--stack ${mute ? "tr-header__button--mute-on" : "tr-header__button--mute-off"}`;
  const recClassName = `tr-header__button tr-header__button--stack ${isRecReady ? "tr-header__button--record-on" : "tr-header__button--record-off"}`;
  const monitorClassName = `tr-header__button tr-header__button--stack ${isMon ? "tr-header__button--monitor-on" : "tr-header__button--monitor-off"}`;

  function stopHeaderDrag(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  function handleSoloMouseDown(e: React.MouseEvent) {
    stopHeaderDrag(e);
    const newState = !track.isSolo;
    setTrackOrSelectionProperty(track, "isSolo", !track.isSolo, allContextMerged);
    if (!newState && !tracks.some((t) => t.isSolo)) setSoloTogState(false);
  }

  function handleMuteMouseDown(e: React.MouseEvent) {
    stopHeaderDrag(e);
    setTrackOrSelectionProperty(track, "isMute", !track.isMute, allContextMerged);
  }

  function handleRecMouseDown(e: React.MouseEvent) {
    stopHeaderDrag(e);
    setTrackOrSelectionProperty(track, "isRecReady", !track.isRecReady, allContextMerged);
  }

  function handleMonitorMouseDown(e: React.MouseEvent) {
    stopHeaderDrag(e);
    setTrackOrSelectionProperty(track, "isMon", !track.isMon, allContextMerged);
  }

  return {
    soloClassName,
    muteClassName,
    recClassName,
    monitorClassName,
    handleSoloMouseDown,
    handleMuteMouseDown,
    handleRecMouseDown,
    handleMonitorMouseDown,
  };
}
