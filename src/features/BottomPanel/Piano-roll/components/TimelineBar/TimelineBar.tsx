import { useGlobalContextMerged } from "contexts/_index";
import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import ScrollExpanderHandle, { handleDragExpander } from "shared/ui/Containers/ScrollExpanderHandle/ScrollExpanderHandle";
import { setPlayPositionAtMouse } from "utils";

import "./style.css";

function PrTimelineBar() {
  const allContextMerged = useGlobalContextMerged();
  const { timelineMaxScrollMs, prPixelsPerMs } = allContextMerged;
  const { prTimelineRef } = usePianoRollContext();
  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: prTimelineRef,
    onMouseDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      setPlayPositionAtMouse(e, allContextMerged);
    },
    onMouseMove: (e) => {
      setPlayPositionAtMouse(e, allContextMerged);
    },
  });
  const w = timelineMaxScrollMs * prPixelsPerMs;

  return (
    <div className="pr-timeline-bar" style={{ width: w }} onMouseDownCapture={(e) => mouseDownDragHandler(e.nativeEvent)}>
      <ScrollExpanderHandle panel={prTimelineRef} onDrag={(e: any) => handleDragExpander(e, allContextMerged)} />
    </div>
  );
}

export default PrTimelineBar;
