import { GlobalContextMerged } from "contexts/Global_Context";
import { Region } from "models/region/type";
import { MidiEvent } from "models/MidiEvent/type";

import { scrollToPlayPositionIfOutOfSight } from "../navigation/scroll";
import { getTrackIndexes, getMixerTrackIndexes, getVisibleTrackIndexes } from "models/track/utils/get";
import { prMouseXToMs, trMouseXToMs } from "utils";

// SELECTION
export function getRegionEdge(region: Region, edge = "start") {
  const regionEdge = edge === "start" ? region.startMs + region.truncStart : region.endMs - region.truncEnd;
  return regionEdge;
}
export function findClosestRegion(context: GlobalContextMerged, inSelTrack = false, dir: "left" | "right" = "right") {
  const { regions, playheadMs, selectedTracksIndexes } = context;
  let trackRegions = inSelTrack ? regions.filter((r: Region) => !inSelTrack || selectedTracksIndexes.includes(r.trackIndex)).sort((a: Region, b: Region) => a.startMs - b.startMs) : regions;
  var nextRegion = null;
  if (dir === "right") {
    nextRegion = trackRegions.find((r: Region) => r.startMs + r.truncStart > playheadMs);
    if (!nextRegion) nextRegion = trackRegions.reduce((min: Region, r: Region) => (r.startMs + r.truncStart < min.startMs + min.truncStart ? r : min), trackRegions[0]);
  } else {
    let prevRegion = null;
    for (let i = trackRegions.length - 1; i >= 0; i--) {
      const r = trackRegions[i];
      if (r.endMs - r.truncEnd < playheadMs) {
        prevRegion = r;
        break;
      }
    }
    nextRegion = prevRegion || trackRegions[trackRegions.length - 1];
  }
  return nextRegion;
}
export function moveToSelectedEdge(context: GlobalContextMerged, edge = "start", sameTrack = false, dir: "left" | "right" = "right") {
  const { regions, setPlayheadMs, setSelectedRegionIds, readFromCycleActive, setPendingPlayheadMs } = context;
  if (!regions.length) return;
  const hopRegion = findClosestRegion(context, sameTrack, dir);
  const hopEdge = getRegionEdge(hopRegion, edge);
  setPlayheadMs(hopEdge);
  if (readFromCycleActive) setPendingPlayheadMs(hopEdge);
  scrollToPlayPositionIfOutOfSight(context, hopEdge, true);
  setSelectedRegionIds([hopRegion.id]);
}

export function selectAllTracks(context: GlobalContextMerged, onlyVisible: boolean = true) {
  const { setSelectedTracksIndexes, lastClickedPanel, tracks } = context;
  const isInMixer = lastClickedPanel === "BottomPanel";
  const visibleTracksIndexes = onlyVisible ? (isInMixer ? getMixerTrackIndexes(context) : getVisibleTrackIndexes(context, false)) : getTrackIndexes(tracks);
  setSelectedTracksIndexes(visibleTracksIndexes);
}

export function selectAllRegions(context: GlobalContextMerged, onlySelectedParent: boolean = false) {
  const { regions, selectedTracksIndexes, setSelectedRegionIds } = context;
  const regionsToSelect = onlySelectedParent ? regions.filter((r: Region) => selectedTracksIndexes.includes(r.trackIndex)) : regions;
  setSelectedRegionIds(regionsToSelect.map((r: Region) => r.id));
}

export function selectAllMidiEvents(context: GlobalContextMerged, onlySelectedParent: boolean = false) {
  const { midiEvents, selectedRegionIds, setSelectedMidiEventsIds } = context;
  const midiToSelect = onlySelectedParent ? midiEvents.filter((ev: MidiEvent) => selectedRegionIds.includes(ev.RegionDataId)) : midiEvents;
  setSelectedMidiEventsIds(midiToSelect.map((ev: MidiEvent) => ev.id));
}
export function deselectAll(context: GlobalContextMerged) {
  const { setSelectedRegionIds, setSelectedTracksIndexes, setSelectedMidiEventsIds } = context;
  setSelectedRegionIds([]);
  setSelectedTracksIndexes([]);
  setSelectedMidiEventsIds([]);
}
export function selectAll(context: GlobalContextMerged, onlySelectedParent: boolean = false) {
  const { lastClickedPanel, lastClickedRef } = context;
  if (lastClickedPanel === "BottomPanel") selectAllMidiEvents(context, onlySelectedParent);
  else {
    if (lastClickedRef.current === "track" || !context.regions.length) selectAllTracks(context, true);
    else selectAllRegions(context, onlySelectedParent);
  }
}
export function placeLoopToSelection(context: GlobalContextMerged) {
  const { selectedRegionIds, regions, setLoopData, setLoopState } = context;
  if (selectedRegionIds.length <= 0) return;
  const selected = regions.filter((r: Region) => selectedRegionIds.includes(r.id));
  if (!selected.length) return;
  const start = Math.min(...selected.map((r: Region) => r.startMs + r.truncStart));
  const end = Math.max(...selected.map((r: Region) => r.endMs - r.truncEnd));
  setLoopData({ start, end });
  setLoopState(true);
}

export function placeTimelineLocator(e: MouseEvent, context: GlobalContextMerged) {
  const { tmTracksRowContainerRef, lastClickedPanel, setTimelineLocator, setprTimelineLocatorMs } = context;
  if (lastClickedPanel === "BottomPanel") {
    if (!e) {
      setprTimelineLocatorMs(null);
    } else setprTimelineLocatorMs(prMouseXToMs(e, context));
  } else {
    const mouseX = trMouseXToMs(e, context);

    if (!e) setTimelineLocator(null);
    else if (tmTracksRowContainerRef && tmTracksRowContainerRef.current) setTimelineLocator(mouseX);
  }
}

export function clearTimelineLocator(context: GlobalContextMerged) {
  const { lastClickedPanel, setTimelineLocator, setprTimelineLocatorMs } = context;
  if (lastClickedPanel === "BottomPanel") setprTimelineLocatorMs(null);
  else setTimelineLocator(null);
}
