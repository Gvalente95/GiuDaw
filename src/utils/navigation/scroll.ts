import { GlobalContextMerged } from "contexts/Global_Context";

export function scrollToPosition(ref: any, pos: number, pixelsPerMs: number) {
  const playPosPx = pos * (pixelsPerMs || 1);
  const width = ref.clientWidth;
  const offsetX = width / 2;
  const scrollTo = Math.max(0, playPosPx - offsetX);
  ref.scrollLeft = scrollTo;
}

export function scrollToPlayPosition(context: GlobalContextMerged, playPos: number | null = null, center: boolean = true, offsetToEdge: number = 0) {
  const { lastClickedPanel, playheadMs, trTimelinePanelRef, pixelsPerMs, prPixelsPerMs, prTimelineRef, prPlayheadPosition } = context;
  const isOnPr = lastClickedPanel === "BottomPanel";
  var ctxPlayPosition = isOnPr ? prPlayheadPosition : playheadMs;
  var ctxRef = isOnPr ? prTimelineRef : trTimelinePanelRef;
  var ctxPixelsPerMs = isOnPr ? prPixelsPerMs : pixelsPerMs;
  if (!playPos) playPos = ctxPlayPosition;
  if (!ctxRef?.current) return;

  const timelineEl = ctxRef.current;
  const playPosPx = playPos! * (ctxPixelsPerMs || 1);
  const width = timelineEl.clientWidth;
  const offsetX = center ? width / 2 : playPosPx > timelineEl.scrollLeft ? width - offsetToEdge : offsetToEdge;
  const scrollTo = Math.max(0, playPosPx - offsetX);
  timelineEl.scrollLeft = scrollTo;
}
export function scrollToPlayPositionIfOutOfSight(context: GlobalContextMerged, playPos: number | null = null, center: boolean = true, offsetToEdge: number = 0) {
  const { playheadMs, trTimelinePanelRef, pixelsPerMs, prPixelsPerMs, prTimelineRef, lastClickedPanel, prPlayheadPosition } = context;
  const isOnPr = lastClickedPanel === "BottomPanel";
  var ctxPlayPosition = isOnPr ? prPlayheadPosition : playheadMs;
  var ctxPixelsPerMs = isOnPr ? prPixelsPerMs : pixelsPerMs;
  var ctxRef = isOnPr ? prTimelineRef : trTimelinePanelRef;
  if (!playPos) playPos = ctxPlayPosition;
  if (!ctxRef?.current) return;
  const el = ctxRef.current;
  const scroll = el.scrollLeft;
  const width = el.clientWidth;
  const playScroll = playPos! * (ctxPixelsPerMs || 1);
  if (playScroll < scroll + offsetToEdge || playScroll > scroll + width - offsetToEdge) {
    scrollToPlayPosition(context, playPos, center, offsetToEdge);
  }
}

export function scrollToBothPlayPositions(context: GlobalContextMerged, onlyIfOutOfSight: boolean = false, center: boolean = true, offsetToEdge: number = 0) {
  const { playheadMs, prPlayheadPosition, trTimelinePanelRef, prTimelineRef, pixelsPerMs, prPixelsPerMs } = context;

  function scrollIfOutOfSight(ref: any, pos: number, ppm: number) {
    if (!ref?.current) return;
    const el = ref.current;
    const scroll = el.scrollLeft;
    const width = el.clientWidth;
    const playScroll = pos * (ppm || 1);
    if (onlyIfOutOfSight && playScroll >= scroll + offsetToEdge && playScroll <= scroll + width - offsetToEdge) return;
    const offsetX = center ? width / 2 : playScroll > scroll ? width - offsetToEdge : offsetToEdge;
    el.scrollLeft = Math.max(0, playScroll - offsetX);
  }
  scrollIfOutOfSight(trTimelinePanelRef, playheadMs, pixelsPerMs);
  scrollIfOutOfSight(prTimelineRef, prPlayheadPosition, prPixelsPerMs);
}
