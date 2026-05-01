import { EqAnchor, EqAnchorType } from "./type";
import { xToEqFreq, yToEqGain } from "./get";
import { clamp } from "utils";
import { EQ_FREQ_MAX, EQ_FREQ_MIN } from "./const";

let idGenerator = 0;
export function generateAnchorId() {
  return idGenerator++;
}
export function eqPointAtMouse(e: MouseEvent, ref: React.RefObject<HTMLDivElement | null>, anchors: EqAnchor[]): EqAnchor {
  const frequency = xToEqFreq(e.clientX, ref);
  const gainDb = yToEqGain(e.clientY, ref);
  const hasLowShelf = anchors.find((anchor) => anchor.type === "low-shelf");
  const hasHighShelf = anchors.find((anchor) => anchor.type === "high-shelf");
  const type = frequency < 400 && !hasLowShelf ? "low-shelf" : frequency > 3000 && !hasHighShelf ? "high-shelf" : "notch";
  return { id: generateAnchorId(), bandwidth: 2, frequency, gainDb, type };
}

export function addEqAnchor(anchor: EqAnchor, anchors: EqAnchor[], updater: (anchor: EqAnchor[]) => void) {
  updater([...anchors, anchor]);
}

export function updateEqAnchors(anchorIdsToUpdate: number[], anchors: EqAnchor[], updater: (anchor: EqAnchor[]) => void, freq?: number, gainDb?: number, type?: EqAnchorType, bandwidth?: number) {
  updater(
    anchors.map((anchor) => {
      if (anchorIdsToUpdate.includes(anchor.id))
        return { ...anchor, frequency: freq ?? anchor.frequency, gainDb: gainDb ?? anchor.gainDb, type: type ?? anchor.type, bandwidth: bandwidth ?? anchor.bandwidth };
      return anchor;
    }),
  );
}

export function updateEqAnchorFrequency(anchorId: number, anchors: EqAnchor[], newFrequency: number, updater: (anchor: EqAnchor[]) => void) {
  updater(
    anchors.map((anchor) => {
      if (anchor.id === anchorId) return { ...anchor, frequency: clamp(newFrequency, EQ_FREQ_MIN, EQ_FREQ_MAX) };
      return anchor;
    }),
  );
}

export function updateEqAnchorGainDb(anchorId: number, anchors: EqAnchor[], nextGainDb: number, updater: (anchor: EqAnchor[]) => void) {
  updater(
    anchors.map((anchor) => {
      if (anchor.id === anchorId) return { ...anchor, gainDb: clamp(nextGainDb, -0.95, 0.95) };
      return anchor;
    }),
  );
}

export function updateEqAnchorType(anchorId: number, anchors: EqAnchor[], type: EqAnchorType, updater: (anchor: EqAnchor[]) => void) {
  updater(
    anchors.map((anchor) => {
      if (anchor.id === anchorId) return { ...anchor, type };
      return anchor;
    }),
  );
}

export function updateEqAnchorBandwidth(anchorId: number, anchors: EqAnchor[], nextBandwidth: number, updater: (anchor: EqAnchor[]) => void) {
  updater(
    anchors.map((anchor) => {
      if (anchor.id === anchorId) return { ...anchor, bandwidth: clamp(nextBandwidth, 0.2, 10) };
      return anchor;
    }),
  );
}
