import { PianoRollContext_Type } from "features/BottomPanel/Piano-roll/context";
import { Region } from "models/region/type";
import { GlobalContextMerged } from "contexts/_index";
import { clamp } from "utils/math";
import { togglePanelVisibility } from "utils/toggle/panel";
import { useEffect, useLayoutEffect, useRef } from "react";

export function getNoteAtY(yPos: number, ctx: GlobalContextMerged): string {
  const { rowRatios, allKeyNames, octavesAmount, prRowHeight, prKeyHeadersContainerRef } = ctx;

  if (!prKeyHeadersContainerRef.current) return "";
  const whiteKeyNames = [...allKeyNames].reverse();
  let keyBoundaries = [0];
  let totalRows = 12 * octavesAmount;
  let y = 0;
  for (let i = 0; i < totalRows; i++) {
    let ratio = rowRatios[i % 12];
    y += (prRowHeight / 2) * ratio;
    keyBoundaries.push(y);
  }
  var rect = prKeyHeadersContainerRef.current.getBoundingClientRect() || 0;
  const mouseY = yPos - rect.top;

  let rowIndex = 0;
  for (let i = 0; i < keyBoundaries.length - 1; i++) {
    if (mouseY >= keyBoundaries[i] && mouseY < keyBoundaries[i + 1]) {
      rowIndex = i;
      break;
    }
  }
  rowIndex = clamp(rowIndex, 0, Math.max(0, totalRows - 1));
  const noteIndex = rowIndex % 12;
  const octave = Math.floor(rowIndex / 12);
  const note = whiteKeyNames[noteIndex] + (octavesAmount - 1 - octave);
  if (note === undefined || !note) return "C";
  return note;
}
export function getNoteAtMouse(e: MouseEvent, ctx: GlobalContextMerged): string {
  return getNoteAtY(e.clientY, ctx);
}

