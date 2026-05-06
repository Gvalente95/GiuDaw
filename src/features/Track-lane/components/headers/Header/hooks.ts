import { useRef } from "react";

import { useDataContext } from "contexts/_index";
import { useTrackLaneContext } from "features/Track-lane/context";
import { reorderSelectedTracksOnDrop } from "models/track/utils/swap";
import { getVisibleTrackIndexes } from "models/track/utils/get";
import { getFactoryTrackDragPreview, useGlobalContextMerged } from "contexts/_index";

export function useHeaderMouseDrag(index: number) {
  const allContextMerged = useGlobalContextMerged();
  const { lastClickedRef, rowHeights, defaultRowHeight, TrHeadersContainerRef, setTrackDragPreview } = useTrackLaneContext();
  const { regions, setTracks, tracks, selectedTracksIndexes, setSelectedRegionIds, setSelectedTracksIndexes } = useDataContext();
  const isDragging = useRef<boolean>(false);
  const dragActivated = useRef<boolean>(false);
  const dragTrackIndexes = useRef<number[]>([]);
  const dragDropIndex = useRef<number>(index);
  const dragOffsetY = useRef<number>(0);
  const dragStartMouseY = useRef<number>(0);

  function getCenterBasedDropIndex(clientY: number): number {
    const containerTop = TrHeadersContainerRef.current?.getBoundingClientRect().top ?? 0;
    const anchoredY = clientY - containerTop - dragOffsetY.current;
    const draggedSet = new Set(dragTrackIndexes.current);
    const visibleTrackIndex = getVisibleTrackIndexes(allContextMerged, false);
    const visibleTrackIndexes = visibleTrackIndex.filter((idx) => {
      if (draggedSet.has(idx)) return false;
      return true;
    });

    if (!visibleTrackIndexes.length) return index;

    let acc = 0;
    for (let i = 0; i < visibleTrackIndexes.length; i++) {
      const trackIdx = visibleTrackIndexes[i];
      const rowHeight = rowHeights[trackIdx] ?? defaultRowHeight;
      const center = acc + rowHeight / 2;
      const bottom = acc + rowHeight;

      if (anchoredY < center) return trackIdx;
      if (anchoredY < bottom) return visibleTrackIndexes[i + 1] ?? Math.max(...visibleTrackIndexes) + 1;
      acc = bottom;
    }

    return Math.max(...visibleTrackIndexes) + 1;
  }

  function getNextSelectedTracks(event: React.MouseEvent | React.KeyboardEvent, selectedTracksIndexes: number[], index: number, visibleTrackIndexes: number[]): number[] {
    const isVisible = (i: number) => visibleTrackIndexes.includes(i);

    if (!isVisible(index)) return selectedTracksIndexes;

    if (event.shiftKey) {
      const { closestIdx } = selectedTracksIndexes.reduce(
        (acc, idx) => {
          const curDelta = Math.abs(idx - index);
          if (curDelta < acc.delta) {
            return { closestIdx: idx, delta: curDelta };
          }
          return acc;
        },
        { closestIdx: -1, delta: Infinity },
      );
      if (closestIdx === -1) return selectedTracksIndexes;
      const start = Math.min(closestIdx, index);
      const end = Math.max(closestIdx, index);
      const next = new Set(selectedTracksIndexes);
      for (let i = start; i <= end; i += 1) {
        if (isVisible(i)) next.add(i);
      }
      return Array.from(next).sort((a, b) => a - b);
    } else if (event.metaKey || event.ctrlKey) {
      return selectedTracksIndexes.includes(index) ? selectedTracksIndexes : [...selectedTracksIndexes, index].filter(isVisible);
    }
    return isVisible(index) ? [index] : [];
  }

  function handleMouseUp(e: MouseEvent) {
    if (isDragging.current && !dragActivated.current && !e.shiftKey && !e.metaKey) {
      setSelectedTracksIndexes([index]);
    }
    if (dragActivated.current) {
      const visibleTrackIndexes = getVisibleTrackIndexes(allContextMerged, false);
      const maxDropIndex = Math.max(...visibleTrackIndexes) + 1;
      const committedDropIndex = Math.max(0, Math.min(dragDropIndex.current, maxDropIndex));
      const nextSelected = reorderSelectedTracksOnDrop(dragTrackIndexes.current, committedDropIndex, tracks, regions, setTracks);
      if (nextSelected.length) setSelectedTracksIndexes(nextSelected);
    }

    dragActivated.current = false;
    dragTrackIndexes.current = [];
    setTrackDragPreview(getFactoryTrackDragPreview());
    isDragging.current = false;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "default";
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    lastClickedRef.current = "track";

    const visibleTrackIndexes = getVisibleTrackIndexes(allContextMerged, false);

    let nextSelectedTracks = selectedTracksIndexes.filter((i) => visibleTrackIndexes.includes(i));
    if (nextSelectedTracks.includes(index)) {
      var next = nextSelectedTracks;
      if (e.shiftKey || e.metaKey) next = nextSelectedTracks.filter((i) => i !== index);
      setSelectedTracksIndexes(next);
      nextSelectedTracks = next;
    } else {
      const nextSelected = getNextSelectedTracks(e, nextSelectedTracks, index, visibleTrackIndexes);
      setSelectedTracksIndexes(nextSelected);
      setSelectedRegionIds(regions.filter((r) => r.trackIndex === index).map((r) => r.id));
      nextSelectedTracks = nextSelected;
    }

    const dragIndexes = Array.from(new Set((nextSelectedTracks.length ? nextSelectedTracks : [index]).filter((i) => i >= 0 && i < tracks.length && visibleTrackIndexes.includes(i)))).sort(
      (a, b) => a - b,
    );
    dragTrackIndexes.current = dragIndexes;

    const anchorIdx = dragIndexes.length ? dragIndexes[0] : index;
    const anchorTop = visibleTrackIndexes.filter((i) => i < anchorIdx).reduce((sum, i) => sum + (rowHeights[i] ?? defaultRowHeight), 0);
    const containerTop = TrHeadersContainerRef.current?.getBoundingClientRect().top ?? 0;
    const offsetY = e.clientY - (containerTop + anchorTop);

    dragActivated.current = false;
    dragOffsetY.current = offsetY;
    dragStartMouseY.current = e.clientY;
    setTrackDragPreview(getFactoryTrackDragPreview());
    dragDropIndex.current = getCenterBasedDropIndex(e.clientY);

    isDragging.current = true;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function handleMouseMove(e: MouseEvent) {
    if (!isDragging.current) return;
    document.body.style.cursor = "grabbing";
    if (!dragActivated.current && Math.abs(e.clientY - dragStartMouseY.current) < 5) return;

    const newIdx = getCenterBasedDropIndex(e.clientY);
    setTrackDragPreview({
      isActive: true,
      trackIndexes: [...dragTrackIndexes.current],
      mouseY: e.clientY,
      offsetY: dragOffsetY.current,
      dropIndex: newIdx,
      mouseX: e.clientX,
      offsetX: 0,
    });
    if (!dragActivated.current) {
      dragActivated.current = true;

      dragDropIndex.current = newIdx;
      return;
    }

    setTrackDragPreview((prev) => {
      const visibleTrackIndexes = getVisibleTrackIndexes(allContextMerged, false);
      const maxDropIndex = Math.max(...visibleTrackIndexes) + 1;
      const clampedDropIdx = newIdx == null || newIdx < 0 || newIdx > maxDropIndex ? prev.dropIndex : newIdx;
      if (clampedDropIdx != null) dragDropIndex.current = clampedDropIdx;
      return { ...prev, mouseY: e.clientY, dropIndex: clampedDropIdx };
    });
  }

  return { handleMouseMove, handleMouseDown, handleMouseUp };
}
