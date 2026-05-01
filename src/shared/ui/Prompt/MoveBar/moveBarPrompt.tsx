import { useEffect, useRef } from "react";
import { useGlobalContextMerged } from "contexts/Global_Context";
import { useSettingsContext } from "contexts/Settings_Context";
import { useTrackLaneContext } from "contexts/TrackLane_Context";
import { scrollToPlayPosition } from "utils";

import SimplePrompt from "../Simple/SimplePrompt";

export function MoveBarPrompt() {
  const allContextMerged = useGlobalContextMerged();
  const { moveToBar, setMoveToBar, bpm, signature } = useSettingsContext();
  const { tracklanePanelRef, timelineMaxScrollMs } = useTrackLaneContext();
  const { setPlayheadMs, playheadMs } = allContextMerged;
  const playPosAtStart = useRef(playheadMs);

  const msPerBeat = 60000 / bpm;
  const msPerBar = msPerBeat * signature[0];
  const maxMs = timelineMaxScrollMs;
  let maxBar = Math.floor(maxMs / msPerBar);

  useEffect(() => {
    const trackPanelEl = tracklanePanelRef?.current;
    if (trackPanelEl) {
      trackPanelEl.tabIndex = 0;
    }
    return () => {
      if (trackPanelEl?.focus) trackPanelEl.focus();
    };
  }, [tracklanePanelRef]);

  return (
    <SimplePrompt
      prompt="Move To Bar"
      value={moveToBar !== null && moveToBar !== 0 ? String(moveToBar) : ""}
      onClose={() => {
        setPlayheadMs(playPosAtStart.current);
        scrollToPlayPosition(allContextMerged, playPosAtStart.current);
        setMoveToBar(null);
      }}
      onValidate={(v: string) => {
        if (!/^\d+$/.test(v)) return false;
        const barNum = Number(v);
        return barNum <= maxBar;
      }}
      onChange={(v: string) => {
        const msPerBeat = 60000 / bpm;
        const msPerBar = msPerBeat * signature[0];
        const newPlayPos = Number(v) * msPerBar;
        setPlayheadMs(newPlayPos);
        scrollToPlayPosition(allContextMerged, newPlayPos);
      }}
      onConfirm={(v: string) => {
        setMoveToBar(null);
        allContextMerged.setPendingPlayheadMs(allContextMerged.playheadMs);
      }}
    />
  );
}

export default MoveBarPrompt;
