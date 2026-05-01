export function updateSnapValue(setSnapValue: React.Dispatch<React.SetStateAction<number>>, bpm: number, snapBeatFactor: number) {
  setSnapValue((60000 / bpm) * snapBeatFactor);
}

export function SnapedMs(ms: number, snapValue: number): number {
  if (snapValue && snapValue > 0) {
    return Math.round(ms / snapValue) * snapValue;
  }
  return ms;
}

export function MagnetizedMs(ms: number, snapValue: number, pixelsPerMs: number, magnFactor = 0.3) {
  const px = ms * pixelsPerMs;
  const sms = SnapedMs(ms, snapValue);
  const endPx = sms * pixelsPerMs;
  if (Math.abs(px - endPx) < Math.max(2, snapValue * magnFactor * pixelsPerMs)) return sms;
  return ms;
}

export function xToMs(x: number, refElement: React.RefObject<HTMLDivElement | null>, pixelsPerMs: number, snapValue: number, magnFactor = 0.3): number {
  if (!refElement || !refElement.current) {
    console.warn("No Ref in xToMs, returning 0");
    return 0;
  }
  if (pixelsPerMs <= 0) return 0;
  const bounding = refElement.current.getBoundingClientRect();
  const scrollLeft = refElement.current.scrollLeft || 0;
  const px = x - bounding.left + scrollLeft;
  let ms = Math.max(0, px / pixelsPerMs);
  if (!magnFactor) return ms;
  return MagnetizedMs(ms, snapValue, pixelsPerMs, magnFactor);
}
