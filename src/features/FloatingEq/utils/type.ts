export type EqAnchorType = "notch" | "bell" | "high-shelf" | "low-shelf";
export const EQ_ANCHOR_TYPES: EqAnchorType[] = ["notch", "bell", "high-shelf", "low-shelf"];

export type EqAnchor = {
  frequency: number;
  gainDb: number;
  bandwidth: number;
  type: EqAnchorType;
  isDynamic?: boolean;
  id: number;
};

export type EqPoint = { type: EqAnchorType; x: number; y: number; id: number; xHalfSpan?: number };

export const RESOLUTION_OPTIONS = [256, 512, 1024, 2048, 4096];
