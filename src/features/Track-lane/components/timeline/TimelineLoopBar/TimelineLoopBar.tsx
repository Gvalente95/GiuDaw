import { useRef } from "react";
import { GlobalContextMerged, useGlobalContextMerged } from "contexts/_index";
import { useTrackLaneContext } from "features/Track-lane/context";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { placePlayheadAtMs, trMouseXToMs } from "utils";
import { setContextMenuOnTimeline } from "shared/ui";

import "./style.css";
import { getMarkerOptions } from "shared/contextMenuOptions/settinsCtx";
import { ctxSimpleOption } from "shared/ui/Containers/ContextMenu";

function TrTimelineLoopBar() {
    const allContextMerged = useGlobalContextMerged();
    const { timelineMaxScrollMs, pixelsPerMs, loopState, setLoopState, loopData, setLoopData } =
        useTrackLaneContext();
    const sectionRef = useRef(null);
    const hasDragged = useRef(false);

    const { mouseDownDragHandler, isDragging } = useDragAutoScroll({
        panelRef: sectionRef,
        onMouseDown: (e: MouseEvent) => handleLoopSectionMouseDown(e),
        onMouseMove: (e: MouseEvent) => handleLoopResizerMouseMove(e),
        onMouseUp: () => handleLoopResizerMouseUp(),
    });
    const dragEdgeRef = useRef("");
    const dragOffsetRef = useRef(0);
    const tw = timelineMaxScrollMs * pixelsPerMs;

    // --- Loop Resizer Drag Logic ---
    function handleLoopResizerMouseDown(edge: string, e: MouseEvent) {
        e.stopPropagation();
        dragEdgeRef.current = edge;
        window.addEventListener("mousemove", handleLoopResizerMouseMove);
        window.addEventListener("mouseup", handleLoopResizerMouseUp);
    }
    function handleLoopSectionMouseDown(e: MouseEvent) {
        if (e.button !== 0) return;
        hasDragged.current = false;
        e.stopPropagation();
        dragEdgeRef.current = "move";
        const ms = trMouseXToMs(e, allContextMerged);
        dragOffsetRef.current = ms - loopData.start;
        window.addEventListener("mousemove", handleLoopResizerMouseMove);
        window.addEventListener("mouseup", handleLoopResizerMouseUp);
    }
    function handleLoopResizerMouseUp() {
        if (!hasDragged.current && dragEdgeRef.current === "move") setLoopState((prev) => !prev);
        dragEdgeRef.current = "";
        document.body.style.cursor = "default";
        window.removeEventListener("mousemove", handleLoopResizerMouseMove);
        window.removeEventListener("mouseup", handleLoopResizerMouseUp);
    }
    function handleLoopResizerMouseMove(e: MouseEvent) {
        if (!dragEdgeRef.current || !loopData) return;

        var ms = trMouseXToMs(e, allContextMerged);
        ms = Math.min(ms, timelineMaxScrollMs);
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
            hasDragged.current = true;
            const loopLength = end - start;
            let newStart = Math.min(ms - dragOffsetRef.current, timelineMaxScrollMs - loopLength);
            let newEnd = newStart + loopLength;
            if (newStart < 0) {
                newStart = 0;
                newEnd = loopLength;
            }
            setLoopData({ start: newStart, end: newEnd });
            document.body.style.cursor = dragEdgeRef.current === "move" ? "grabbing" : "grab";
        }
    }

    let loopSectionStyle = {};
    if (loopData) {
        const left = loopData.start * pixelsPerMs;
        const width = (loopData.end - loopData.start) * pixelsPerMs;
        loopSectionStyle = {
            position: "absolute",
            left: left,
            width: width,
            top: 0,
            bottom: 0,
        };
    }
    return (
        <div
            onContextMenu={(e) =>
                setContextMenuOnTimeline(
                    e.nativeEvent,
                    getMarkerOptions(e.nativeEvent, allContextMerged),
                    allContextMerged,
                )
            }
            onMouseDown={(e) => {
                if (e.button !== 0) return;
                var ms = trMouseXToMs(e.nativeEvent, allContextMerged);
                const w = loopData ? loopData.end - loopData.start : 1000;
                var start = ms;
                var end = ms + w;
                setLoopData({ start: start, end: end });
                handleLoopResizerMouseDown("move", e.nativeEvent);
            }}
            className="tr-timeline-loop-bar"
            style={{ pointerEvents: "all", position: "relative", width: tw }}
        >
            {loopData && (
                <div
                    ref={sectionRef}
                    style={loopSectionStyle}
                    className={`tr-timeline-loop-bar__section${loopState === true ? "" : "--disabled"} ${isDragging ? " tr-timeline-loop-bar__section--dragged" : ""}`}
                    onMouseDownCapture={(e) => mouseDownDragHandler(e.nativeEvent)}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setContextMenuOnTimeline(
                            e.nativeEvent,
                            getTrLoopBarOptions(allContextMerged),
                            allContextMerged,
                        );
                    }}
                >
                    {(dragEdgeRef.current === "move" || dragEdgeRef.current === "start") && (
                        <div className="section-drag-line"></div>
                    )}
                    {(dragEdgeRef.current === "move" || dragEdgeRef.current === "end") && (
                        <div style={{ right: 0 }} className="section-drag-line"></div>
                    )}

                    <div
                        style={{ opacity: loopState === true ? 1 : 0 }}
                        className="tr-timeline-loop-bar__resizer--left"
                        onMouseDownCapture={(e) =>
                            handleLoopResizerMouseDown("start", e.nativeEvent)
                        }
                    />
                    <div
                        style={{ opacity: loopState === true ? 1 : 0 }}
                        className="tr-timeline-loop-bar__resizer--right"
                        onMouseDownCapture={(e) => handleLoopResizerMouseDown("end", e.nativeEvent)}
                    />
                </div>
            )}
        </div>
    );
}

export default TrTimelineLoopBar;

export function getTrLoopBarOptions(ctx: GlobalContextMerged) {
    const { loopState, loopData, setLoopState } = ctx;
    const options = [];
    options.push(
        ctxSimpleOption("Set Playhead At Start", () => placePlayheadAtMs(ctx, loopData.start)),
    );
    options.push(
        ctxSimpleOption("Set Playhead At End", () => placePlayheadAtMs(ctx, loopData.end)),
    );
    options.push(
        ctxSimpleOption("Set " + (loopState ? "unactive" : "active"), () =>
            setLoopState(!loopState),
        ),
    );
    return options;
}
