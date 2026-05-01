import { ContextMenuOption, ctxOptionsParent, ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { EQ_ANCHOR_TYPES, EqAnchor, EqAnchorType, EqPoint } from "./type";
import { EQ_DB_LIMIT, EQ_FREQ_STEPS } from "./const";
import { clamp } from "utils";

type EqInterpolationMode = "linear" | "log";

const EQ_FREQ_STEP_POINTS = Array.from(EQ_FREQ_STEPS.entries()).sort((a, b) => a[0] - b[0]);

function interpolateStepValue(start: number, end: number, t: number) {
  return start * Math.pow(end / start, t);
}

function uninterpolateStepValue(start: number, end: number, value: number) {
  if (start > 0 && end > 0) {
    const ratio = end / start;
    if (ratio <= 0 || ratio === 1) return 0;
    return Math.log(value / start) / Math.log(ratio);
  }
  const span = end - start;
  if (span === 0) return 0;
  return (value - start) / span;
}

export function xPercToEqFreq(xPerc: number) {
  const percent = clamp(xPerc, 0, 100);
  if (EQ_FREQ_STEP_POINTS.length === 0) return 0;
  if (EQ_FREQ_STEP_POINTS.length === 1) return EQ_FREQ_STEP_POINTS[0][1];

  for (let i = 0; i < EQ_FREQ_STEP_POINTS.length - 1; i++) {
    const [x0, f0] = EQ_FREQ_STEP_POINTS[i];
    const [x1, f1] = EQ_FREQ_STEP_POINTS[i + 1];
    if (percent <= x1) {
      const t = x1 === x0 ? 0 : (percent - x0) / (x1 - x0);
      return interpolateStepValue(f0, f1, clamp(t, 0, 1));
    }
  }

  return EQ_FREQ_STEP_POINTS[EQ_FREQ_STEP_POINTS.length - 1][1];
}

export function eqFreqToXPerc(frequency: number, mode: EqInterpolationMode = "log") {
  if (EQ_FREQ_STEP_POINTS.length === 0) return 0;
  if (EQ_FREQ_STEP_POINTS.length === 1) return EQ_FREQ_STEP_POINTS[0][0];

  const minFreq = EQ_FREQ_STEP_POINTS[0][1];
  const maxFreq = EQ_FREQ_STEP_POINTS[EQ_FREQ_STEP_POINTS.length - 1][1];
  const freq = clamp(frequency, minFreq, maxFreq);

  for (let i = 0; i < EQ_FREQ_STEP_POINTS.length - 1; i++) {
    const [x0, f0] = EQ_FREQ_STEP_POINTS[i];
    const [x1, f1] = EQ_FREQ_STEP_POINTS[i + 1];
    if (freq <= f1) {
      const t = clamp(uninterpolateStepValue(f0, f1, freq), 0, 1);
      return x0 + (x1 - x0) * t;
    }
  }
  return EQ_FREQ_STEP_POINTS[EQ_FREQ_STEP_POINTS.length - 1][0];
}

export function xToEqFreq(x: number, ref: React.RefObject<HTMLDivElement | null>) {
  const rect = ref.current?.getBoundingClientRect();
  if (!rect) return 0;
  const w = rect.width;
  const left = rect.left;
  const xPerc = clamp(((x - left) / w) * 100, 0, 100);
  return xPercToEqFreq(xPerc);
}

export function yToEqGain(y: number, ref: React.RefObject<HTMLDivElement | null>) {
  const rect = ref.current?.getBoundingClientRect();
  if (!rect) return 0;
  const h = rect.height;
  const top = rect.top + 20;
  return 1 - ((y - top) / h) * 2;
}

export function yPercToEqDebAmount(yPerc: number) {
  return -EQ_DB_LIMIT + (yPerc / 100) * EQ_DB_LIMIT * 2;
}

export function getEqAnchorCtxOptions(id: number, anchors: EqAnchor[], updater: (anchors: EqAnchor[]) => void): ContextMenuOption[] {
  const options: ContextMenuOption[] = [];

  const anchor = anchors.find((a) => a.id === id);
  if (!anchor) return [];
  const VALID_ANCHOR_TYPES = getValidAnchorTypes(anchors);

  options.push(
    ctxOptionsParent(
      "Set Type",
      VALID_ANCHOR_TYPES.map((type) =>
        ctxSimpleOption(type, () => {
          updater(anchors.map((a) => (a.id === id ? { ...a, type } : a)));
        }),
      ),
    ),
  );
  options.push(ctxSimpleOption("Remove", () => updater(anchors.filter((a) => a.id !== anchor.id))));
  return options;
}

export const getNormalizedEqPoints = (anchors: EqAnchor[]) => {
  const points: EqPoint[] = anchors.map((anchor) => {
    const freqNormalized = clamp(eqFreqToXPerc(anchor.frequency) / 100, 0, 1);
    const dbGainNormalized = clamp(anchor.gainDb, -0.8, 0.8);
    const y = 50 - dbGainNormalized * 50;
    return { type: anchor.type, x: freqNormalized * 100, y, id: anchor.id };
  });
  return points;
};

export function getValidAnchorTypes(anchors: EqAnchor[]): EqAnchorType[] {
  const hasLowShelf = anchors.findIndex((a) => a.type === "low-shelf") !== -1;
  const hasHighShelf = anchors.findIndex((a) => a.type === "high-shelf") !== -1;

  const anchorTypes: EqAnchorType[] = ["notch", "bell"];
  if (!hasLowShelf) anchorTypes.push("low-shelf");
  if (!hasHighShelf) anchorTypes.push("high-shelf");
  return anchorTypes;
}
