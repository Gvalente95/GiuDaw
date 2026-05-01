export const regionTypeColors: Record<RegionType, string> = {
  audio: "#217c64",
  midi: "rgba(140, 57, 170, 0.95)",
};

export type RegionFadeType = {
  amountMs: number;
  curveFactor: number;
};

export type RegionType = "audio" | "midi";

export type MipKey = "ultra" | "high" | "medium" | "low";
export type RegionMipMappings = {
  low: string | null;
  medium: string | null;
  high: string | null;
  ultra: string | null;
};

export type RegionBase = {
  id: number;
  copyId?: number;
  originalId?: number;
  isRecording: boolean;
  gain: number;
  color: string;
  trackIndex: number;
  startMs: number;
  endMs: number;
  label: string;
  displayImg: string | null | undefined;
  images: RegionMipMappings | null | undefined;
  truncStart: number;
  truncEnd: number;
  type: RegionType;
  deformWithBpm: boolean;
  leftFade: RegionFadeType;
  rightFade: RegionFadeType;
  wasBufferRecorded?: boolean;
  depitchSemitones: number;
};

export type AudioRegion = RegionBase & {
  type: "audio";
  audioBuffer: AudioBuffer | null;
};

export type MidiRegion = RegionBase & {
  type: "midi";
};

export type Region = AudioRegion | MidiRegion;
