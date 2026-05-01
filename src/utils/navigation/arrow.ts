import { GlobalContextMerged } from "contexts/Global_Context";
import { Region } from "models/region/type";
import { placePlayheadAtMs } from "./movePlayhead";
import { clamp } from "utils/math";

export function onArrow(event: KeyboardEvent, context: GlobalContextMerged) {
  const { lastClickedPanel, BottomPanelCurrent } = context;
  const x = (event.key === "ArrowRight" ? 1 : 0) - (event.key === "ArrowLeft" ? 1 : 0);
  const y = (event.key === "ArrowDown" ? 1 : 0) - (event.key === "ArrowUp" ? 1 : 0);

  function moveTrackSelection(dir: number) {
    if (!dir) return;

    const { selectedTracksIndexes, setSelectedRegionIds, setSelectedTracksIndexes, tracks, regions, trackSelectionAnchor, setTrackSelectionAnchor } = context;

    if (!selectedTracksIndexes.length) return;

    const sorted = [...new Set(selectedTracksIndexes)].sort((a, b) => a - b);
    const minSel = sorted[0];
    const maxSel = sorted[sorted.length - 1];

    const getRange = (start: number, end: number) => {
      const from = Math.min(start, end);
      const to = Math.max(start, end);
      return Array.from({ length: to - from + 1 }, (_, i) => from + i);
    };

    if (event.shiftKey) {
      const anchor = trackSelectionAnchor ?? (dir > 0 ? minSel : maxSel);

      const focus = anchor <= minSel ? maxSel : minSel;

      const newFocus = focus + dir;
      if (newFocus > tracks.length) {
      }
      const clampedNewFocus = clamp(newFocus, 0, tracks.length - 1);
      const newSelected = getRange(anchor, clampedNewFocus);

      setTrackSelectionAnchor(anchor);
      setSelectedTracksIndexes(newSelected);
      setSelectedRegionIds(regions.filter((r: Region) => newSelected.includes(r.trackIndex)).map((r: Region) => r.id));
    } else {
      const selIdx = dir < 0 ? Math.max(0, minSel - 1) : Math.min(tracks.length - 1, maxSel + 1);

      setTrackSelectionAnchor(selIdx);
      setSelectedTracksIndexes([selIdx]);
      setSelectedRegionIds(regions.filter((r: Region) => r.trackIndex === selIdx).map((r: Region) => r.id));
    }
  }
  if (lastClickedPanel === "RightPanel") {
    const { setSelectedFileIndex, files } = context;
    if (y > 0) setSelectedFileIndex((i: number) => Math.max(0, i - 1));
    else if (y < 0) setSelectedFileIndex((i: number) => Math.min(files.length - 1, i + 1));
  } else if (lastClickedPanel === "BottomPanel" && BottomPanelCurrent === "mixer") moveTrackSelection(x);
  else if (y !== 0) moveTrackSelection(y);
  else {
    const { snapValue, playheadMs, pixelsPerMs, signature, isPaused } = context;
    const pixelStep = snapValue * (!isPaused && x < 0 ? 2 : 1) * pixelsPerMs;
    var totalStep = (x * pixelStep) / pixelsPerMs;
    if (event.shiftKey) totalStep *= signature[0];
    const newP = Math.max(0, playheadMs + totalStep);
    placePlayheadAtMs(context, newP);
  }
}
