import * as Tone from "tone";

import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleSlot } from "models/track/module/type";

export type PolysynthVoiceType = "synth" | "am" | "fm";
export const POLYSYNTH_VOICE_OPTIONS: PolysynthVoiceType[] = ["synth", "am", "fm"];

export type MonoSynthVoiceType = "mono" | "synth" | "am" | "fm";
export const MONOSYNTH_VOICE_OPTIONS: MonoSynthVoiceType[] = ["mono", "synth", "am", "fm"];

export type RateOption = "1n" | "2n" | "4n" | "8n" | "4t" | "16n" | "32n";
export const RATE_OPTIONS: RateOption[] = ["1n", "2n", "4n", "8n", "4t", "16n", "32n"];

export type WaveformOption = "sine" | "triangle" | "sawtooth" | "square" | "pulse";
export const WAVEFORM_OPTIONS: WaveformOption[] = ["sine", "triangle", "sawtooth", "square", "pulse"];

export type FilterOption = "allpass" | "bandpass" | "highpass" | "highshelf" | "lowpass" | "lowshelf" | "notch" | "peaking";
export const FILTER_OPTIONS: FilterOption[] = ["allpass", "bandpass", "highpass", "highshelf", "lowpass", "lowshelf", "notch", "peaking"];

export type ArpPatternOption = "up" | "down" | "upDown" | "random";
export const ARP_PATTERN_OPTIONS: ArpPatternOption[] = ["up", "down", "upDown", "random"];

export type Bool_ControllerProperty = {
  value: Boolean;
  default: Boolean;
};

export type String_ControllerProperty = {
  value: any;
  default: any;
  alternatives: string[];
};

export type Numeric_ControllerProperty = {
  value: any;
  default: any;
  min: number;
  max: number;
  step: number;
};

export type ADSR_Data = {
  attack: Numeric_ControllerProperty;
  decay: Numeric_ControllerProperty;
  sustain: Numeric_ControllerProperty;
  release: Numeric_ControllerProperty;
};

export type TransposerDataType = {
  semitones: Numeric_ControllerProperty;
};

export type ArpDataType = {
  rate: String_ControllerProperty;
  pattern: String_ControllerProperty;
  octaveSpan: Numeric_ControllerProperty;
  swing: Numeric_ControllerProperty;
};

export type ModulatorDataType = {
  rate: String_ControllerProperty;
  waveform: String_ControllerProperty;
  depth: Numeric_ControllerProperty;
};

export type NoiseDataType = {
  type: String_ControllerProperty;
  rate: Numeric_ControllerProperty;
  fadeIn: Numeric_ControllerProperty;
  fadeOut: Numeric_ControllerProperty;
};
export type ToneEffect = Tone.Chorus | Tone.Distortion | Tone.Tremolo | Tone.Gain | Tone.Compressor | Tone.Filter | Tone.Phaser | Tone.Delay | Tone.Reverb | Tone.Tremolo;

export type ChorusDataType = {
  frequency: Numeric_ControllerProperty;
  delayTime: Numeric_ControllerProperty;
  depth: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};

export type CompressorDataType = {
  threshold: Numeric_ControllerProperty;
  ratio: Numeric_ControllerProperty;
};
export type DelayDataType = {
  delayTime: String_ControllerProperty;
  feedback: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};
export type DistortionDataType = {
  distortion: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};

export type FilterDataType = {
  frequency: Numeric_ControllerProperty;
  type: String_ControllerProperty;
  roloff: Numeric_ControllerProperty;
};

export type GainDataType = {
  gain: Numeric_ControllerProperty;
};
export type PhaserDataType = {
  rate: Numeric_ControllerProperty;
  octaves: Numeric_ControllerProperty;
  frequency: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};
export type ReverbDataType = {
  preDelay: Numeric_ControllerProperty;
  decay: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};

export type FreeverbDataType = {
  roomSize: Numeric_ControllerProperty;
  dampening: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};

export type JCReverbDataType = {
  roomSize: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};

export type TremoloDataType = {
  frequency: Numeric_ControllerProperty;
  depth: Numeric_ControllerProperty;
  wet: Numeric_ControllerProperty;
};

export type RepeaterDataType = {
  rate: String_ControllerProperty;
};

export type SamplerDataType = {
  file: string;
  startOffset: Numeric_ControllerProperty;
  endOffset: Numeric_ControllerProperty;
  loopSwing: Numeric_ControllerProperty;
  triggerPattern: [{ active: boolean }];
  loopMode: String_ControllerProperty;
  gain: Numeric_ControllerProperty;
  pitch: Numeric_ControllerProperty;
  loopDrift: Numeric_ControllerProperty;
  playbackRate: Numeric_ControllerProperty;
};

export type PolysynthDataType = {
  voice: String_ControllerProperty;
  waveform: String_ControllerProperty;
  envelope: ADSR_Data;
  mode: String_ControllerProperty;
  spread: Numeric_ControllerProperty;
  chordSize: Numeric_ControllerProperty;
  portamento: Numeric_ControllerProperty;
  detune: Numeric_ControllerProperty;
  maxPolyphony: Numeric_ControllerProperty;
};

export type MonoSynthDataType = {
  voice: String_ControllerProperty;
  waveform: String_ControllerProperty;
  envelope: ADSR_Data;
  mode: String_ControllerProperty;
  detune: Numeric_ControllerProperty;
  portamento: Numeric_ControllerProperty;
};

export interface ModuleControllerProps {
  track: Track;
  module: TrackModule;
  onChange: (data: ControllerDataType) => void;
  onRemove: () => void;
  onToggleState: (newState: boolean) => void;
}

export type ControllerCategory = "fx" | "midi-transformer" | "instrument";
export type MidiControllerType = RepeaterDataType | ModulatorDataType | TransposerDataType | ArpDataType;
export type InstrumentType = MonoSynthDataType | PolysynthDataType | SamplerDataType;
export type FxType =
  | NoiseDataType
  | PhaserDataType
  | ChorusDataType
  | TremoloDataType
  | CompressorDataType
  | DistortionDataType
  | DelayDataType
  | FilterDataType
  | ReverbDataType
  | JCReverbDataType
  | FreeverbDataType
  | GainDataType;
export type ControllerDataType = MidiControllerType | InstrumentType | FxType;

export type controllerPackageType = {
  module: TrackModule;
  label: string;
};

export type PackageSlotUnionType = {
  module: TrackModule;
  slot: TrackModuleSlot;
};

export type midiTransformerLabelType = "repeater" | "modulator" | "transposer" | "arpeggiator";
export type fxLabelType = "gain" | "reverb" | "jcreverb" | "freeverb" | "chorus" | "phaser" | "tremolo" | "filter" | "compressor" | "distortion" | "delay" | "noise";
export type instrumentLabelType = "mono-synth" | "poly-synth" | "sampler";
export type controlLabelType = midiTransformerLabelType | fxLabelType | instrumentLabelType;
