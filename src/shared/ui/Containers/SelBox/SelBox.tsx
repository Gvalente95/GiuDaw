import { useEffect, useRef, useState } from "react";
import { useDataContext } from "contexts/Data_Context";
import { usePianoRollContext } from "contexts/PianoRoll_Context";
import { useTrackLaneContext } from "contexts/TrackLane_Context";
import { useSettingsContext } from "contexts/Settings_Context";
import { useGlobalContextMerged } from "contexts/Global_Context";
import { previewMidiEventNote } from "features/BottomPanel/Piano-roll/components/RowContainer/KeyTimelines/MidiEvent/functions";

import "./style.css";

interface SelBoxProps {
  e: MouseEvent;
  onUp: () => void;
}
export function SelBox({ e, onUp }: SelBoxProps) {
  const allContextMerged = useGlobalContextMerged();
  const { regionRefs } = useTrackLaneContext();
  const { regions, selectedRegionIds, setSelectedRegionIds, midiEvents, selectedMidiEventsIds, setSelectedMidiEventsIds } = useDataContext();
  const { midiDivsRefs, prMidiEventPlayers } = usePianoRollContext();
  const { lastClickedPanel } = useSettingsContext();

  const [dragStart, setDragStart] = useState<any>(null);
  const [dragEnd, setDragEnd] = useState<any>(null);
  const [parentRef, setParentRef] = useState<React.RefObject<HTMLElement> | null>(null);

  const selRegAtStart = useRef(selectedRegionIds);
  const selMidiAtStart = useRef(selectedMidiEventsIds);
  const previewedMidiEventsRef = useRef<Set<number>>(new Set());

  const overlayRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<any>(null);

  useEffect(() => {
    if (overlayRef.current && !parentRef) {
      const parent = overlayRef.current.parentElement as HTMLElement | null;
      if (parent) setParentRef({ current: parent });
    }
  }, [parentRef]);

  useEffect(() => {
    if (!e || !parentRef?.current) return;
    selRegAtStart.current = selectedRegionIds;
    selMidiAtStart.current = selectedMidiEventsIds;
    const rect = parentRef.current.getBoundingClientRect();
    const scrollLeft = parentRef.current.scrollLeft || 0;
    const scrollTop = parentRef.current.scrollTop || 0;
    const val = {
      x: e.clientX - rect.left + scrollLeft,
      y: e.clientY - rect.top + scrollTop,
    };
    previewedMidiEventsRef.current.clear();
    dragStartRef.current = val;
    const collected = collectSelection(val, val);
    if (lastClickedPanel === "Main") setSelectedRegionIds(collected);
    setDragStart(val);
    setDragEnd(val);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
    // eslint-disable-next-line
  }, [e, parentRef]);

  function collectSelection(dragStart: { x: number; y: number }, dragEnd: { x: number; y: number }) {
    const selLeft = Math.min(dragStart.x, dragEnd.x);
    const selRight = Math.max(dragStart.x, dragEnd.x);
    const selTop = Math.min(dragStart.y, dragEnd.y);
    const selBottom = Math.max(dragStart.y, dragEnd.y);
    if (lastClickedPanel === "Main") {
      const newSelRegions = e.shiftKey ? [...selRegAtStart.current] : [];
      for (const r of regions) {
        if (r.isRecording) continue;
        const parentNode = parentRef?.current;
        const parentRect = parentNode?.getBoundingClientRect?.() || { left: 0, top: 0 };
        const scrollLeft = parentNode?.scrollLeft || 0;
        const scrollTop = parentNode?.scrollTop || 0;
        const regionRect = regionRefs.current[r.id]?.getBoundingClientRect();
        if (!regionRect) continue;
        const regionLeft = regionRect.left - parentRect.left + scrollLeft;
        const regionRight = regionRect.right - parentRect.left + scrollLeft;
        const regionTop = regionRect.top - parentRect.top + scrollTop;
        const regionBottom = regionRect.bottom - parentRect.top + scrollTop;
        const isIntersecting = regionLeft < selRight && regionRight > selLeft && regionTop < selBottom && regionBottom > selTop;
        if (isIntersecting) {
          if (e.shiftKey) {
            if (newSelRegions.includes(r.id)) {
              newSelRegions.splice(newSelRegions.indexOf(r.id), 1);
            } else newSelRegions.push(r.id);
          } else newSelRegions.push(r.id);
        }
      }
      return newSelRegions;
    } else if (lastClickedPanel === "BottomPanel") {
      const newSelMidiEvents = e.shiftKey ? [...selMidiAtStart.current] : [];
      for (const r of midiEvents) {
        const parentNode = parentRef?.current;
        const parentRect = parentNode?.getBoundingClientRect?.() || { left: 0, top: 0 };
        const scrollLeft = parentNode?.scrollLeft || 0;
        const scrollTop = parentNode?.scrollTop || 0;
        const midiEventRect = midiDivsRefs.current[r.id]?.getBoundingClientRect();
        if (!midiEventRect) continue;
        const regionLeft = midiEventRect.left - parentRect.left + scrollLeft;
        const regionRight = midiEventRect.right - parentRect.left + scrollLeft;
        const regionTop = midiEventRect.top - parentRect.top + scrollTop;
        const regionBottom = midiEventRect.bottom - parentRect.top + scrollTop;
        const isIntersecting = regionLeft < selRight && regionRight > selLeft && regionTop < selBottom && regionBottom > selTop;
        if (isIntersecting) {
          if (!selMidiAtStart.current.includes(r.id) && !previewedMidiEventsRef.current.has(r.id)) {
            previewMidiEventNote(r, prMidiEventPlayers, allContextMerged);
            previewedMidiEventsRef.current.add(r.id);
          }
          if (e.shiftKey) {
            if (newSelMidiEvents.includes(r.id)) {
              newSelMidiEvents.splice(newSelMidiEvents.indexOf(r.id), 1);
            } else newSelMidiEvents.push(r.id);
          } else newSelMidiEvents.push(r.id);
        }
      }
      return newSelMidiEvents;
    }
    return [];
  }

  // Auto-scroll logic
  const autoScrollRef = useRef<number | null>(null);
  const scrollSpeed = 20;
  const scrollEdge = 20;
  const handleMouseMove = (e: MouseEvent) => {
    if (!dragStartRef.current) return;
    if (!parentRef) return;
    const parent = parentRef.current;
    const rect = parent.getBoundingClientRect();
    const scrollLeft = parent.scrollLeft || 0;
    const scrollTop = parent.scrollTop || 0;
    const newDragEnd = {
      x: e.clientX - rect.left + scrollLeft,
      y: e.clientY - rect.top + scrollTop,
    };

    setDragEnd(newDragEnd);
    const dragStart = dragStartRef.current;
    if (!dragStart || !newDragEnd) return;
    const collected = collectSelection(dragStart, newDragEnd);
    if (lastClickedPanel === "Main") setSelectedRegionIds(collected);
    else if (lastClickedPanel === "BottomPanel") setSelectedMidiEventsIds(collected);

    let scrolled = false;
    if (e.clientX < rect.left + scrollEdge) {
      parent.scrollLeft -= scrollSpeed;
      scrolled = true;
    } else if (e.clientX > rect.right - scrollEdge) {
      parent.scrollLeft += scrollSpeed;
      scrolled = true;
    }
    if (e.clientY < rect.top + scrollEdge) {
      parent.scrollTop -= scrollSpeed;
      scrolled = true;
    } else if (e.clientY > rect.bottom - scrollEdge) {
      parent.scrollTop += scrollSpeed;
      scrolled = true;
    }
    if (scrolled) {
      if (autoScrollRef.current) cancelAnimationFrame(autoScrollRef.current);
      autoScrollRef.current = requestAnimationFrame(() => handleMouseMove(e));
    } else if (autoScrollRef.current) {
      cancelAnimationFrame(autoScrollRef.current);
      autoScrollRef.current = null;
    }
  };

  const handleMouseUp = () => {
    setDragStart(null);
    setDragEnd(null);
    previewedMidiEventsRef.current.clear();
    onUp();
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
    if (autoScrollRef.current) {
      cancelAnimationFrame(autoScrollRef.current);
      autoScrollRef.current = null;
    }
  };

  let selBox = null;
  if (dragStart && dragEnd) {
    const left = Math.min(dragStart.x, dragEnd.x);
    const top = Math.min(dragStart.y, dragEnd.y);
    const width = Math.abs(dragEnd.x - dragStart.x);
    const height = Math.abs(dragEnd.y - dragStart.y);
    selBox = <div className="ui-sel-box" style={{ left, top, width, height }} />;
  }

  return <div ref={overlayRef}>{selBox}</div>;
}

export default SelBox;
