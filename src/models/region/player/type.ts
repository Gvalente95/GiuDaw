import * as Tone from "tone";

export interface RegionPlayer extends Tone.Player {
  gainNode?: Tone.Gain;
  pitchShiftNode?: Tone.PitchShift;
  lastStartMs?: number;
  lastEndMs?: number;
}
