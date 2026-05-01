import { useRef, useEffect, useCallback } from "react";
import { GlobalContextMerged } from "contexts/Global_Context";
import { prMouseXToMs, trMouseXToMs } from "utils";

import "./style.css";

export function handleDragExpander(e: MouseEvent & { deltaX: number }, allContextMerged: GlobalContextMerged) {
  const { regions, lastClickedPanel, timelineMaxScrollMs, pixelsPerMs, tracklanePanelRef, setTimelineMaxScrollMs, tmTracksRowContainerRef, prPixelsPerMs, prTimelineRef } = allContextMerged;
  var isPr = lastClickedPanel === "BottomPanel";
  var ctxPxPerMs = isPr ? prPixelsPerMs : pixelsPerMs;
  var ctxPanel = isPr ? prTimelineRef.current : tmTracksRowContainerRef.current;
  var maxMs = regions.length ? regions.reduce((max, region) => Math.max(max, region.endMs - region.truncEnd), 0) : 4000;

  if (!ctxPanel) return;
  if (!tracklanePanelRef.current) return;
  var borderIsSmaller = ctxPanel.getBoundingClientRect().left + timelineMaxScrollMs * ctxPxPerMs < tracklanePanelRef.current.clientWidth - 100;
  if (borderIsSmaller) {
    var mouseX = isPr ? prMouseXToMs(e, allContextMerged) : trMouseXToMs(e, allContextMerged);

    setTimelineMaxScrollMs(Math.max(mouseX, maxMs));
    return;
  }
  const mouseXInPanel = e.clientX >= ctxPanel.clientWidth + 300;
  let push = 0;
  if (mouseXInPanel) push = 200;
  else push = -200;
  setTimelineMaxScrollMs((prev) => {
    if (prev + push <= maxMs) return maxMs;
    if (ctxPanel && ctxPanel) ctxPanel.scrollLeft = prev + push / ctxPxPerMs;
    return prev + push;
  });
}
export function ScrollExpanderHandle({ panel, onDrag }: { panel: any; onDrag: (e: MouseEvent & { deltaX: number }) => void }) {
  const intervalRef = useRef<number | null>(null);
  const lastEventRef = useRef<MouseEvent | null>(null);
  const prevXRef = useRef<number | null>(null);
  const mouseMoveListenerRef = useRef<((e: MouseEvent) => void) | null>(null);

  const runCallback = useCallback(() => {
    if (lastEventRef.current) {
      const prevX = prevXRef.current;
      const currX = lastEventRef.current.clientX;
      const currY = lastEventRef.current.clientY;
      const deltaX = typeof prevX === "number" ? currX - prevX : 0;
      prevXRef.current = currX;
      const eventWithDelta = {
        ...lastEventRef.current,
        clientX: currX,
        clientY: currY,
        deltaX,
      };
      onDrag(eventWithDelta as MouseEvent & { deltaX: number });
    }
  }, [onDrag]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (mouseMoveListenerRef.current) {
        window.removeEventListener("mousemove", mouseMoveListenerRef.current);
        mouseMoveListenerRef.current = null;
      }
    };
  }, []);

  function handleMouseDown(e: React.MouseEvent<HTMLDivElement, MouseEvent>) {
    e.preventDefault();
    e.stopPropagation();
    if (intervalRef.current !== null) return;
    lastEventRef.current = e.nativeEvent;
    prevXRef.current = e.nativeEvent.clientX;
    const eventWithDelta = {
      ...e.nativeEvent,
      clientX: e.nativeEvent.clientX,
      clientY: e.nativeEvent.clientY,
      deltaX: 0,
    };
    onDrag(eventWithDelta as MouseEvent & { deltaX: number });
    intervalRef.current = window.setInterval(runCallback, 5);
    // Listen globally for mousemove to update lastEventRef
    const mouseMoveListener = (evt: MouseEvent) => {
      lastEventRef.current = evt;
    };
    mouseMoveListenerRef.current = mouseMoveListener;
    window.addEventListener("mousemove", mouseMoveListener);
    function handleMouseUp() {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (mouseMoveListenerRef.current) {
        window.removeEventListener("mousemove", mouseMoveListenerRef.current);
        mouseMoveListenerRef.current = null;
      }
      window.removeEventListener("mouseup", handleMouseUp);
      prevXRef.current = null;
    }
    window.addEventListener("mouseup", handleMouseUp);
  }

  return (
    <div className="ui-scroll-expander" onMouseDown={handleMouseDown}>
      <div className="ui-scroll-expander__bar">
        <div className="ui-scroll-expander__triangle" />
      </div>
    </div>
  );
}

export default ScrollExpanderHandle;
