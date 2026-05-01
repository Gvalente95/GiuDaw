import type { EqAnchor } from "./type";
import type { GlobalContextMerged } from "contexts/Global_Context";
import type { Track } from "models/track/type";
import { EQ_DB_LIMIT, EQ_FREQ_MAX } from "./const";
import { getTrackPlayer } from "models/track/player/get";
import { eqFreqToXPerc, xPercToEqFreq } from "./get";
import { clamp } from "utils";

const DEFAULT_BANDWIDTH_OCTAVES = 1.0;
const EQ_CURVE_SAMPLE_COUNT = 96;
const DISPLAY_GAIN_RANGE_DB = 18;
const ANALYZER_FLOOR_DB = -96;
const ANALYZER_CEIL_DB = 0;
const ANALYZER_VISUAL_BOOST = 1.35;
const ANALYZER_CURVE_POWER = 0.72;
const ANALYZER_NOISE_THRESHOLD_DB = -90;
const ANALYZER_MIN_VISIBLE_GAIN01 = 0.02;
const ANALYZER_VIEW_MIN_Y = 0;
const ANALYZER_VIEW_MAX_Y = 95;

function strongestByMagnitude(a: number, b: number) {
  return Math.abs(a) >= Math.abs(b) ? a : b;
}

function normalizedGainToDisplayDb(normalizedGain: number) {
  return clamp(normalizedGain, -0.95, 0.95) * DISPLAY_GAIN_RANGE_DB;
}

function displayDbToNormalizedGain(gainDb: number) {
  return clamp(gainDb / DISPLAY_GAIN_RANGE_DB, -0.95, 0.95);
}

// Maps analyzer dB values to a bounded [0..1] display range.
// This keeps rendering inside the EQ plot viewport without requiring
// an additional y-clamp per sample.
function analyzerDbToDisplay01(db: number, intensity = ANALYZER_VISUAL_BOOST, noiseThresholdDb = ANALYZER_NOISE_THRESHOLD_DB) {
  const clampedDb = clamp(db, ANALYZER_FLOOR_DB, ANALYZER_CEIL_DB);
  if (clampedDb <= noiseThresholdDb) return 0;

  const safeCeil = Math.max(ANALYZER_CEIL_DB, noiseThresholdDb + 1e-3);
  const linear = (clampedDb - noiseThresholdDb) / (safeCeil - noiseThresholdDb);
  const boosted = clamp(linear * intensity, 0, 1);
  const curved = Math.pow(boosted, ANALYZER_CURVE_POWER);
  return ANALYZER_MIN_VISIBLE_GAIN01 + curved * (1 - ANALYZER_MIN_VISIBLE_GAIN01);
}

function frequencyToOctaves(frequency: number) {
  return Math.log2(Math.max(frequency, 1));
}

function buildCurveSampleXs(weightedAnchors: EqAnchor[], lowShelf: EqAnchor | undefined, highShelf: EqAnchor | undefined) {
  const xs: number[] = [];

  for (let i = 0; i <= EQ_CURVE_SAMPLE_COUNT; i++) {
    xs.push((i / EQ_CURVE_SAMPLE_COUNT) * 100);
  }

  const pushSupportPoints = (x: number, halfSpan: number) => {
    xs.push(x);
    xs.push(x - halfSpan, x + halfSpan);
    xs.push(x - halfSpan * 0.5, x + halfSpan * 0.5);
  };

  if (lowShelf) {
    const x = eqFreqToXPerc(lowShelf.frequency);
    const halfSpan = Math.max(0.25, bandwidthToXHalfSpan(lowShelf.frequency, lowShelf.bandwidth ?? DEFAULT_BANDWIDTH_OCTAVES));
    pushSupportPoints(x, halfSpan);
  }

  if (highShelf) {
    const x = eqFreqToXPerc(highShelf.frequency);
    const halfSpan = Math.max(0.25, bandwidthToXHalfSpan(highShelf.frequency, highShelf.bandwidth ?? DEFAULT_BANDWIDTH_OCTAVES));
    pushSupportPoints(x, halfSpan);
  }

  for (const anchor of weightedAnchors) {
    const x = eqFreqToXPerc(anchor.frequency);
    const halfSpan = Math.max(0.25, bandwidthToXHalfSpan(anchor.frequency, anchor.bandwidth ?? DEFAULT_BANDWIDTH_OCTAVES));
    pushSupportPoints(x, halfSpan);
  }

  // Quantize for stable dedupe and sort ascending.
  const quantized = xs.map((x) => Math.round(clamp(x, 0, 100) * 1000) / 1000);
  return Array.from(new Set(quantized)).sort((a, b) => a - b);
}

