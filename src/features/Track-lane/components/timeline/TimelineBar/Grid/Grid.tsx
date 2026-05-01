import { useTrackLaneContext } from "features/Track-lane/context";
import { useSettingsContext } from "contexts/_index";

import "./style.css";
import { useGlobalContextMerged } from "contexts/_index";

function TrGrid() {
  const { playheadMs, timelineMaxScrollMs, timelineLocatorPosMs, pixelsPerMs, rowHeights, trTimelinePanelRef } = useTrackLaneContext();
  const { signature, bpm } = useSettingsContext();
  const { isRecording, recStartMs } = useGlobalContextMerged();

  const msPerBeat = 60000 / bpm;
  const majorEvery = signature[0];

  const timelinePanel = trTimelinePanelRef?.current;
  const scrollLeft = timelinePanel ? timelinePanel.scrollLeft : 0;
  const clientWidth = timelinePanel ? timelinePanel.clientWidth : 1500;
  const w = timelineMaxScrollMs * pixelsPerMs;

  // Calculate visible ms range
  const startMs = scrollLeft / pixelsPerMs;
  const endMs = (scrollLeft + clientWidth) / pixelsPerMs;
  const startBeat = Math.floor(startMs / msPerBeat);
  const endBeat = Math.ceil(endMs / msPerBeat);

  let spacing = 20;
  let labelEvery = 1;
  const pxPerBeat = msPerBeat * pixelsPerMs;
  if (pxPerBeat < spacing) {
    const pxPerBar = msPerBeat * signature[0] * pixelsPerMs;
    if (pxPerBar >= spacing) labelEvery = signature[0];
    else {
      const pxPer4Bars = msPerBeat * signature[0] * 4 * pixelsPerMs;
      if (pxPer4Bars >= spacing) labelEvery = signature[0] * 4;
      else labelEvery = signature[0] * 8;
    }
  }

  const grid = [];
  const maxHeight = rowHeights.reduce((sum, h) => sum + h, 0);

  if (isRecording && playheadMs > 0) {
    const color = recStartMs && recStartMs > playheadMs ? "rgba(255, 255, 255, 0.4)" : "rgba(255,0,0,0.8)";
    const rl = Math.min(recStartMs, playheadMs) * pixelsPerMs;
    const w = Math.max(2, Math.abs(recStartMs - playheadMs) * pixelsPerMs);
    const h = 2;
    grid.push(<div key="tr-rec-div" className="tr-grid__record-range" style={{ position: "absolute", height: h, top: 0, left: rl, backgroundColor: color, width: w }} />);
  }

  if (timelineLocatorPosMs && timelineLocatorPosMs * pixelsPerMs >= 0) {
    grid.push(<div key={"timeline-locator"} className={`tr-grid__line tr-grid__line--timeline-locator`} style={{ left: timelineLocatorPosMs * pixelsPerMs, top: 0, height: maxHeight + 20 }}></div>);
  }

  for (let beat = startBeat - 20; beat <= endBeat + 20; beat++) {
    const ms = beat * msPerBeat;
    const left = ms * pixelsPerMs;
    if (left > w) break;
    if (beat % majorEvery === 0) {
      const showLabel = beat % labelEvery === 0;
      grid.push(
        <div key={"major-" + beat} className="tr-grid__line tr-grid__line--major" style={{ height: maxHeight + 40, left: left }}>
          {showLabel && <div className="tr-grid__line-label">{beat}</div>}
        </div>,
      );
    } else grid.push(<div key={"minor-" + beat} className="tr-grid__line tr-grid__line--minor" style={{ height: maxHeight + 20, left: left }} />);
  }
  return <div className="tr-grid">{grid}</div>;
}

export default TrGrid;
