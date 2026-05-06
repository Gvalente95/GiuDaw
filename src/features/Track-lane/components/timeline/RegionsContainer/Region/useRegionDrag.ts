import { useRef } from "react";

import type { MidiRegion, Region } from "models/region/type";

import { useGlobalContextMerged, usePlaybackContext, useSettingsContext, useTrackLaneContext, useDataContext } from "contexts/_index";

import { tryStretchRegion } from "models/region/utils/resize";
import { placeRegion } from "models/region/utils/place";
import { cloneRegion } from "models/region/utils/clone";
import { truncateRegion } from "models/region/utils/resize";

import { deleteRegionPlayer } from "models/region/player/delete";
import { clamp } from "utils/math";

import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { setPlayPositionAtMouse, getHoverTrackIndex, trMouseXToMs } from "utils/mouse";
import { cloneMidiEvent } from "models/MidiEvent/utils/clone";
import { getVisibleTrackIndexes } from "models/track/utils/get";
import { usePianoRollContext } from "contexts/_index";
import { getRegionEndMs, getRegionStartMs } from "models/region/utils/get";
import { MagnetizedMs, togglePanelVisibility } from "utils";

export function useTrRegionDrag({ regionData, setIsMoving, resizeDirection, setResizeDirection }: { regionData: Region; setIsMoving: any; resizeDirection: any; setResizeDirection: any }) {
  const allContextMerged = useGlobalContextMerged();
  const { timelineMaxScrollMs, setTimelineMaxScrollMs, lastClickedRef, setTimelineLocator, pixelsPerMs } = useTrackLaneContext();
  const { setRegions, tracks, setTracks, selectedRegionIds, setSelectedRegionIds, regions, midiEvents, setMidiEvents } = useDataContext();
  const { regionPlayersRef } = usePlaybackContext();
  const { BottomPanelRef, BottomPanelCurrent, setBottomPanelCurrent } = useSettingsContext();
  const { setRegionLockId, regionLockId } = usePianoRollContext();
  const offsetToMouse = useRef(0);
  const offsetToMouseSnapped = useRef(0);

  const originalRegionState = useRef<{ startMs: number; endMs: number } | null>(null);
  const dragOriginalTrackIndicesRef = useRef<{ [id: string]: number }>({});
  const dragOriginalPositionsRef = useRef<{ [id: string]: { startMs: number; endMs: number } }>({});
  const dragOriginalTruncationRef = useRef<{ [id: string]: { truncStart: number; truncEnd: number } }>({});
  const isDragging = useRef(false);
  const currentDragMovement = useRef(false);

  const lastX = useRef(0);
  const lastY = useRef(0);
  const hasNumericOriginalId = (r: Region): r is Region & { originalId: number } => typeof r.originalId === "number";

  function updateRegionPosition(region: Region, newStartMs: number, newEndMs: number, newTrackIdx: number) {
    if (newTrackIdx >= 0 && newTrackIdx < tracks.length) {
      const tr = tracks[newTrackIdx];
      if (tr && tr.type === region.type) region.trackIndex = newTrackIdx;
      else if (!tr) console.warn("Can't access tr at index=" + newTrackIdx + " in updateReionPosition");
      else console.warn("Type Mismatch in UpdateReionPosition: Track=" + tr.type + " Region=" + region.type);
    }
    region.startMs = newStartMs;
    region.endMs = newEndMs;
  }
  function tryAddRegion(e: MouseEvent) {
    const id = regionData.id;
    const alreadySelected = selectedRegionIds.includes(id);
    if (!alreadySelected) {
      if (!e.shiftKey) setSelectedRegionIds([id]);
      else setSelectedRegionIds([...selectedRegionIds, id]);
    }
  }

  function handleMouseDown(e: MouseEvent) {
    e.stopPropagation();
    if (e.shiftKey) setPlayPositionAtMouse(e, allContextMerged);
    if (regionLockId) setRegionLockId(regionData.id);
    isDragging.current = true;
    lastX.current = e.clientX;
    lastY.current = e.clientY;

    if (regionData.isRecording) return;

    let curStart = getRegionStartMs(regionData);

    lastClickedRef.current = "region";
    const alreadySelected = selectedRegionIds.includes(regionData.id);
    const selectedIdsForDrag = alreadySelected ? selectedRegionIds : e.shiftKey ? [...selectedRegionIds, regionData.id] : [regionData.id];
    setRegions((prevRegions: Region[]) => {
      const newRegions = [...prevRegions];
      var newReg;
      newReg = cloneRegion(regionData);
      newReg.originalId = regionData.id;
      regionData.copyId = newReg.id;
      newRegions.push(newReg);
      for (const sid of selectedIdsForDrag) {
        if (sid === regionData.id) continue;
        const sr = prevRegions.find((r) => r.id === sid);
        if (sr) {
          var sr_newReg;
          sr_newReg = cloneRegion(sr);
          sr_newReg.originalId = sr.id;
          sr.copyId = sr_newReg.id;
          newRegions.push(sr_newReg);
        }
      }
      return newRegions;
    });

    if (e.altKey) originalRegionState.current = { startMs: regionData.startMs, endMs: regionData.endMs };
    else originalRegionState.current = null;

    dragOriginalTrackIndicesRef.current = {};
    dragOriginalPositionsRef.current = {};
    dragOriginalTruncationRef.current = {};
    for (const r of regions) {
      if (selectedRegionIds.includes(r.id)) {
        dragOriginalTrackIndicesRef.current[r.id] = r.trackIndex;
        dragOriginalPositionsRef.current[r.id] = { startMs: r.startMs, endMs: r.endMs };
        dragOriginalTruncationRef.current[r.id] = { truncStart: r.truncStart, truncEnd: r.truncEnd };
      }
    }

    offsetToMouse.current = trMouseXToMs(e, allContextMerged, false) - curStart;
    offsetToMouseSnapped.current = trMouseXToMs(e, allContextMerged, false) - curStart;
    if (e.button === 0 && e.detail === 2) {
      const curSize = BottomPanelRef?.current?.getSize().asPercentage;
      const targetMenu = regionData.type === "midi" ? "midi-editor" : "region-editor";
      if (curSize && curSize > 0 && BottomPanelCurrent === targetMenu) BottomPanelRef?.current?.resize("0%");
      else {
        setBottomPanelCurrent(targetMenu);
        togglePanelVisibility(BottomPanelRef, true, null, 40);
      }
    }
    tryAddRegion(e);
  }

  let dragMoveTimeout: ReturnType<typeof setTimeout> | null = null;
  function handleMouseMove(e: MouseEvent) {
    if (!isDragging.current) return;
    currentDragMovement.current = true;
    if (dragMoveTimeout) clearTimeout(dragMoveTimeout);
    dragMoveTimeout = setTimeout(() => {
      currentDragMovement.current = false;
    }, 100);

    document.body.style.cursor = "grabbing";
    const currentEnd = getRegionEndMs(regionData);
    const truncStart = regionData.truncStart;

    lastX.current = e.clientX;
    lastY.current = e.clientY;
    const w = regionData.endMs - regionData.startMs;

    const mouseMs = trMouseXToMs(e, allContextMerged, false);
    const snapedMousems = trMouseXToMs(e, allContextMerged, true);
    const offset = offsetToMouseSnapped.current;
    const newStartMs = Math.max(0, mouseMs - offset) - regionData.truncStart;
    const magnMs = MagnetizedMs(newStartMs, allContextMerged.snapValue, pixelsPerMs, allContextMerged.snapStrength);

    const visibleIndexes = getVisibleTrackIndexes(allContextMerged, false);
    let newTrackIndex = getHoverTrackIndex(e.clientY, allContextMerged, visibleIndexes);
    if (newTrackIndex === -1) {
      newTrackIndex = regionData.trackIndex;
    }
    const noPositionChange = regionData.startMs === magnMs && regionData.endMs === magnMs + w && regionData.trackIndex === newTrackIndex && resizeDirection.current === 0;
    if (noPositionChange) return;

    const minSize = 100;

    setIsMoving(true);

    const isStretch = e.altKey === true || regionData.type === "midi";
    if (!isStretch && originalRegionState.current) {
      regionData.startMs = originalRegionState.current.startMs;
      regionData.endMs = originalRegionState.current.endMs;
      originalRegionState.current = null;
    }
    if (resizeDirection.current === -1) {
      var start = clamp(snapedMousems, isStretch ? 0 : regionData.startMs, currentEnd - minSize);
      if (selectedRegionIds.length > 1) {
        const activeOrigPos = dragOriginalPositionsRef.current[regionData.id];
        const activeOrigTrunc = dragOriginalTruncationRef.current[regionData.id];
        if (activeOrigPos && activeOrigTrunc) {
          const activeOldVisibleStart = activeOrigPos.startMs + activeOrigTrunc.truncStart;
          const delta = start - activeOldVisibleStart;
          setRegions((prevRegions: Region[]) =>
            prevRegions.map((r) => {
              if (!selectedRegionIds.includes(r.id)) return r;
              const origPos = dragOriginalPositionsRef.current[r.id];
              const origTrunc = dragOriginalTruncationRef.current[r.id];
              if (!origPos || !origTrunc) return r;
              if (isStretch) {
                tryStretchRegion(r, origPos.startMs + delta, origPos.endMs, allContextMerged);
              } else {
                const duration = origPos.endMs - origPos.startMs;
                const maxTruncStart = Math.max(0, duration - origTrunc.truncEnd - minSize);
                const nextTruncStart = clamp(origTrunc.truncStart + delta, 0, maxTruncStart);
                truncateRegion(r, nextTruncStart, origTrunc.truncEnd, allContextMerged);
              }
              return r;
            }),
          );
          setTimelineLocator(start);
        }
      } else {
        if (isStretch) tryStretchRegion(regionData, start, undefined, allContextMerged);
        else truncateRegion(regionData, start - regionData.startMs, regionData.truncEnd, allContextMerged);
        setTimelineLocator(regionData.startMs + regionData.truncStart);
      }
    } else if (resizeDirection.current === 1) {
      var end = clamp(snapedMousems, regionData.startMs + truncStart + minSize, isStretch ? 9999999 : regionData.endMs);
      if (selectedRegionIds.length > 1) {
        const activeOrigPos = dragOriginalPositionsRef.current[regionData.id];
        const activeOrigTrunc = dragOriginalTruncationRef.current[regionData.id];
        if (activeOrigPos && activeOrigTrunc) {
          const activeOldVisibleEnd = activeOrigPos.endMs - activeOrigTrunc.truncEnd;
          const delta = end - activeOldVisibleEnd;
          setRegions((prevRegions: Region[]) =>
            prevRegions.map((r) => {
              if (!selectedRegionIds.includes(r.id)) return r;
              const origPos = dragOriginalPositionsRef.current[r.id];
              const origTrunc = dragOriginalTruncationRef.current[r.id];
              if (!origPos || !origTrunc) return r;
              if (isStretch) {
                tryStretchRegion(r, origPos.startMs, origPos.endMs + delta, allContextMerged);
              } else {
                const duration = origPos.endMs - origPos.startMs;
                const maxTruncEnd = Math.max(0, duration - origTrunc.truncStart - minSize);
                const nextTruncEnd = clamp(origTrunc.truncEnd - delta, 0, maxTruncEnd);
                truncateRegion(r, origTrunc.truncStart, nextTruncEnd, allContextMerged);
              }
              return r;
            }),
          );
          setTimelineLocator(end);
        }
      } else {
        if (isStretch) tryStretchRegion(regionData, regionData.startMs, end, allContextMerged);
        else truncateRegion(regionData, regionData.truncStart, regionData.endMs - end, allContextMerged);
        setTimelineLocator(regionData.endMs - regionData.truncEnd);
      }
    } else {
      if (selectedRegionIds.length <= 1) {
        updateRegionPosition(regionData, magnMs, magnMs + w, newTrackIndex);
        setTimelineLocator(magnMs + regionData.truncStart);
      } else {
        const draggedOriginal = dragOriginalPositionsRef.current[regionData.id];
        const deltaMs = draggedOriginal ? draggedOriginal.startMs - magnMs : 0;
        setRegions((prevRegions: Region[]) => {
          return prevRegions.map((r) => {
            if (selectedRegionIds.includes(r.id)) {
              const orig = dragOriginalPositionsRef.current[r.id];
              const sw = orig.endMs - orig.startMs;
              const startSm = Math.max(0, orig ? orig.startMs - deltaMs : r.startMs);
              const endSm = startSm + sw;
              let draggedOrigTrackIdx = dragOriginalTrackIndicesRef.current[regionData.id];
              if (typeof draggedOrigTrackIdx !== "number") draggedOrigTrackIdx = regionData.trackIndex;
              let origTrackIdx = dragOriginalTrackIndicesRef.current[r.id];
              let newIdx = origTrackIdx;
              var newTargIdx = clamp(origTrackIdx + (newTrackIndex - draggedOrigTrackIdx), 0, tracks.length - 1);
              const tr = tracks[newTargIdx];
              if (tr && tr.type === r.type) newIdx = newTargIdx;
              r.startMs = startSm;
              r.endMs = endSm;
              r.trackIndex = newIdx;
              setTimeout(() => {
                if (!currentDragMovement.current) deleteRegionPlayer(r.id, regionPlayersRef);
              }, 200);
            }
            return r;
          });
        });
        setTimelineLocator(magnMs + regionData.truncStart);
      }
    }
    setTracks((prev: any) => [...prev]);
    setRegions((prev: any) => [...prev]);
    setTimeout(() => {
      if (!currentDragMovement.current) deleteRegionPlayer(regionData.id, regionPlayersRef);
    }, 200);
  }

  function handleMouseUp(e: MouseEvent) {
    isDragging.current = false;
    const preserveCopies = e.altKey && resizeDirection.current === 0;
    const nextSelectedRegions = preserveCopies ? selectedRegionIds.map((id) => regions.find((r: Region) => r.id === id)?.copyId).filter((id): id is number => typeof id === "number") : [];

    document.body.style.cursor = "default";

    setRegions((prev: Region[]) => {
      let newRegions: Region[] = preserveCopies ? [...prev] : prev.filter((r: Region) => r.originalId === undefined);
      const copyIdsToPlace: Set<number> = preserveCopies
        ? new Set<number>(prev.filter((r: Region) => hasNumericOriginalId(r) && selectedRegionIds.includes(r.originalId)).map((r: Region) => r.id))
        : new Set<number>();

      if (preserveCopies) {
        const copiesByOriginal = new Map<number, Region>();
        for (const r of newRegions) {
          if (hasNumericOriginalId(r)) copiesByOriginal.set(r.originalId, r);
        }

        for (const originalId of selectedRegionIds) {
          const original = newRegions.find((r: Region) => r.id === originalId);
          const copy = copiesByOriginal.get(originalId);
          if (!original || !copy) continue;

          copy.startMs = original.startMs;
          copy.endMs = original.endMs;
          copy.truncStart = original.truncStart;
          copy.truncEnd = original.truncEnd;
          copy.trackIndex = original.trackIndex;

          const originalPos = dragOriginalPositionsRef.current[originalId];
          const originalTrackIndex = dragOriginalTrackIndicesRef.current[originalId];
          if (originalPos) {
            original.startMs = originalPos.startMs;
            original.endMs = originalPos.endMs;
          }
          if (typeof originalTrackIndex === "number") original.trackIndex = originalTrackIndex;
        }

        const isMidiCopyRegion = (r: Region): r is MidiRegion & { originalId: number } => r.type === "midi" && typeof r.originalId === "number";
        const midiCopyPairs: Array<{ originalId: number; copyId: number }> = newRegions.filter(isMidiCopyRegion).map((r) => ({ originalId: r.originalId, copyId: r.id }));
        if (midiCopyPairs.length > 0) {
          const copiedMidiEvents = midiCopyPairs.flatMap(({ originalId, copyId }) => midiEvents.filter((me) => me.RegionDataId === originalId).map((me) => cloneMidiEvent(me, copyId)));
          if (copiedMidiEvents.length > 0) setMidiEvents((prevMidi) => [...prevMidi, ...copiedMidiEvents]);
        }
      }

      for (const r of newRegions) r.copyId = r.originalId = undefined;
      if (selectedRegionIds.length <= 1) {
        if (preserveCopies) {
          const idsToPlace = new Set<number>([regionData.id, ...copyIdsToPlace]);
          for (const rid of idsToPlace) {
            const target = newRegions.find((r: Region) => r.id === rid);
            if (target) newRegions = placeRegion(target, newRegions);
          }
        } else {
          const selReg = newRegions.find((r: Region) => regionData.id === r.id);
          if (selReg) newRegions = placeRegion(selReg, newRegions);
        }
      } else {
        const idsToPlace = preserveCopies ? new Set([...selectedRegionIds, ...copyIdsToPlace]) : new Set(selectedRegionIds);
        for (const rid of idsToPlace) {
          const target = newRegions.find((r: Region) => r.id === rid);
          if (target) newRegions = placeRegion(target, newRegions);
        }
      }
      return [...newRegions];
    });
    if (preserveCopies && nextSelectedRegions.length > 0) setSelectedRegionIds(nextSelectedRegions);
    setIsMoving(false);
    setResizeDirection(0);
    if (e.button === 0) setTimelineLocator(null);
    const maxEndMs = Math.max(0, ...regions.map((r) => r.endMs), regionData.endMs);
    if (timelineMaxScrollMs < maxEndMs) setTimelineMaxScrollMs(maxEndMs);
  }

  const { mouseDownDragHandler } = useDragAutoScroll({
    onMouseDown: handleMouseDown,
    onMouseMove: (e) => handleMouseMove(e),
    onMouseUp: (e) => handleMouseUp(e),
  });
  return { mouseDownDragHandler };
}
