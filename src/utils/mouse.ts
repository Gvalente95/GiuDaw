import { GlobalContextMerged } from "contexts/_index";
import { xToMs } from "./time";

export function mouseXToMs(mouseEvent: MouseEvent, refElement: React.RefObject<HTMLDivElement | null>, pixelsPerMs: number, snapValue: number, magnFactor: number): number {
  return xToMs(mouseEvent.clientX, refElement, pixelsPerMs, snapValue, magnFactor);
}

export function prMouseXToMs(e: MouseEvent, ctx: GlobalContextMerged, snappable = true): number {
  const magnFactor = !snappable ? 0 : e.shiftKey ? 1 : ctx.snapStrength;
  return mouseXToMs(e, ctx.prTimelineRef, ctx.prPixelsPerMs, ctx.prSnapValue, magnFactor);
}

export function trMouseXToMs(e: MouseEvent, ctx: GlobalContextMerged, snappable = true): number {
  const magnFactor = !snappable ? 0 : e.shiftKey ? 1 : ctx.snapStrength;
  return mouseXToMs(e, ctx.tmTracksRowContainerRef, ctx.pixelsPerMs, ctx.snapValue, magnFactor);
}

export function setPlayPositionAtMouse(e: MouseEvent, context: GlobalContextMerged) {
  const { readFromCycleActive, setPendingPlayheadMs, setPlayheadMs, lastClickedPanel, timelineMaxScrollMs } = context;
  if (context.isRecording) return;
  var ms;
  if (lastClickedPanel === "BottomPanel") ms = prMouseXToMs(e, context);
  else ms = trMouseXToMs(e, context);
  if (readFromCycleActive) setPendingPlayheadMs(ms);
  setPlayheadMs(Math.min(ms, timelineMaxScrollMs));
}

export function getHoverTrackIndex(mouseY: number, ctx: GlobalContextMerged, includedIndexes: number[] = []): number {
  const { tmTracksRowContainerRef, rowHeights, defaultRowHeight } = ctx;
  if (!tmTracksRowContainerRef.current) return -1;
  const bounding = tmTracksRowContainerRef.current.getBoundingClientRect();
  const y = mouseY - bounding.top;
  const included = new Set(includedIndexes);
  let acc = 0;
  let idx = -1;
  for (let i = 0; i < rowHeights.length; i++) {
    if (includedIndexes.length && !included.has(i)) continue;
    const h = rowHeights[i] ?? defaultRowHeight;
    if (y < acc + h) {
      idx = i;
      break;
    }
    acc += h;
  }
  return idx;
}
