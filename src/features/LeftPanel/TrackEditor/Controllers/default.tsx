import {
  ADSR_Data,
  ARP_PATTERN_OPTIONS,
  ArpDataType,
  ChorusDataType,
  CompressorDataType,
  DelayDataType,
  DistortionDataType,
  FILTER_OPTIONS,
  FilterDataType,
  FreeverbDataType,
  fxLabelType,
  GainDataType,
  instrumentLabelType,
  JCReverbDataType,
  midiTransformerLabelType,
  ModulatorDataType,
  MONOSYNTH_VOICE_OPTIONS,
  MonoSynthDataType,
  NoiseDataType,
  Numeric_ControllerProperty,
  PhaserDataType,
  POLYSYNTH_VOICE_OPTIONS,
  PolysynthDataType,
  RATE_OPTIONS,
  RepeaterDataType,
  ReverbDataType,
  SamplerDataType,
  TransposerDataType,
  TremoloDataType,
  WAVEFORM_OPTIONS,
} from "./type";

const wetDefault: Numeric_ControllerProperty = {
  value: 0.5,
  default: 0.5,
  min: 0,
  max: 1,
  step: 0.01,
};

export const ADSR_DEF_VALUES = {
  attack: 0.01,
  decay: 0.02,
  sustain: 0.6,
  release: 0.5,
};

export const ADSRDefData: ADSR_Data = {
  attack: { value: 0.01, default: ADSR_DEF_VALUES.attack, min: 0.01, max: 2, step: 0.01 },
  decay: { value: 0.01, default: ADSR_DEF_VALUES.decay, min: 0.01, max: 6, step: 0.01 },
  sustain: { value: 0.6, default: ADSR_DEF_VALUES.sustain, min: 0.01, max: 1, step: 0.01 },
  release: { value: 0.5, default: ADSR_DEF_VALUES.release, min: 0.01, max: 6, step: 0.01 },
};

export const gainDefaultData: GainDataType = {
  gain: { value: 0.5, default: 0.5, min: 0, max: 4, step: 0.01 },
};
export const repeaterDefaultData: RepeaterDataType = {
  rate: { value: "8n", default: "8n", alternatives: RATE_OPTIONS },
};

export const modulatorDefaultData: ModulatorDataType = {
  rate: { value: "4n", default: "4n", alternatives: RATE_OPTIONS },
  depth: { value: 4, default: 4, min: 0, max: 14, step: 1 },
  waveform: { value: "sine", default: "sine", alternatives: WAVEFORM_OPTIONS },
};

export const monoSynthDefaultData: MonoSynthDataType = {
  waveform: { value: "sine", default: "sine", alternatives: WAVEFORM_OPTIONS },
  voice: { value: "mono", default: "mono", alternatives: MONOSYNTH_VOICE_OPTIONS },
  envelope: ADSRDefData,
  mode: { value: "", default: "", alternatives: [] },
  detune: { value: 0, default: 0, min: 0, max: 1, step: 0.01 },
  portamento: { value: 0, default: 0, min: 0, max: 1, step: 0.01 },
};

export const SampleDefaultData: SamplerDataType = {
  file: "",
  gain: { value: 0.3, default: 0.3, min: 0, max: 1, step: 0.1 },
  playbackRate: { value: 1, default: 1, min: 0, max: 1, step: 0.01 },
  pitch: { value: 0, default: 0, min: 0, max: 1, step: 0.01 },
  loopMode: { value: "", default: "", alternatives: [] },
  loopSwing: { value: 0.5, default: 0.5, min: 0, max: 1, step: 0.01 },
  loopDrift: { value: 0.5, default: 0, min: 0, max: 1, step: 0.01 },
  startOffset: { value: 0.5, default: 0, min: 0, max: 1, step: 0.01 },
  endOffset: { value: 0.5, default: 1, min: 0, max: 1, step: 0.01 },
  triggerPattern: [{ active: false }],
};

export const polySynthDefaultData: PolysynthDataType = {
  waveform: { value: "sine", default: "sine", alternatives: WAVEFORM_OPTIONS },
  voice: { value: "synth", default: "synth", alternatives: POLYSYNTH_VOICE_OPTIONS },
  envelope: ADSRDefData,
  mode: { value: "", default: "", alternatives: [] },
  detune: { value: 0, default: 0, min: 0, max: 1, step: 0.01 },
  portamento: { value: 0, default: 0, min: 0, max: 1, step: 0.01 },
  maxPolyphony: { default: 2, value: 2, min: 0, max: 16, step: 1 },
  chordSize: { default: 3, value: 2, min: 1, max: 6, step: 1 },
  spread: { default: 4, value: 4, min: 1, max: 16, step: 1 },
};
export const transposerDefaultData: TransposerDataType = {
  semitones: { value: 3, default: 3, min: -32, max: 32, step: 1 },
};
export const arpeggiatorDefaultData: ArpDataType = {
  rate: { value: "4n", default: "4n", alternatives: RATE_OPTIONS },
  pattern: { value: "up", default: "up", alternatives: ARP_PATTERN_OPTIONS },
  octaveSpan: { default: 3, value: 3, min: 1, max: 16, step: 1 },
  swing: { default: 0.2, value: 0.2, min: 0, max: 1, step: 0.01 },
};

