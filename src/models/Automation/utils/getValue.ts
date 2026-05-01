import { GlobalContextMerged } from "contexts/Global_Context";
import { Track } from "../../track/type";
import type { Automation, AnchorPoint } from "models/Automation";
import { findTrackAutomation } from "./find";

const VOLUME_CURVE_FACTOR = 4;

function applyVolumeCurve(normValue: number) {
  const t = Math.max(0, Math.min(1, normValue));
  return 1 - Math.pow(1 - t, VOLUME_CURVE_FACTOR);
}

export function calculateAnchorValue(pos: number, width: number, anchors: AnchorPoint[], isBool: boolean) {
  if (!anchors.length) return -1;
  if (anchors.length === 1) return anchors[0].value;

  const posNorm = width > 0 ? pos / width : 0;

  if (pos <= 0) return anchors[0].value;
  if (pos >= width) return anchors[anchors.length - 1].value;

  // Find neighbor anchors around posNorm in a single pass.
  let left = anchors[0];
  let right: AnchorPoint | null = null;
  for (const point of anchors) {
    if (point.xNorm <= posNorm) left = point;
    else {
      right = point;
      break;
    }
  }

  // Bool automations are stepped: keep last value at or before current position.
  if (isBool) return left.value;

  if (!right) return left.value;
  const spanNorm = right.xNorm - left.xNorm;
  if (spanNorm <= 0) return left.value;

  const relNorm = (posNorm - left.xNorm) / spanNorm;
  return left.value + (right.value - left.value) * relNorm;
}

function calculateAnchorValueAtPlayhead(anchors: AnchorPoint[], isBool: boolean, allContext: GlobalContextMerged) {
  const { playheadMs, pixelsPerMs, timelineMaxScrollMs } = allContext;
  return calculateAnchorValue(playheadMs * pixelsPerMs, timelineMaxScrollMs * pixelsPerMs, anchors, isBool);
}

function toNumberIfPossible(v: unknown): number | null {
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return Number(v);
  return null;
}

function getByPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function getTrackOrFxFallbackValue(track: Track, param: string): number {
  // 1) direct track prop
  const direct = toNumberIfPossible((track as Record<string, unknown>)[param]);
  if (direct !== null) return direct;

  // 2) explicit path: effects.0.wet
  const pathValue = toNumberIfPossible(getByPath(track as unknown, param));
  if (pathValue !== null) return pathValue;

  // 3) fx label path: "reverb.wet"
  const [fxLabel, fxParam] = param.split(".");
  if (fxLabel && fxParam) {
    const fx = (track.effectModules as Array<Record<string, unknown>>).find((e) => String(e?.label ?? "").toLowerCase() === fxLabel.toLowerCase());
    const byLabelPath = toNumberIfPossible(fx?.[fxParam]);
    if (byLabelPath !== null) return byLabelPath;
  }

  // 4) flat effect prop name: "wet"
  for (const fx of track.effectModules as Array<Record<string, unknown>>) {
    const v = toNumberIfPossible(fx?.[param]);
    if (v !== null) return v;
  }

  return 0;
}

export function getAutomatizedValue(automation: Automation | undefined, fallBackValue: number, ctx: GlobalContextMerged) {
  if (automation === undefined || !automation.active) return fallBackValue;
  const min = automation.min;
  const max = automation.max;
  const rawNormValue = calculateAnchorValueAtPlayhead(automation.anchors, automation.isBool ? true : false, ctx);
  const normValue = automation.param === "volume" ? applyVolumeCurve(rawNormValue) : rawNormValue;
  const diff = max - min;
  const trueDiff = diff * normValue;
  return min + trueDiff;
}

export function getTrackAutomatizedValue(track: Track, param: string, ctx: GlobalContextMerged): number {
  const autom = findTrackAutomation(track, param, ctx);
  const fallBackValue = getTrackOrFxFallbackValue(track, param);
  if (!autom || !autom.active) return fallBackValue;
  if (autom.isBool) {
    const normValue = calculateAnchorValueAtPlayhead(autom.anchors, autom.isBool, ctx);
    return normValue === 0 ? 0 : 1;
  }
  return getAutomatizedValue(autom, fallBackValue, ctx);
}
