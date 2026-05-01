import { useGlobalContextMerged } from "contexts/_index";

import "./style.css";

function DebugCenterLine({ isPianoRoll = false }: { isPianoRoll?: boolean }) {
  const { prRowContainer, prPixelsPerMs, trTimelinePanelRef, pixelsPerMs, bpm } = useGlobalContextMerged();

  const timeline = isPianoRoll ? prRowContainer.current : trTimelinePanelRef.current;
  if (!timeline) return null;

  const pxPerMs = isPianoRoll ? prPixelsPerMs : pixelsPerMs;
  const rect = timeline.getBoundingClientRect();
  const leftPos = rect.left + rect.width / 2;
  const top = rect.top + 40;
  const height = rect.height;
  const centerXInTimeline = timeline.scrollLeft + rect.width / 2;
  const leftMs = centerXInTimeline / pxPerMs;
  const msPerBeat = 60000 / bpm;
  const closestBeat = Math.round(leftMs / msPerBeat);

  return (
    <div className="ui-debugger--center-line" style={{ height, left: leftPos, top }}>
      {`${leftMs.toFixed(4)}ms ${(leftMs / 1000).toFixed(1)}s Beat: ${closestBeat}`}
    </div>
  );
}

export default DebugCenterLine;
