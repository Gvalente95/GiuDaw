import { useRef } from "react";

import { useGlobalContextMerged, useTrackLaneContext, useSettingsContext } from "contexts/_index";

import ScrollExpanderHandle, { handleDragExpander } from "shared/ui/Containers/ScrollExpanderHandle/ScrollExpanderHandle";
import { setContextMenuOnTimeline } from "shared/ui";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { setPlayPositionAtMouse } from "utils/mouse";

import TrGrid from "./Grid/Grid";
import { TrMarker } from "./Marker/Marker";
import { getMarkerOptions } from "shared/contextMenuOptions/settinsCtx";

import "./style.css";

function TrTimelineBar() {
  const allContextMerged = useGlobalContextMerged();
  const { timelineMaxScrollMs, pixelsPerMs, trTimelinePanelRef } = useTrackLaneContext();
  const { markers } = useSettingsContext();
  const allContextMergedRef = useRef(allContextMerged);
  allContextMergedRef.current = allContextMerged;
  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: trTimelinePanelRef,
    onMouseDown: (e) => setPlayPositionAtMouse(e, allContextMerged),
    onMouseMove: (e) => setPlayPositionAtMouse(e, allContextMerged),
  });

  var width = timelineMaxScrollMs * pixelsPerMs;

  return (
    <div
      className="tr-timeline-bar"
      style={{ width: width, cursor: "crosshair" }}
      onContextMenu={(e) => setContextMenuOnTimeline(e.nativeEvent, getMarkerOptions(e.nativeEvent, allContextMerged), allContextMerged)}
      onMouseDown={(e) => {
        if (e.button === 0) {
          e.preventDefault();
          e.stopPropagation();
          mouseDownDragHandler(e.nativeEvent);
        }
      }}
    >
      {markers.map((m) => (
        <TrMarker marker={m} />
      ))}
      <TrGrid />
      <ScrollExpanderHandle panel={trTimelinePanelRef} onDrag={(e: MouseEvent & { deltaX: number }) => handleDragExpander(e, allContextMergedRef.current)} />
    </div>
  );
}

export default TrTimelineBar;
