import { RATE_OPTIONS, RateOption, WaveformOption } from "../../type";
import * as Tone from "tone";

export const sampleWaveValue = (waveform: WaveformOption, phase: number): number => {
  const wrapped = ((phase % 1) + 1) % 1;
  if (waveform === "sine") return Math.sin(wrapped * Math.PI * 2);
  if (waveform === "triangle") return 1 - 4 * Math.abs(wrapped - 0.5);
  if (waveform === "square") return wrapped < 0.5 ? 1 : -1;
  if (waveform === "pulse") return wrapped < 0.25 ? 1 : -1;
  return 1 - 2 * wrapped;
};

export const toModulatorRateLabel = (rate: string): string => {
  if (rate === "4n") return "1/4";
  if (rate === "8n") return "1/8";
  if (rate === "16n") return "1/16";
  if (rate === "32n") return "1/32";
  return rate;
};

export const getModulatorRateByDelta = (rate: RateOption, delta: number): RateOption => {
  const currentIndex = RATE_OPTIONS.indexOf(rate);
  const direction = delta > 0 ? 1 : -1;
  const nextIndex = Math.max(0, Math.min(RATE_OPTIONS.length - 1, currentIndex + direction));
  return RATE_OPTIONS[nextIndex];
};

export const getHorizontalScrollDelta = (event: React.WheelEvent): number => {
  const primaryDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (Math.abs(primaryDelta) < 0.001) {
    return 0;
  }
  return primaryDelta;
};

export const clampModDepth = (value: number): number => Math.round(Math.max(0, Math.min(12, value)) * 20) / 20;

export const getRateCycleSeconds = (rate: string): number => {
  try {
    return Math.max(0.01, Tone.Time(rate).toSeconds());
  } catch {
    return Math.max(0.01, Tone.Time("16n").toSeconds());
  }
};
