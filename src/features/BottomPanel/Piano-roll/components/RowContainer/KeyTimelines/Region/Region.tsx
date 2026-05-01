import type { MidiRegion } from "models/region/type";

import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { useTrackLaneContext } from "features/Track-lane/context";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { prMouseXToMs } from "utils";
import { useEffect, useRef } from "react";
import { setContextMenuOnTimeline } from "shared/ui";
import { useDataContext } from "contexts/_index";
import { placeRegion } from "models/region/utils/place";
import { useGlobalContextMerged } from "contexts/_index";
import { createMidiEventAtMouse } from "models/MidiEvent/factory";
import { buildPrTimelineCtxOpts } from "shared/contextMenuOptions";

import { keepMidiEventsAtPosition } from "models/region/utils";

import "./style.css";

function PrRegion({ region }: { region: MidiRegion }) {
  const allContextMerged = useGlobalContextMerged();
  const pianoRollContext = usePianoRollContext();
  const { prPixelsPerMs, prTimelineRef, regionLockId } = pianoRollContext;
  const { timelineMaxScrollMs } = useTrackLaneContext();
  const { selectedRegionIds, setRegions, setSelectedMidiEventsIds, setSelectedRegionIds, regions } = useDataContext();

  const isSelected = selectedRegionIds.includes(region.id);
  const isFocusedDisplay = regionLockId === region.id;
  const left = isFocusedDisplay ? 0 : prPixelsPerMs * (region.startMs + region.truncStart);
  const width = isFocusedDisplay ? timelineMaxScrollMs * prPixelsPerMs : prPixelsPerMs * (region.endMs - region.startMs - region.truncStart - region.truncEnd);
  const resizeDirection = useRef(0);
  const mouseOffsetX = useRef(0);
  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: prTimelineRef,
    onMouseDown: (e) => {
      setMouseSelection(e);
      if (!prTimelineRef.current) return;
      const rect = prTimelineRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left + prTimelineRef.current.scrollLeft;
      mouseOffsetX.current = mouseX / prPixelsPerMs - region.startMs;
    },
    onMouseMove: (e) => {
      var mouseX = prMouseXToMs(e, allContextMerged);
      const minWidth = 100;
      if (resizeDirection.current === -1) {
        let newStart = Math.min(mouseX, region.endMs - minWidth);
        keepMidiEventsAtPosition(region, newStart, allContextMerged);
        region.startMs = newStart;
      } else if (resizeDirection.current === 0) {
        var w = region.endMs - region.startMs;
        var newStart = Math.max(mouseX - mouseOffsetX.current, 0);
        var offset = region.startMs - newStart;
        region.startMs = newStart;
        region.endMs = newStart + w;

        var otherSelected = regions.filter((r) => r !== region && selectedRegionIds.includes(r.id));
        for (const r of otherSelected) {
          var r_newStart = Math.max(r.startMs - offset, 0);
          var r_w = r.endMs - r.startMs;
          r.startMs = r_newStart;
          r.endMs = r_newStart + r_w;
        }
      } else if (resizeDirection.current === 1) {
        let newEnd = Math.max(mouseX, region.startMs + minWidth);
        region.endMs = newEnd;
      }
      setRegions((prev) => [...prev]);
    },
    onMouseUp: (e) => {
      if (resizeDirection.current === 0) setRegions((prev) => placeRegion(region, prev));
    },
  });

  useEffect(() => {}, [region.startMs, region.endMs]);

  function setMouseSelection(e: MouseEvent) {
    if (!selectedRegionIds.includes(region.id)) {
      if (e.shiftKey) setSelectedRegionIds((prev) => [...prev, region.id]);
      else setSelectedRegionIds([region.id]);
    }
  }

  var className = "pr-region";
  if (isSelected) className += " pr-region--selected";
  const displayedLabel = region.label.slice(0, Math.max(1, Math.floor((width - 20) / 5)));

  return (
    <div
      key={region.id + "_pr"}
      onContextMenuCapture={(e) => setContextMenuOnTimeline(e.nativeEvent, buildPrTimelineCtxOpts(e.nativeEvent, region, allContextMerged), allContextMerged)}
      onMouseDownCapture={(e) => {
        if (e.button !== 0) return;
        if (e.target !== e.currentTarget) return;
        if (isFocusedDisplay) return;
        if (e.detail === 2) {
          createMidiEventAtMouse(e.nativeEvent, region, allContextMerged);
          setSelectedMidiEventsIds([]);
        } else setSelectedMidiEventsIds([]);
        setMouseSelection(e.nativeEvent);
      }}
      className={className}
      style={{ left: left, width: width, top: -20 }}
    >
      {!isFocusedDisplay && (
        <div
          className="pr-region__resizer--left"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            resizeDirection.current = -1;
            mouseDownDragHandler(e.nativeEvent);
          }}
        />
      )}
      {!isFocusedDisplay && (
        <div
          className="pr-region__resizer--right"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            resizeDirection.current = 1;
            mouseDownDragHandler(e.nativeEvent);
          }}
        />
      )}
      <div
        onMouseDown={(e) => {
          if (isFocusedDisplay) return;
          e.preventDefault();
          e.stopPropagation();
          resizeDirection.current = 0;
          mouseDownDragHandler(e.nativeEvent);
        }}
        className={`pr-region__label${isSelected ? " pr-region__label--selected" : ""}`}
      >
        {displayedLabel}_id={region.id}
      </div>
    </div>
  );
}

export default PrRegion;
