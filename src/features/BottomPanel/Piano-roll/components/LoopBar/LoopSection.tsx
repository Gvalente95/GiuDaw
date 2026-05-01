import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { useTrackLaneContext } from "features/Track-lane/context";
import { useSettingsContext } from "contexts/_index";
import { setContextMenu } from "shared/ui";

function LoopSection({ handleLoopSectionMouseDown, handleLoopResizerMouseDown }: { handleLoopSectionMouseDown: any; handleLoopResizerMouseDown: any }) {
  const { prPixelsPerMs } = usePianoRollContext();
  const { loopData, loopState, setLoopState } = useTrackLaneContext();
  const { setContextMenuData } = useSettingsContext();
  return (
    <div
      style={{ left: loopData.start * prPixelsPerMs, width: (loopData.end - loopData.start) * prPixelsPerMs }}
      className={`pr-loop-bar__section pr-loop-bar__section--${loopState === true ? "active" : "inactive"}`}
      onMouseDownCapture={(e) => handleLoopSectionMouseDown(e.nativeEvent)}
      onContextMenu={(e) => setContextMenu(e.nativeEvent, [{ label: "Set " + (loopState ? "unactive" : "active"), onUse: () => setLoopState(!loopState) }], setContextMenuData)}
    >
      <div style={{ opacity: loopState === true ? 1 : 0 }} className="pr-loop-bar__resizer pr-loop-bar__resizer--left" onMouseDownCapture={(e) => handleLoopResizerMouseDown("start", e.nativeEvent)} />
      <div style={{ opacity: loopState === true ? 1 : 0 }} className="pr-loop-bar__resizer pr-loop-bar__resizer--right" onMouseDownCapture={(e) => handleLoopResizerMouseDown("end", e.nativeEvent)} />
    </div>
  );
}

export default LoopSection;