/** Converts a bandwidth (in octaves) at a given centre frequency to an x-percent half-span. */
function bandwidthToXHalfSpan(frequency: number, bandwidthOctaves: number): number {
  const freqLow = frequency * Math.pow(2, -bandwidthOctaves / 2);
  const freqHigh = frequency * Math.pow(2, bandwidthOctaves / 2);
  return (eqFreqToXPerc(freqHigh) - eqFreqToXPerc(freqLow)) / 2;
}

function getBandGainAtFrequency(frequency: number, centerFrequency: number, bandwidth: number, peakGainDb: number) {
  const octaveDistance = Math.abs(frequencyToOctaves(frequency) - frequencyToOctaves(centerFrequency));
  const fwhm = Math.max(bandwidth, 0.1);
  const shape = Math.exp(-4 * Math.log(2) * Math.pow(octaveDistance / fwhm, 2));
  return peakGainDb * shape;
}

function getShelfGainAtFrequency(frequency: number, cutoffFrequency: number, bandwidth: number, edgeGainDb: number, side: "low-shelf" | "high-shelf") {
  const octaveDelta = frequencyToOctaves(frequency) - frequencyToOctaves(cutoffFrequency);
  const transition = Math.max(bandwidth / 2, 0.05);

  if (side === "low-shelf") {
    if (octaveDelta <= 0) return edgeGainDb;
    return edgeGainDb / (1 + Math.pow(octaveDelta / transition, 4));
  }

  if (octaveDelta >= 0) return edgeGainDb;
  return edgeGainDb / (1 + Math.pow(-octaveDelta / transition, 4));
}

export function buildEqPath(anchors: EqAnchor[]) {
  if (anchors.length === 0) return null;

  const lowShelf = anchors.find((a) => a.type === "low-shelf");
  const highShelf = anchors.find((a) => a.type === "high-shelf");
  const weightedAnchors = anchors.filter((a) => a.type === "notch" || a.type === "bell");
  const sampleXs = buildCurveSampleXs(weightedAnchors, lowShelf, highShelf);

  const weightedContributors = weightedAnchors.map((anchor) => {
    return {
      centerFrequency: anchor.frequency,
      bandwidth: anchor.bandwidth ?? DEFAULT_BANDWIDTH_OCTAVES,
      peakGainDb: normalizedGainToDisplayDb(anchor.gainDb),
    };
  });

  const lowShelfProfile = lowShelf
    ? {
        cutoffFrequency: lowShelf.frequency,
        bandwidth: lowShelf.bandwidth ?? DEFAULT_BANDWIDTH_OCTAVES,
        edgeGainDb: normalizedGainToDisplayDb(lowShelf.gainDb),
      }
    : null;

  const highShelfProfile = highShelf
    ? {
        cutoffFrequency: highShelf.frequency,
        bandwidth: highShelf.bandwidth ?? DEFAULT_BANDWIDTH_OCTAVES,
        edgeGainDb: normalizedGainToDisplayDb(highShelf.gainDb),
      }
    : null;

  let pathData = "M 0 50";

  for (const x of sampleXs) {
    const frequency = xPercToEqFreq(x);
    let lowShelfGain = 0;
    let highShelfGain = 0;
    let weightedGain = 0;

    if (lowShelfProfile) {
      lowShelfGain = getShelfGainAtFrequency(frequency, lowShelfProfile.cutoffFrequency, lowShelfProfile.bandwidth, lowShelfProfile.edgeGainDb, "low-shelf");
    }

    if (highShelfProfile) {
      highShelfGain = getShelfGainAtFrequency(frequency, highShelfProfile.cutoffFrequency, highShelfProfile.bandwidth, highShelfProfile.edgeGainDb, "high-shelf");
    }

    for (const anchor of weightedContributors) {
      weightedGain += getBandGainAtFrequency(frequency, anchor.centerFrequency, anchor.bandwidth, anchor.peakGainDb);
    }

    const passGain = strongestByMagnitude(lowShelfGain, highShelfGain);
    const gain = passGain + weightedGain;

    const y = 50 - displayDbToNormalizedGain(gain) * 50;
    pathData += ` L ${x} ${y}`;
  }

  pathData += " L 100 50 Z";
  return pathData;
}

