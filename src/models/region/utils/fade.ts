import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";

import { getRegionEndMs, getRegionStartMs, getRegionWidthMs } from "models/region/utils";
import { clamp } from "utils";

function getUpdatedFadeRegion(r: Region, side: "left" | "right", newFadeAmount?: number, newCurveFactor?: number) {
  if (newFadeAmount) {
    var w = getRegionWidthMs(r);
    if (side === "left") newFadeAmount = clamp(newFadeAmount, 0, w - r.rightFade.amountMs - 40);
    else newFadeAmount = clamp(newFadeAmount, 0, w - r.leftFade.amountMs - 40);
  }
  if (newCurveFactor) newCurveFactor = clamp(newCurveFactor, 0, 1);

  if (side === "left") return { ...r, leftFade: { ...r.leftFade, curveFactor: newCurveFactor ?? r.leftFade.curveFactor, amountMs: newFadeAmount ?? r.leftFade.amountMs } };
  else return { ...r, rightFade: { ...r.rightFade, curveFactor: newCurveFactor ?? r.rightFade.curveFactor, amountMs: newFadeAmount ?? r.rightFade.amountMs } };
}

export function setRegionFade(region: Region, side: "left" | "right", ctx: GlobalContextMerged, newFadeAmount?: number, newCurveFactor?: number, applyToSelected?: boolean, asDelta = true) {
  ctx.setRegions((prev) =>
    prev.map((r) => {
      if (r.id === region.id) return getUpdatedFadeRegion(r, side, newFadeAmount, newCurveFactor);
      if (applyToSelected && ctx.selectedRegionIds.includes(r.id)) {
        return getUpdatedFadeRegion(r, side, newFadeAmount, newCurveFactor);
      }
      return r;
    }),
  );
}

export function getFadeValue(r: Region, playPosition: number): number {
  const tStart = getRegionStartMs(r);
  const tEnd = getRegionEndMs(r);
  if (playPosition < tStart || playPosition > tEnd) return 1;
  const relX = tEnd - tStart;
  const pointInCurve = playPosition - tStart;

  function applyCurve(x: number, curve: number, isFadeIn: boolean) {
    const c = curve;
    const exp = 2 * (1 - c) + 0.5 * c;
    return Math.pow(x, exp);
  }

  if (r.leftFade.amountMs > 0 && pointInCurve < r.leftFade.amountMs) {
    const normalizedAmount = pointInCurve / r.leftFade.amountMs;
    const curve = r.leftFade.curveFactor;
    return applyCurve(normalizedAmount, curve, true);
  } else if (r.rightFade.amountMs > 0 && pointInCurve > relX - r.rightFade.amountMs) {
    const normalizedAmount = (relX - pointInCurve) / r.rightFade.amountMs;
    const curve = r.rightFade.curveFactor;
    return applyCurve(normalizedAmount, curve, false);
  }
  return 1;
}

export function applyFade(r: Region, playPosition: number, volume: number): number {
  const minDb = -46;
  const maxDb = volume;
  const factor = getFadeValue(r, playPosition);
  return minDb + factor * (maxDb - minDb);
}
