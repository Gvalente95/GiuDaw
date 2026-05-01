import { Dispatch, SetStateAction } from "react";
import type { EqAnchor } from "./type";

export function removeEqAnchor(anchorId: number, anchors: EqAnchor[], updater: (anchors: EqAnchor[]) => void) {
  updater(anchors.filter((a) => a.id !== anchorId));
}

export function removeEqAnchors(anchorIds: number[], anchors: EqAnchor[], updater: (anchors: EqAnchor[]) => void) {
  updater(anchors.filter((a) => !anchorIds.includes(a.id)));
}
