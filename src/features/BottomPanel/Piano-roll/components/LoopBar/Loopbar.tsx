import { useTrackLaneContext } from "features/Track-lane/context";
import { useSettingsContext } from "contexts/_index";
import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { setContextMenu } from "shared/ui";

import { useLoopResizer } from "./hooks";
import LoopSection from "./LoopSection";

import "./style.css";

function PrTimelineLoopBar() {
  const { loopData } = useTrackLaneContext();
  const { setContextMenuData } = useSettingsContext();
  const { prPixelsPerMs } = usePianoRollContext();
  const { timelineMaxScrollMs } = useTrackLaneContext();
  const { handleLoopBarMouseDown, handleLoopResizerMouseDown, handleLoopSectionMouseDown } = useLoopResizer();

  const timelineWidth = timelineMaxScrollMs * prPixelsPerMs;

  return (
    <div
      style={{ width: timelineWidth }}
      onContextMenu={(e) => setContextMenu(e.nativeEvent, [{ label: "Add Locator", onUse: () => {} }], setContextMenuData)}
      onMouseDown={(e) => handleLoopBarMouseDown(e.nativeEvent)}
      className="pr-loop-bar"
    >
      {loopData && <LoopSection handleLoopResizerMouseDown={handleLoopResizerMouseDown} handleLoopSectionMouseDown={handleLoopSectionMouseDown} />}
    </div>
  );
}

export default PrTimelineLoopBar;
