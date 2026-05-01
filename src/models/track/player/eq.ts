import * as Tone from "tone";

import type { EqAnchor } from "features/FloatingEq/utils/type";
import type { TrackEqDataType } from "models/track/type";
import type { TrackPlayer } from "models/track/player/type";
import { EQ_FREQ_MAX, EQ_FREQ_MIN } from "features/FloatingEq/utils/const";
import { clamp } from "utils";

const EQ_FILTER_GAIN_RANGE_DB = 18;

function normalizedGainToEqDb(normalizedGain: number) {
  return clamp(normalizedGain, -0.95, 0.95) * EQ_FILTER_GAIN_RANGE_DB;
}

function bandwidthToQ(bandwidth: number) {
  const octaveRatio = Math.pow(2, clamp(bandwidth, 0.2, 10));
  const denominator = octaveRatio - 1;
  if (denominator <= 1e-6) return 30;
  return clamp(Math.sqrt(octaveRatio) / denominator, 0.1, 30);
}

function getEqFilterType(anchor: EqAnchor): BiquadFilterType {
  switch (anchor.type) {
    case "low-shelf":
      return "lowshelf";
    case "high-shelf":
      return "highshelf";
    case "bell":
    case "notch":
    default:
      return "peaking";
  }
}

function createEqFilter(anchor: EqAnchor) {
  const filter = new Tone.Filter({
    type: getEqFilterType(anchor),
    frequency: clamp(anchor.frequency, EQ_FREQ_MIN, EQ_FREQ_MAX),
    Q: bandwidthToQ(anchor.bandwidth),
    gain: normalizedGainToEqDb(anchor.gainDb),
  });

  // Keep the EQ stage stereo so routed upstream pan is preserved.
  (filter as unknown as AudioNode).channelCount = 2;
  (filter as unknown as AudioNode).channelCountMode = "explicit";

  return filter;
}

export function createTrackEqNodes(eqData: TrackEqDataType) {
  return eqData.anchors.map((anchor) => createEqFilter(anchor));
}

function applyAnchorToEqFilter(node: Tone.Filter, anchor: EqAnchor) {
  node.type = getEqFilterType(anchor);
  node.frequency.value = clamp(anchor.frequency, EQ_FREQ_MIN, EQ_FREQ_MAX);
  node.Q.value = bandwidthToQ(anchor.bandwidth);
  node.gain.value = normalizedGainToEqDb(anchor.gainDb);
}

export function updateTrackEqNodes(eqNodes: Tone.Filter[], eqData: TrackEqDataType) {
  if (!eqNodes.length || !eqData.anchors.length) return;
  const count = Math.min(eqNodes.length, eqData.anchors.length);
  for (let i = 0; i < count; i++) {
    applyAnchorToEqFilter(eqNodes[i], eqData.anchors[i]);
  }
}

export function connectTrackEqNodes(eqNodes: Tone.Filter[], destination: Tone.ToneAudioNode) {
  if (!eqNodes.length) return;

  for (const node of eqNodes) node.disconnect();
  for (let i = 0; i < eqNodes.length - 1; i++) {
    eqNodes[i].connect(eqNodes[i + 1]);
  }
  eqNodes[eqNodes.length - 1].connect(destination);
}

export function disposeTrackEqNodes(eqNodes?: Tone.Filter[]) {
  if (!eqNodes?.length) return;
  for (const node of eqNodes) {
    node.disconnect();
    node.dispose();
  }
}

export function getTrackEqInputNode(player: Pick<TrackPlayer, "panVolNode" | "eqNodes">): Tone.ToneAudioNode {
  return player.eqNodes?.[0] ?? player.panVolNode;
}
