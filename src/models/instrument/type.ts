import { MonoSynthVoiceType, PolysynthVoiceType, WaveformOption } from "features/LeftPanel/TrackEditor/Controllers/type";
import * as Tone from "tone";

export type InstrumentKind = "synth" | "sampler";

export type InstrumentEnvelope = {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
};

export type InstrumentFxConfig = {
  reverbWet: number;
  reverbDecay: number;
  delayWet: number;
  delayTime: string;
  delayFeedback: number;
};

export type SamplerConfig = {
  urls: Record<string, string>;
  baseUrl?: string;
  release?: number;
};

export type TrackInstrument = {
  label: string;
  engine: PolysynthVoiceType | MonoSynthVoiceType | null;
  kind: InstrumentKind;
  gainDb: number;
  oscillatorType: WaveformOption;
  envelope: InstrumentEnvelope;
  sampler?: SamplerConfig;
  fx: InstrumentFxConfig;
};

export type MidiVoiceNode = Tone.PolySynth<Tone.Synth> | Tone.Sampler;

export type ActiveMidiNotePlayer = {
  note: string;
  release: () => void;
};

export type MidiTrackInstrumentRuntime = {
  signature: string;
  voice: MidiVoiceNode;
  output: Tone.Volume;
  reverb?: Tone.Reverb;
  delay?: Tone.FeedbackDelay;
  triggerAttack: (note: string, velocity: number) => void;
  triggerRelease: (note: string) => void;
  dispose: () => void;
};
