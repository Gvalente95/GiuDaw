import { useRef, useEffect, useLayoutEffect } from "react";
import { useGlobalContextMerged, useSettingsContext, useTrackLaneContext, useDataContext } from "contexts/_index";
import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { tryStretchRegion } from "models/region/utils/resize";
import { scrollToPlayPosition, clamp, updateSnapValue } from "utils";

export function useBpmUpdater() {
  const allContextMerged = useGlobalContextMerged();
  const trackPanelContext = useTrackLaneContext();
  const settingsContext = useSettingsContext();
  const { regions } = useDataContext();
  const { playheadMs, setPlayheadMs } = allContextMerged;
  const { setPrSnapValue, prSnapBeatFactor } = usePianoRollContext();
  const { loopData, setLoopData } = trackPanelContext;
  const { setSnapValue, bpm, snapBeatFactor } = settingsContext;
  const prevBpmRef = useRef(bpm);

  useEffect(() => {
    const prevBpm = prevBpmRef.current;
    if (prevBpm !== bpm) {
      const prevMsPerBeat = 60000 / prevBpm;
      const newMsPerBeat = 60000 / bpm;
      const newPlay = (playheadMs * prevBpm) / bpm;
      setPlayheadMs(newPlay);

      const minSizeMs = 500;
      for (const regionData of regions) {
        const beatStart = regionData.startMs / prevMsPerBeat;
        const beatEnd = regionData.endMs / prevMsPerBeat;
        let newStartMs = beatStart * newMsPerBeat;
        let newEndMs = beatEnd * newMsPerBeat;
        if (newEndMs - newStartMs < minSizeMs) {
          newEndMs = newStartMs + minSizeMs;
        }
        if (!regionData.deformWithBpm) {
          const w = regionData.endMs - regionData.startMs;
          newEndMs = newStartMs + w;
        }
        tryStretchRegion(regionData, newStartMs, newEndMs, allContextMerged);
      }

      if (loopData) {
        const prevStartBeats = loopData.start / prevMsPerBeat;
        const prevEndBeats = loopData.end / prevMsPerBeat;
        const newStart = prevStartBeats * newMsPerBeat;
        const newEnd = prevEndBeats * newMsPerBeat;
        setLoopData({ start: newStart, end: newEnd });
      }
    }
    updateSnapValue(setSnapValue, bpm, snapBeatFactor);
    updateSnapValue(setPrSnapValue, bpm, prSnapBeatFactor);

    prevBpmRef.current = bpm;
    scrollToPlayPosition(allContextMerged);
    // eslint-disable-next-line
  }, [bpm]);
}

export function useWheelZoom() {
  const context = useGlobalContextMerged();
  const { timelineMaxScrollMs, bpm, tracklanePanelRef, minPxPerMs, maxPxPerMs, minRowHeight, maxRowHeight, setRowHeights, setPixelsPerMs, pixelsPerMs, trTimelinePanelRef, setContextMenuData } =
    context;
  const intendedCenterMs = useRef<number | null>(null);
  const pxPerMsRef = useRef<number>(pixelsPerMs);

  useEffect(() => {
    const timelineEl = trTimelinePanelRef.current;
    if (!timelineEl) return;

    const onWheel = (event: WheelEvent) => {
      setContextMenuData(null);
      let dx = event.deltaX;
      let dy = event.deltaY;

      if (event.altKey || event.ctrlKey) {
        event.preventDefault();
        event.stopPropagation();
      }

      if (event.altKey || event.ctrlKey) {
        if (event.ctrlKey) dx = dy * -10;
        else if (Math.abs(dy) > Math.abs(dx)) {
          const deltaY = dy * 0.05;
          if (deltaY !== 0) setRowHeights((prev) => prev.map((height) => Math.min(maxRowHeight, Math.max(minRowHeight, height + deltaY))));
          return;
        }

        const rect = timelineEl.getBoundingClientRect();
        const centerXInTimeline = timelineEl.scrollLeft + rect.width / 2;
        intendedCenterMs.current = centerXInTimeline / pixelsPerMs;

        const scale = 1 + dx * 0.001;
        const trackPanelEl = tracklanePanelRef?.current;
        const minW = trackPanelEl ? Math.max(0, trackPanelEl.clientWidth - timelineEl.getBoundingClientRect().left) : 0;
        const contentWidthBudget = minW + timelineEl.scrollLeft;
        const minPxPerMsFromWidth = timelineMaxScrollMs > 0 && contentWidthBudget > 0 ? contentWidthBudget / timelineMaxScrollMs : minPxPerMs;
        const lowerBoundPxPerMs = clamp(minPxPerMsFromWidth, minPxPerMs, maxPxPerMs);
        setPixelsPerMs((prevPxPerMs) => {
          pxPerMsRef.current = clamp(prevPxPerMs * scale, lowerBoundPxPerMs, maxPxPerMs);
          return pxPerMsRef.current;
        });
      }
    };

    timelineEl.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      timelineEl.removeEventListener("wheel", onWheel);
    };
  }, [pixelsPerMs, context, bpm, trTimelinePanelRef, tracklanePanelRef, timelineMaxScrollMs, minPxPerMs, maxPxPerMs, minRowHeight, maxRowHeight, setRowHeights, setPixelsPerMs, setContextMenuData]);

  useLayoutEffect(() => {
    const timelineEl = trTimelinePanelRef.current;
    if (!timelineEl) return;
    if (intendedCenterMs.current !== null) {
      const rect = timelineEl.getBoundingClientRect();
      timelineEl.scrollLeft = intendedCenterMs.current * pixelsPerMs - rect.width / 2;
      intendedCenterMs.current = null;
    }
  }, [pixelsPerMs, trTimelinePanelRef]);
}

export function useTimelinePanelScrollLimits(trackPanelContext: any) {
  const { trTimelinePanelRef, pixelsPerMs, setheadersPanelSize } = trackPanelContext;
  useEffect(() => {
    const timelinePanel = trTimelinePanelRef.current;
    if (!timelinePanel) return;
    function handleScroll() {
      setheadersPanelSize((prev: any) => ({ ...prev, scrollLeft: timelinePanel.scrollLeft }));
    }
    timelinePanel.addEventListener("scroll", handleScroll);
    return () => timelinePanel.removeEventListener("scroll", handleScroll);
  }, [trTimelinePanelRef, setheadersPanelSize, pixelsPerMs]);
}