export function buildAnalyzerEqPath(track: Track, side: "left" | "right" | "both", ctx: GlobalContextMerged, intensity = ANALYZER_VISUAL_BOOST) {
  const player = getTrackPlayer(track.id, ctx.trackPlayersRef);
  if (!player) return null;
  const analyzer = player.analyzer;
  if (!analyzer) return null;

  const analyzerValues = analyzer.getValue();
  let bins: Float32Array | null = null;

  if (analyzerValues instanceof Float32Array) {
    bins = analyzerValues;
  } else if (Array.isArray(analyzerValues) && analyzerValues[0] instanceof Float32Array) {
    const leftBins = analyzerValues[0];
    const rightBins = analyzerValues[1] ?? leftBins;

    if (side === "left") {
      bins = leftBins;
    } else if (side === "right") {
      bins = rightBins;
    } else {
      const len = Math.min(leftBins.length, rightBins.length);
      const mergedBins = new Float32Array(len);
      for (let i = 0; i < len; i++) {
        mergedBins[i] = (leftBins[i] + rightBins[i]) * 0.5;
      }
      bins = mergedBins;
    }
  }

  if (!bins || bins.length === 0) return null;

  // Each FFT bin covers sampleRate / fftSize Hz.
  // Tone.Analyser size = frequencyBinCount = fftSize / 2, so fftSize = size * 2.
  const sampleRate = analyzer.context.rawContext.sampleRate;
  const hzPerBin = sampleRate / (analyzer.size * 2);

  // Only keep bins whose actual frequency falls within [0, EQ_FREQ_MAX].
  const maxBinIndex = Math.ceil(EQ_FREQ_MAX / hzPerBin);

  // EMA smoothing pass.
  const emaAlpha = 0.2; // lower = smoother, higher = more responsive
  let emaValue = Number.isFinite(bins[0]) ? bins[0] : -EQ_DB_LIMIT;
  const limit = Math.min(maxBinIndex, bins.length - 1);

  let pathData = `M 0 95`;

  for (let i = 0; i <= limit; i++) {
    const raw = Number.isFinite(bins[i]) ? bins[i] : -EQ_DB_LIMIT;
    emaValue = emaAlpha * raw + (1 - emaAlpha) * emaValue;
    const binFreq = i * hzPerBin;
    const gain01 = analyzerDbToDisplay01(emaValue, intensity);
    const x = clamp(eqFreqToXPerc(binFreq), 0, 100);
    const y = ANALYZER_VIEW_MAX_Y - gain01 * (ANALYZER_VIEW_MAX_Y - ANALYZER_VIEW_MIN_Y);
    pathData += ` L ${x} ${y}`;
  }

  pathData += ` L 100 95 Z`;
  return pathData;
}
