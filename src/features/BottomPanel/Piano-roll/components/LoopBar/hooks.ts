import { useRef, useEffect } from "react";
import { useTrackLaneContext } from "features/Track-lane/context";
import { prMouseXToMs } from "utils";
import { useGlobalContextMerged } from "contexts/_index";

export function useLoopResizer() {
  const allContextMerged = useGlobalContextMerged();
  const { loopData, loopState, setLoopData, setLoopState } = useTrackLaneContext();

  const dragEdgeRef = useRef("");
  const dragOffsetRef = useRef(0);
  const loopDataRef = useRef(loopData);
  const loopStateRef = useRef(loopState);
  useEffect(() => {
    loopDataRef.current = loopData;
  }, [loopData]);
  useEffect(() => {
    loopStateRef.current = loopState;
  }, [loopState]);
  function handleLoopResizerMouseDown(edge: string, e: MouseEvent) {
    e.stopPropagation();
    dragEdgeRef.current = edge;
    window.addEventListener("mousemove", handleLoopResizerMouseMove);
    window.addEventListener("mouseup", handleLoopResizerMouseUp);
  }

  function handleLoopBarMouseDown(e: MouseEvent) {
    if (e.button !== 0) return;
    var ms = prMouseXToMs(e, allContextMerged);
    const w = loopData ? loopData.end - loopData.start : 1000;
    var start = ms;
    var end = ms + w;
    if (loopData) {
      if (Math.abs(loopData.start - ms) < Math.abs(loopData.end - ms)) {
        end = ms;
        start = ms - w;
      }
      loopData.start = start;
      loopData.end = end;
    }
    setLoopData({ start: start, end: end });
    handleLoopResizerMouseDown("move", e);
  }

  function handleLoopSectionMouseDown(e: MouseEvent) {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (e.detail === 2) {
      setLoopState(!loopState);
      return;
    }
    setLoopState(true);
    dragEdgeRef.current = "move";
    const ms = prMouseXToMs(e, allContextMerged);
    dragOffsetRef.current = ms - loopData.start;
    window.addEventListener("mousemove", handleLoopResizerMouseMove);
    window.addEventListener("mouseup", handleLoopResizerMouseUp);
  }
  function handleLoopResizerMouseUp() {
    dragEdgeRef.current = "";
    document.body.style.cursor = "default";
    window.removeEventListener("mousemove", handleLoopResizerMouseMove);
    window.removeEventListener("mouseup", handleLoopResizerMouseUp);
  }
  function handleLoopResizerMouseMove(e: MouseEvent) {
    if (!dragEdgeRef.current || !loopData) return;

    var ms = prMouseXToMs(e, allContextMerged);
    let { start, end } = loopData;
    if (dragEdgeRef.current === "start") {
      if (ms > end) {
        // Crossed over: swap and continue dragging end
        setLoopData({ start: ms - 10, end: ms });
        dragEdgeRef.current = "end";
      } else if (ms !== end) {
        setLoopData({ start: ms, end });
      }
    } else if (dragEdgeRef.current === "end") {
      if (ms < start) {
        // Crossed over: swap and continue dragging start
        setLoopData({ start: ms, end: ms + 10 });
        dragEdgeRef.current = "start";
      } else if (ms !== start) {
        setLoopData({ start, end: ms });
      }
    } else if (dragEdgeRef.current === "move") {
      const loopLength = end - start;
      let newStart = ms - dragOffsetRef.current;
      let newEnd = newStart + loopLength;
      if (newStart < 0) {
        newStart = 0;
        newEnd = loopLength;
      }
      setLoopData({ start: newStart, end: newEnd });
      document.body.style.cursor = dragEdgeRef.current === "move" ? "grabbing" : "grab";
    }
  }
  return { handleLoopResizerMouseDown, handleLoopResizerMouseMove, handleLoopResizerMouseUp, handleLoopBarMouseDown, handleLoopSectionMouseDown };
}
