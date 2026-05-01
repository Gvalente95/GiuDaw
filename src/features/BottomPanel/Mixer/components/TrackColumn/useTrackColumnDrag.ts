import { useRef } from "react";

import { getFactoryTrackDragPreview, useDataContext, useGlobalContextMerged, useMixerContext, useTrackLaneContext } from "contexts/_index";
import { getMixerTrackIndexes, reorderSelectedTracksOnDrop } from "models/track/utils/_index";
import { clamp } from "utils";

export function useTrackColumnDrag(index: number) {
  const allContextMerged = useGlobalContextMerged();
  const { lastClickedRef } = useTrackLaneContext();
  const { regions, tracks, selectedTracksIndexes, setSelectedRegionIds, setSelectedTracksIndexes, setTracks } = useDataContext();
  const { setMxTrackDragPreview, mixerRef } = useMixerContext();
  const MIXER_COLUMN_PITCH = 105;
  const isDragging = useRef<boolean>(false);
  const dragActivated = useRef<boolean>(false);
  const dragTrackIndexes = useRef<number[]>([]);
  const dragDropIndex = useRef<number>(index);
  const dragOffsetX = useRef<number>(0);
  const dragStartMouseX = useRef<number>(0);

  function getCenterBasedDropIndex(clientX: number): number {
    const containerLeft = mixerRef.current?.getBoundingClientRect().left ?? 0;
    const anchoredX = clientX - containerLeft - dragOffsetX.current;
    const draggedSet = new Set(dragTrackIndexes.current);
    const visibleTrackIndexes = getMixerTrackIndexes(allContextMerged).filter((idx) => !draggedSet.has(idx));
    const rawSlot = Math.round(anchoredX / MIXER_COLUMN_PITCH);
    const clampedSlot = clamp(rawSlot, 0, visibleTrackIndexes.length);

    if (clampedSlot >= visibleTrackIndexes.length) {
      return (visibleTrackIndexes[visibleTrackIndexes.length - 1] ?? -1) + 1;
    }

    return visibleTrackIndexes[clampedSlot];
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
      const committedDropIndex = Math.max(0, Math.min(dragDropIndex.current, tracks.length));
      const nextSelected = reorderSelectedTracksOnDrop(dragTrackIndexes.current, committedDropIndex, tracks, regions, setTracks);
      if (nextSelected.length) setSelectedTracksIndexes(nextSelected);
    }

    dragActivated.current = false;
    dragTrackIndexes.current = [];
    setMxTrackDragPreview(getFactoryTrackDragPreview());
    isDragging.current = false;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "default";
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    lastClickedRef.current = "track";

    const visibleTrackIndexes = getMixerTrackIndexes(allContextMerged);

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
    const anchorLeft = visibleTrackIndexes.filter((i) => i < anchorIdx).reduce((sum) => sum + MIXER_COLUMN_PITCH, 0);
    const containerLeft = mixerRef.current?.getBoundingClientRect().left ?? 0;
    const offsetX = e.clientX - (containerLeft + anchorLeft);

    dragActivated.current = false;
    dragOffsetX.current = offsetX;
    dragStartMouseX.current = e.clientX;
    setMxTrackDragPreview(getFactoryTrackDragPreview());
    dragDropIndex.current = getCenterBasedDropIndex(e.clientX);

    isDragging.current = true;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function handleMouseMove(e: MouseEvent) {
    if (!isDragging.current) return;
    document.body.style.cursor = "grabbing";
    if (!dragActivated.current && Math.abs(e.clientX - dragStartMouseX.current) < 5) return;

    const newIdx = getCenterBasedDropIndex(e.clientX);
    setMxTrackDragPreview({
      isActive: true,
      trackIndexes: [...dragTrackIndexes.current],
      mouseY: 0,
      offsetX: dragOffsetX.current,
      dropIndex: newIdx,
      mouseX: e.clientX,
      offsetY: 0,
    });
    if (!dragActivated.current) {
      dragActivated.current = true;

      dragDropIndex.current = newIdx;
      return;
    }

    setMxTrackDragPreview((prev) => {
      const draggedSet = new Set(dragTrackIndexes.current);
      const visibleTrackIndexes = getMixerTrackIndexes(allContextMerged).filter((idx) => !draggedSet.has(idx));
      const maxDropIndex = (visibleTrackIndexes[visibleTrackIndexes.length - 1] ?? -1) + 1;
      const clampedDropIdx = newIdx == null || newIdx < 0 || newIdx > maxDropIndex ? prev.dropIndex : newIdx;
      if (clampedDropIdx != null) dragDropIndex.current = clampedDropIdx;
      return { ...prev, mouseX: e.clientX, dropIndex: clampedDropIdx };
    });
  }

  return { handleMouseMove, handleMouseDown, handleMouseUp };
}
