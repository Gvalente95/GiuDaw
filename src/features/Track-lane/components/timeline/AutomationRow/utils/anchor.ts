import { AnchorPoint } from "models/Automation";

export function collapsePoints(anchorIds: number[], updateAnchors: any) {
  updateAnchors((prev: AnchorPoint[]) =>
    prev.filter((item, idx, arr) => {
      if (idx === 0 || idx === arr.length - 1 || !anchorIds.includes(item.id)) return true;
      const next = arr[idx + 1];
      const prev = arr[idx - 1];
      return !(prev.value === item.value && next.value === item.value);
    }),
  );
}

export function sortAnchors(points: AnchorPoint[]): AnchorPoint[] {
  return [...points].sort((a, b) => a.xNorm - b.xNorm);
}

export function boolifyValue(value: number) {
  return value > 0.5 ? 1 : 0;
}

export function deleteAnchor(anchorId: number, curAnchors: AnchorPoint[], updateAnchors: any) {
  if (anchorId === curAnchors[0].id) return;
  if (anchorId === curAnchors[curAnchors.length - 1].id) return;
  updateAnchors((prev: AnchorPoint[]) => prev.filter((p) => p.id !== anchorId));
}
