import { useCallback, useRef, useEffect } from "react";

import { useGlobalContextMerged, GlobalContextMerged, useDataContext, useTrackLaneContext } from "contexts/_index";
import { getVisibleTracks } from "models/track/utils/get";
import { addTrack } from "models/track/factory";

import { clamp } from "utils";

export function updateRowHeights(ctx: GlobalContextMerged) {
  const { setRowHeights, tracks, defaultRowHeight, maxRowHeight } = ctx;
  setRowHeights((prev: number[]) => {
    var visibleTracks = getVisibleTracks(ctx);
    if (visibleTracks.length === prev.length) return prev;
    if (visibleTracks.length > prev.length) {
      return [...prev, ...Array(tracks.length - prev.length).fill(Math.min(defaultRowHeight, maxRowHeight))];
    }
    return prev.slice(0, visibleTracks.length);
  });
}

export function useHeaderPanelHooks() {
  const allContextMerged = useGlobalContextMerged();
  const { tracks, selectedTracksIndexes } = useDataContext();
  const { visibleTrackIndexes, showHiddenTracks, rowHeights, defaultRowHeight, minRowHeight, maxRowHeight, setRowHeights } = useTrackLaneContext();

  const rowHeightsRef = useRef(rowHeights);
  const resizeStateRef = useRef<{ index: number; startY: number; startHeight: number } | null>(null);

  useEffect(() => {
    updateRowHeights(allContextMerged);
    rowHeightsRef.current = rowHeights;
  }, [rowHeights, tracks.length, visibleTrackIndexes, showHiddenTracks]);

  //   useEffect(() => {}, [tracks, defaultRowHeight, setRowHeights, maxRowHeight]);

  function handleResizeStart(index: number, event: React.MouseEvent<HTMLDivElement>) {
    event.preventDefault();
    resizeStateRef.current = {
      index,
      startY: event.clientY,
      startHeight: rowHeightsRef.current[index] ?? defaultRowHeight,
    };
    window.addEventListener("mousemove", handleResizeMove);
    window.addEventListener("mouseup", handleResizeEnd);
  }

  const setRowHeightsOnWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (event.altKey) {
        const delta = Math.round(-event.deltaY * 0.1);
        if (delta === 0) return;
        var isAllHeights = event.shiftKey || !selectedTracksIndexes.length;
        setRowHeights((prev: number[]) => prev.map((height, _) => (isAllHeights || selectedTracksIndexes.includes(_) ? clamp(height + delta, minRowHeight, maxRowHeight) : height)));
      }
    },
    [maxRowHeight, minRowHeight, setRowHeights, selectedTracksIndexes],
  );

  const handleResizeMove = useCallback(
    (event: MouseEvent) => {
      const info = resizeStateRef.current;
      if (!info) return;
      const delta = event.clientY - info.startY;
      const nextHeight = Math.min(maxRowHeight, Math.max(minRowHeight, info.startHeight + delta));
      setRowHeights((prev: number[]) => {
        if (!prev[info.index]) return prev;
        const next = [...prev];
        next[info.index] = nextHeight;
        return next;
      });
    },
    [minRowHeight, maxRowHeight, setRowHeights],
  );
  const handleResizeEnd = useCallback(() => {
    resizeStateRef.current = null;
    window.removeEventListener("mousemove", handleResizeMove);
    window.removeEventListener("mouseup", handleResizeEnd);
  }, [handleResizeMove]);

  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleResizeMove);
      window.removeEventListener("mouseup", handleResizeEnd);
    };
  }, [handleResizeMove, handleResizeEnd]);

  const handleHeadersContentDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (target.closest(".tr-header") || target.closest(".tr-header__resize")) return;
      addTrack(allContextMerged, "audio");
    },
    [allContextMerged],
  );

  return { handleResizeStart, setRowHeightsOnWheel, handleHeadersContentDoubleClick };
}
