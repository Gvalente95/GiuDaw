import { EqAnchorType } from "./type";
export const EQ_FREQ_MAX = 20000;
export const EQ_FREQ_MIN = 20;
export const EQ_DB_LIMIT = 128;

export const EQ_FREQ_STEPS = new Map<number, number>([
  [0, 20],
  [10, 50],
  [20, 100],
  [30, 200],
  [40, 500],
  [50, 1000],
  [65, 2000],
  [80, 5000],
  [90, 10000],
  [100, 20000],
]);

export const EQ_TYPE_TO_COLOR: Record<EqAnchorType, string> = {
  "low-shelf": "red",
  "high-shelf": "blue",
  notch: "green",
  bell: "grey",
};