export function getYAtNote(note: string, pianoRollContext: PianoRollContext_Type) {
  const { allKeyNames, rowRatios, octavesAmount, prRowHeight } = pianoRollContext;
  const whiteKeyNames = [...allKeyNames].reverse();
  const match = note.match(/^([A-G]#?)(\d+)$/);
  if (!match) return 0;
  const [, noteName, octaveStr] = match;
  const octave = parseInt(octaveStr, 10);
  const noteIndex = whiteKeyNames.indexOf(noteName);
  const rowIndex = (octavesAmount - 1 - octave) * 12 + noteIndex;

  let y = 0;
  const clampedRowIndex = clamp(rowIndex, 0, Math.max(0, 12 * octavesAmount - 1));
  for (let i = 0; i < clampedRowIndex; i++) {
    y += (prRowHeight / 2) * rowRatios[i % 12];
  }
  return y;
}

export function getNewNote(note: string, interval: number, ctx: PianoRollContext_Type) {
  const { allKeyNames, octavesAmount } = ctx;
  const match = note.match(/^([A-G]#?)(\d+)$/);
  if (!match) return note;
  const [, noteName, octaveStr] = match;
  const octave = parseInt(octaveStr, 10);
  const noteIndex = allKeyNames.indexOf(noteName);
  if (noteIndex === -1) return note;

  let totalIndex = octave * 12 + noteIndex + interval;
  if (totalIndex < 0) totalIndex = 0;
  let newOctave = Math.floor(totalIndex / 12);
  newOctave = Math.max(0, Math.min(newOctave, octavesAmount));
  totalIndex = newOctave * 12 + (((totalIndex % 12) + 12) % 12);
  const newNoteIndex = ((totalIndex % 12) + 12) % 12;
  const newNote = allKeyNames[newNoteIndex] + newOctave;
  return newNote;
}

export function calculateInterval(noteA: string, noteB: string, ctx: PianoRollContext_Type) {
  const { allKeyNames } = ctx;
  // Parse noteA
  const matchA = noteA.match(/^([A-G]#?)(\d+)$/);
  const matchB = noteB.match(/^([A-G]#?)(\d+)$/);
  if (!matchA || !matchB) return 0;
  const [, nameA, octaveA] = matchA;
  const [, nameB, octaveB] = matchB;
  const idxA = allKeyNames.indexOf(nameA);
  const idxB = allKeyNames.indexOf(nameB);
  if (idxA === -1 || idxB === -1) return 0;
  const absA = parseInt(octaveA, 10) * 12 + idxA;
  const absB = parseInt(octaveB, 10) * 12 + idxB;
  return absB - absA;
}

export function focusPrRegion(region: Region, allContextMerged: GlobalContextMerged, pxPerMs?: number) {
  const { prTimelineRef, prPixelsPerMs: contextPxPerMs, setPrPixelsPerMs, minPxPerMs } = allContextMerged;
  const timelineEl = prTimelineRef.current;
  if (!timelineEl) return;
  const visibleStart = region.startMs + (region.truncStart ?? 0);
  const visibleEnd = region.endMs - (region.truncEnd ?? 0);
  const regionDuration = visibleEnd - visibleStart;
  const viewportWidth = timelineEl.clientWidth;

  if (regionDuration <= 0 || viewportWidth <= 0) return;

  let effectivePixelsPerMs = pxPerMs ?? contextPxPerMs;
  if (effectivePixelsPerMs <= 0) return;

  // Margin: 10% of viewport on each side for safety
  const marginPx = viewportWidth * 0.1;
  const regionWidthPx = regionDuration * effectivePixelsPerMs;

  // If region doesn't fit with margins, zoom out to fit
  if (regionWidthPx > viewportWidth - 2 * marginPx) {
    const requiredPxPerMs = (viewportWidth - 2 * marginPx) / regionDuration;
    const minZoom = minPxPerMs || 0.1;
    effectivePixelsPerMs = Math.max(requiredPxPerMs, minZoom);

    // Update state if we calculated a new zoom and weren't given an explicit pxPerMs
    if (pxPerMs === undefined) {
      setPrPixelsPerMs(effectivePixelsPerMs);
    }
  }

  // Center the region using the effective (possibly adjusted) pixelsPerMs
  const regionLeftPx = visibleStart * effectivePixelsPerMs;
  const regionWidthPx_adjusted = regionDuration * effectivePixelsPerMs;
  const regionCenterPx = regionLeftPx + regionWidthPx_adjusted / 2;
  const scrollLeft = regionCenterPx - viewportWidth / 2;
  timelineEl.scrollLeft = Math.max(0, scrollLeft);
}

export function usePrWheelZoom(ctx: GlobalContextMerged) {
  const {
    tracklanePanelRef,
    timelineMaxScrollMs,
    prPixelsPerMs,
    minPxPerMs,
    maxPxPerMs,
    minPrRowHeight,
    maxPrRowHeight,
    setPrRowheight,
    regionLockId,
    regions,
    bpm,
    setPrPixelsPerMs,
    prTimelineRef,
    setContextMenuData,
  } = ctx;
  let intendedCenterMs = useRef<number | null>(null);

  useEffect(() => {
    const timelineEl = prTimelineRef?.current;

    const wheelHandler = (event: WheelEvent) => {
      setContextMenuData(null);
      let dx = event.deltaX;
      let dy = event.deltaY;

      if (event.altKey || event.ctrlKey) {
        event.preventDefault();
        event.stopPropagation();
      }

      if (event.altKey || event.ctrlKey) {
        if (event.ctrlKey) dx = dy * -10;
        else if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          const deltaY = dy * 0.05;
          if (deltaY !== 0) setPrRowheight((prev) => clamp(prev + deltaY, minPrRowHeight, maxPrRowHeight));
          return;
        }

        const scale = 1 + dx * 0.001;
        const trackPanelEl = tracklanePanelRef?.current;
        if (!timelineEl) return;

        const rect = timelineEl.getBoundingClientRect();
        const centerXInTimeline = timelineEl.scrollLeft + rect.width / 2;
        intendedCenterMs.current = centerXInTimeline / (timelineEl.scrollWidth ? timelineEl.scrollWidth / timelineMaxScrollMs : minPxPerMs);

        const minW = timelineEl && trackPanelEl ? Math.max(0, trackPanelEl.clientWidth - rect.left) : 0;
        const contentWidthBudget = minW + timelineEl.scrollLeft;
        const minPxPerMsFromWidth = timelineMaxScrollMs > 0 && contentWidthBudget > 0 ? contentWidthBudget / timelineMaxScrollMs : minPxPerMs;
        const lowerBoundPxPerMs = clamp(minPxPerMsFromWidth, minPxPerMs, maxPxPerMs);

        setPrPixelsPerMs((prevPxPerMs) => {
          const newPxPerMs = clamp(prevPxPerMs * scale, lowerBoundPxPerMs, maxPxPerMs);
          if (regionLockId !== null) {
            const reToFollow = regions.find((r) => r.id === regionLockId);
            if (reToFollow) focusPrRegion(reToFollow, ctx, newPxPerMs);
          }
          return newPxPerMs;
        });
      }
    };
    if (timelineEl) timelineEl.addEventListener("wheel", wheelHandler, { passive: false });
    return () => {
      if (timelineEl) timelineEl.removeEventListener("wheel", wheelHandler);
    };
    // eslint-disable-next-line
  }, [ctx, bpm, prTimelineRef, tracklanePanelRef, timelineMaxScrollMs, minPxPerMs, maxPxPerMs, setPrRowheight, setPrPixelsPerMs, setContextMenuData]);

  useLayoutEffect(() => {
    const timelineEl = prTimelineRef.current;
    if (!timelineEl) return;
    if (intendedCenterMs.current !== null) {
      const rect = timelineEl.getBoundingClientRect();
      timelineEl.scrollLeft = intendedCenterMs.current * prPixelsPerMs - rect.width / 2;
      intendedCenterMs.current = null;
    }
  }, [prPixelsPerMs, prTimelineRef]);
}

export function openEditor(regionData: Region | null, ctx: GlobalContextMerged) {
  const { BottomPanelRef, setLastClickedPanel, BottomPanelSize } = ctx;
  togglePanelVisibility(BottomPanelRef, true, null, BottomPanelSize || 60);
  ctx.setBottomPanelCurrent("midi-editor");
  if (regionData) focusPrRegion(regionData, ctx);
  setTimeout(() => {
    setLastClickedPanel("BottomPanel");
  }, 40);
}

export function closeEditor(BottomPanelRef: any, setLastClickedPanel: any) {
  togglePanelVisibility(BottomPanelRef, false);
  setLastClickedPanel("TrackLane");
}
