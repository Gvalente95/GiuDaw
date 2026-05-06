import { useEffect } from "react";
import { useGlobalContextMerged, useDataContext, useSettingsContext, useMediaContext, useTrackLaneContext } from "contexts/_index";
import { placeRegion } from "models/region/utils/place";

import { addTrack } from "models/track/factory";
import { getHoverTrackIndex, trMouseXToMs } from "utils";
import { getVisibleTrackIndexes } from "models/track/utils/get";

export function useDraggedRegionHooks() {
  const allContextMerged = useGlobalContextMerged();
  const { setDraggedRegion, draggedRegion, draggedRegionMouse } = useMediaContext();
  const { timelineMaxScrollMs, setTimelineMaxScrollMs, setTimelineLocator, rowHeights, defaultRowHeight, pixelsPerMs, tmTracksRowContainerRef } = useTrackLaneContext();
  const { setSelectedRegionIds, setSelectedTracksIndexes, setRegions, tracks } = useDataContext();
  const { snapValue, setLastClickedPanel } = useSettingsContext();

  const e = new MouseEvent("mousemove", {
    clientX: draggedRegionMouse.x,
    clientY: draggedRegionMouse.y,
  });
  const w_ms = draggedRegion.endMs - draggedRegion.startMs;
  const rect = tmTracksRowContainerRef!.current!.getBoundingClientRect();
  const scrollLeft = tmTracksRowContainerRef!.current!.scrollLeft;
  let mouseMs = (draggedRegionMouse.x - rect.left + scrollLeft) / pixelsPerMs;
  if (snapValue > 0) mouseMs = Math.round(mouseMs / snapValue) * snapValue;
  let snappedMs = Math.max(0, mouseMs);

  let left = rect.left - scrollLeft + snappedMs * pixelsPerMs;

  function getTrackIndexAndTop() {
    let top = rect.top;
    const visibleTracksIndexes = getVisibleTrackIndexes(allContextMerged, false);
    const lastIdx = visibleTracksIndexes[visibleTracksIndexes.length - 1];

    var idx = getHoverTrackIndex(e.clientY, allContextMerged, visibleTracksIndexes);
    var isOnNewTrack = idx === -1;
    if (isOnNewTrack) idx = lastIdx;
    else {
      while (tracks[idx].type !== draggedRegion.type && idx > 0) idx--;
      if (idx === 0 && tracks.length > 1 && tracks[0].type !== draggedRegion.type && tracks[1].type === draggedRegion.type) idx = 1;
    }
    for (let i = 0; i < idx; i++) top += rowHeights[i] || defaultRowHeight;
    if (isOnNewTrack) {
      top += rowHeights[lastIdx];
    }
    return { idx, top, isOnNewTrack };
  }
  var { idx, top, isOnNewTrack } = getTrackIndexAndTop();

  const h = rowHeights[idx] || defaultRowHeight;

  useEffect(() => {
    function useHandleDrop(e: MouseEvent) {
      setLastClickedPanel("Main");
      if (isOnNewTrack) {
        addTrack(allContextMerged, "audio");
        idx++;
      }
      setSelectedTracksIndexes([idx]);
      setSelectedRegionIds([draggedRegion.id]);
      draggedRegion.trackIndex = idx;
      let dropMs = trMouseXToMs(e, allContextMerged);
      if (snapValue && snapValue > 0) dropMs = Math.round(dropMs / snapValue) * snapValue;
      draggedRegion.startMs = dropMs;
      draggedRegion.endMs = draggedRegion.startMs + w_ms;
      if (draggedRegion.endMs > timelineMaxScrollMs) setTimelineMaxScrollMs(draggedRegion.endMs);
      setRegions((prev) => placeRegion(draggedRegion, prev));
      setDraggedRegion(null);
      setTimelineLocator(null);
    }
    window.addEventListener("mouseup", useHandleDrop);
    return () => {
      window.removeEventListener("mouseup", useHandleDrop);
    }; // eslint-disable-next-line
  }, [isOnNewTrack, draggedRegion, draggedRegionMouse, idx, w_ms, pixelsPerMs, tmTracksRowContainerRef, snapValue]);

  return { left: left, top: top, height: h };
}