export const chorusDefaultData: ChorusDataType = {
  frequency: { default: 10, value: 10, min: 0.1, max: 20, step: 0.01 },
  delayTime: { default: 10, value: 10, min: 2, max: 20, step: 0.01 },
  depth: { default: 0.5, value: 0.5, min: 0, max: 1, step: 0.01 },
  wet: { ...wetDefault },
};

export const phaserDefaultData: PhaserDataType = {
  rate: { default: 16, value: 16, min: 0.1, max: 20, step: 0.01 },
  frequency: { default: 8, value: 8, min: 0.1, max: 20, step: 0.01 },
  octaves: { default: 14, value: 14, min: 1, max: 20, step: 1 },
  wet: { ...wetDefault },
};

export const tremoloDefaultData: TremoloDataType = {
  frequency: { default: 20, value: 20, min: 0, max: 20, step: 0.1 },
  depth: { default: 0.5, value: 0.5, min: 0, max: 1, step: 0.01 },
  wet: { ...wetDefault },
};

export const compressorDefaultData: CompressorDataType = {
  threshold: { value: -50, default: -50, min: -100, max: 0, step: 1 },
  ratio: { default: 2, value: 2, min: 1, max: 20, step: 1 },
};

export const distortionDefaultData: DistortionDataType = {
  distortion: { ...wetDefault },
  wet: { ...wetDefault },
};

export const delayDefaultData: DelayDataType = {
  delayTime: { value: "8n", default: "8n", alternatives: RATE_OPTIONS.slice(2) },
  feedback: { value: 0.5, default: 0.5, min: 0.01, max: 0.9, step: 0.01 },
  wet: { ...wetDefault },
};

export const filterDefaultData: FilterDataType = {
  frequency: { value: 200, default: 200, min: 0, max: 4000, step: 1 },
  type: { value: "allpass", default: "allpass", alternatives: FILTER_OPTIONS },
  roloff: { value: 0, default: 0, min: 0, max: 4, step: 1 },
};

export const reverbDefaultData: ReverbDataType = {
  preDelay: { value: 0, default: 0, min: 0.01, max: 1, step: 0.01 },
  decay: { value: 2, default: 2, min: 0.01, max: 32, step: 0.01 },
  wet: { ...wetDefault },
};

export const freeverbDefaultData: FreeverbDataType = {
  roomSize: { value: 0.7, default: 0.7, min: 0.01, max: 0.95, step: 0.01 },
  dampening: { value: 3000, default: 3000, min: 1000, max: 6000, step: 1 },
  wet: { ...wetDefault },
};

export const jcreverbDefaultData: JCReverbDataType = {
  roomSize: { value: 0.5, default: 0.5, min: 0.01, max: 0.95, step: 0.01 },
  wet: { ...wetDefault },
};

export const noiseDefaultData: NoiseDataType = {
  type: { value: "white", default: "white", alternatives: ["white", "brown", "pink"] },
  rate: { default: 0, min: 0, max: 1, step: 0.1, value: 0 },
  fadeIn: { default: 0, min: 0, max: 1, step: 0.1, value: 0 },
  fadeOut: { default: 0, min: 0, max: 1, step: 0.1, value: 0 },
};

export const midiDefaultsControlsData: { data: any; label: midiTransformerLabelType }[] = [
  { data: repeaterDefaultData, label: "repeater" },
  { data: modulatorDefaultData, label: "modulator" },
  { data: transposerDefaultData, label: "transposer" },
  { data: arpeggiatorDefaultData, label: "arpeggiator" },
];

export const fxDefaultsControlsData: { data: any; label: fxLabelType }[] = [
  { data: chorusDefaultData, label: "chorus" },
  { data: tremoloDefaultData, label: "tremolo" },
  { data: phaserDefaultData, label: "phaser" },
//   { data: noiseDefaultData, label: "noise" },
  { data: filterDefaultData, label: "filter" },
  { data: compressorDefaultData, label: "compressor" },
  { data: distortionDefaultData, label: "distortion" },
  { data: delayDefaultData, label: "delay" },
  { data: reverbDefaultData, label: "reverb" },
//   { data: jcreverbDefaultData, label: "jcreverb" },
  { data: freeverbDefaultData, label: "freeverb" },
  { data: gainDefaultData, label: "gain" },
];

export const instrumentDefaultsControlsData: { data: any; label: instrumentLabelType }[] = [
  { data: monoSynthDefaultData, label: "mono-synth" },
  { data: polySynthDefaultData, label: "poly-synth" },
  { data: SampleDefaultData, label: "sampler" },
];
