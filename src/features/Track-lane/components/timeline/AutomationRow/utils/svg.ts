import { AnchorPoint, AutomationCurveType } from "models/Automation";
import { clamp } from "utils";
import { sortAnchors } from "./anchor";

export function buildPath(points: AnchorPoint[], width: number, height: number, isBool: boolean, curve?: AutomationCurveType): string {
  if (!points.length || width <= 0 || height <= 0) return "";
  var sorted = sortAnchors(points);
  if (isBool) {
    sorted = sorted.flatMap((item, idx, arr): AnchorPoint[] => {
      const next = arr[idx + 1];
      if (!next) return [item];
      if (next.value === item.value) return [item];
      return [
        item,
        {
          ...item,
          id: item.id + 99999,
          xNorm: next.xNorm,
          value: item.value,
        },
      ];
    });
  }

  let d = "";

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    const x = p.xNorm * width;
    const y = (1 - p.value) * height;

    if (i === 0) {
      d += `M${x.toFixed(2)},${y.toFixed(2)}`;
    } else {
      if (curve && curve !== "linear") {
        const prev = sorted[i - 1];
        const prevX = prev.xNorm * width;
        const prevY = (1 - prev.value) * height;
        const ct = toCurve(x, prevX, y, prevY, curve, .4);
        d += ` C${ct.c1x.toFixed(2)},${ct.c1y.toFixed(2)} ${ct.c2x.toFixed(2)},${ct.c2y.toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)}`;
      } else {
        return sorted
          .map((point, idx) => {
            const x = point.xNorm * width;
            const y = (1 - point.value) * height;
            return `${idx === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
          })
          .join(" ");
      }
    }
  }
  return d;
}

export function toCurve(x: number, prevX: number, y: number, prevY: number, curve: AutomationCurveType, ease: number) {
  let c1x = prevX;
  let c1y = prevY;
  let c2x = x;
  let c2y = y;
  if (curve === "ease-in") {
    c1x = prevX + (x - prevX) * ease;
    c1y = prevY;
  } else if (curve === "ease-out") {
    c2x = x - (x - prevX) * ease;
  } else {
    c1x = prevX + (x - prevX) * ease;
    c2x = x - (x - prevX) * ease;
  }
  return { c1x, c1y, c2x, c2y };
}

export function getSvgLocalPoint(svg: SVGSVGElement, clientX: number, clientY: number, width: number, height: number): { xNorm: number; value: number } | null {
  const ctm = svg.getScreenCTM();
  if (!ctm) return null;

  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const local = point.matrixTransform(ctm.inverse());

  const x = clamp(local.x, 0, width);
  const y = clamp(local.y, 0, height);
  return {
    xNorm: clamp(x / Math.max(1, width), 0, 1),
    value: clamp(1 - y / Math.max(1, height), 0, 1),
  };
}
