import { clamp } from "utils";

function scale(val: number, f0: number, f1: number, t0: number, t1: number) {
  return ((val - f0) * (t1 - t0)) / (f1 - f0) + t0;
}

const LOG_CURVE_FACTOR = 3;

export function toCurvedValueFromLinear(linearValue: number, minValue: number, maxValue: number) {
  if (maxValue === minValue) return linearValue;
  const t = clamp((linearValue - minValue) / (maxValue - minValue), 0, 1);
  const curvedT = 1 - Math.pow(1 - t, LOG_CURVE_FACTOR);
  return scale(curvedT, 0, 1, minValue, maxValue);
}

export function toLinearValueFromCurved(curvedValue: number, minValue: number, maxValue: number) {
  if (maxValue === minValue) return curvedValue;
  const curvedT = clamp((curvedValue - minValue) / (maxValue - minValue), 0, 1);
  const t = 1 - Math.pow(1 - curvedT, 1 / LOG_CURVE_FACTOR);
  return scale(t, 0, 1, minValue, maxValue);
}

const dragCursorClassName = "slider-drag-cursor";
export function setGlobalDragCursor(active: boolean) {
  document.body.classList.toggle(dragCursorClassName, active);
}
