import { useState, useRef, useEffect } from "react";
import { useGlobalContextMerged, GlobalContextMerged } from "contexts/_index";
import { togglePlayback } from "services/playback/togglePlayback";
import { findAutomation, getAutomatizedValue } from "models/Automation";

export function useUpdatePlayhead() {
  const allContextMerged = useGlobalContextMerged();
  const { pixelsPerMs, bpm, loopData, loopState, playheadMs, timelineMaxScrollMs, setPlayheadMs, trTimelinePanelRef, tmTracksRowContainerRef, isPaused } = allContextMerged;
  const [height, setHeight] = useState(0);
  const [top, setTop] = useState(20);
  const allContextMergedRef = useRef(allContextMerged);
  const loopDataRef = useRef(loopData);
  const loopStateRef = useRef(loopState);

  useEffect(() => {
    if (playheadMs >= timelineMaxScrollMs) {
      if (!isPaused) togglePlayback(allContextMerged);
      setPlayheadMs((prev) => prev - 1);
    }
    // eslint-disable-next-line
  }, [isPaused, togglePlayback, setPlayheadMs, playheadMs, timelineMaxScrollMs]);

  useEffect(() => {
    const timelineEl = trTimelinePanelRef?.current;
    const rowsEl = tmTracksRowContainerRef?.current;
    if (!timelineEl || !rowsEl) return;

    const timelineBarEl = timelineEl.querySelector(".tr-timeline-bar") as HTMLDivElement | null;

    const updateHeight = () => {
      const rowsContentHeight = rowsEl.scrollHeight;
      const rowsViewportHeight = rowsEl.clientHeight;
      const rowsHeight = Math.max(rowsContentHeight, rowsViewportHeight);
      setHeight(Math.max(0, rowsHeight + 20));

      if (timelineBarEl) {
        setTop(Math.max(0, timelineBarEl.offsetTop));
      }
    };

    updateHeight();
    const raf = window.requestAnimationFrame(updateHeight);
    const ro = new ResizeObserver(updateHeight);
    ro.observe(timelineEl);
    ro.observe(rowsEl);
    if (timelineBarEl) ro.observe(timelineBarEl);
    timelineEl.addEventListener("scroll", updateHeight);

    return () => {
      window.cancelAnimationFrame(raf);
      timelineEl.removeEventListener("scroll", updateHeight);
      ro.disconnect();
    };
  }, [trTimelinePanelRef, tmTracksRowContainerRef]);

  useEffect(() => {
    loopDataRef.current = loopData;
    loopStateRef.current = loopState;
    allContextMergedRef.current = allContextMerged;
  }, [loopData, loopState, allContextMerged]);

  useEffect(() => {
    return updatePlayPosition(isPaused, bpm, allContextMergedRef, setPlayheadMs, () => {
      return loopStateRef.current ? loopDataRef.current : null;
    });
  }, [isPaused, bpm, setPlayheadMs]);

  const left = playheadMs * pixelsPerMs;
  return { height, top, left };
}

export function updatePlayPosition(
  isPaused: boolean,
  bpm: number,
  allContextMergedRef: React.RefObject<GlobalContextMerged>,
  setPlayheadMs: React.Dispatch<React.SetStateAction<number>>,
  getLoopData: () => { start: number; end: number } | null,
): (() => void) | undefined {
  if (isPaused) return;
  let lastTimestamp = performance.now();
  let animationFrame: number;

  const getPlaybackBpm = (playheadMs: number) => {
    const allContextMerged = allContextMergedRef.current;
    if (!allContextMerged) return bpm;
    const bpmAutomation = findAutomation(allContextMerged.globalAutomations, "bpm");
    if (!bpmAutomation) return bpm;
    const autoContext = {
      ...allContextMerged,
      playheadMs: playheadMs,
    };
    return Math.max(1, getAutomatizedValue(bpmAutomation, bpm, autoContext));
  };

  function step(now: number) {
    const elapsed = now - lastTimestamp;
    lastTimestamp = now;
    setPlayheadMs((prev) => {
      const playbackBpm = getPlaybackBpm(prev);
      const speedRatio = playbackBpm / Math.max(1, bpm);
      const newMs = prev + elapsed * speedRatio;
      const loopData = getLoopData();
      return loopData && newMs > loopData.end && newMs < loopData.end + 1000 ? loopData.start : newMs;
    });
    animationFrame = requestAnimationFrame(step);
  }
  animationFrame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(animationFrame);
}
