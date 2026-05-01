import { useGlobalContextMerged } from "contexts/_index";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { setPlayPositionAtMouse } from "utils";
import { useUpdatePlayhead } from "./hooks";

import "./style.css";

function TrPlayhead() {
  const allContextMerged = useGlobalContextMerged();
  const { mouseDownDragHandler } = useDragAutoScroll({
    onMouseMove: (e) => setPlayPositionAtMouse(e, allContextMerged),
  });
  const { height, top, left } = useUpdatePlayhead();
  return <div className={`tr-playhead`} style={{ left, top, height }} onMouseDown={(e) => mouseDownDragHandler(e.nativeEvent)}></div>;
}
export default TrPlayhead;
