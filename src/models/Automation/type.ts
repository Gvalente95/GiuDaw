export type AnchorPoint = {
  id: number;
  xNorm: number;
  value: number;
};

export type AutomationCurveType = "none" | "linear" | "ease-in" | "ease-out" | "ease-in-out";
export const AutomationCurveTypes: AutomationCurveType[] = ["linear", "ease-in", "ease-out", "ease-in-out"];

export type Automation = {
  param: string;
  anchors: AnchorPoint[];
  min: number;
  max: number;
  active: boolean;
  color?: string;
  isBool?: boolean;
  curve?: AutomationCurveType;
};

export type AnchorSelBox = {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};
