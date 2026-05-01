import { useGlobalContextMerged } from "contexts/_index";
import { setPlayPositionAtMouse } from "utils";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";

import "./style.css";

function PrPlayhead() {
  const allContextMerged = useGlobalContextMerged();
  const { prPixelsPerMs, prTimelineRef, playheadMs } = allContextMerged;
  const left = prPixelsPerMs * playheadMs;

  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: prTimelineRef,
    onMouseMove: (e) => setPlayPositionAtMouse(e, allContextMerged),
  });

  return (
    <div
      onWheel={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        mouseDownDragHandler(e.nativeEvent);
      }}
      className="pr-playhead"
      style={{ left: left }}
    ></div>
  );
}
export default PrPlayhead;
