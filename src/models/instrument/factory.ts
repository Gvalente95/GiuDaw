import type { TrackInstrument, InstrumentKind, InstrumentEnvelope, InstrumentFxConfig } from "./type";
import type { TrackModuleInstrument } from "models/track/module/type";
import type { MonoSynthDataType, PolysynthDataType } from "features/LeftPanel/TrackEditor/Controllers/type";

import { clamp } from "utils";

import { isEmptyModule } from "models/track/module/utils/bool";
import { ADSR_DEF_VALUES } from "features/LeftPanel/TrackEditor/Controllers/default";

const defaultFx: InstrumentFxConfig = {
  reverbWet: 0,
  reverbDecay: 1.5,
  delayWet: 0,
  delayTime: "8n",
  delayFeedback: 0.2,
};

function normalizeFx(raw: any): InstrumentFxConfig {
  return {
    reverbWet: clamp(typeof raw?.reverbWet === "number" ? raw.reverbWet : defaultFx.reverbWet, 0, 1),
    reverbDecay: clamp(typeof raw?.reverbDecay === "number" ? raw.reverbDecay : defaultFx.reverbDecay, 0.1, 20),
    delayWet: clamp(typeof raw?.delayWet === "number" ? raw.delayWet : defaultFx.delayWet, 0, 1),
    delayTime: typeof raw?.delayTime === "string" ? raw.delayTime : defaultFx.delayTime,
    delayFeedback: clamp(typeof raw?.delayFeedback === "number" ? raw.delayFeedback : defaultFx.delayFeedback, 0, 0.95),
  };
}

export function createDefaultTrackInstrument(kind: InstrumentKind = "synth"): TrackInstrument {
  return {
    label: kind,
    kind,
    gainDb: 0,
    oscillatorType: "sawtooth",
    envelope: { ...ADSR_DEF_VALUES },
    sampler:
      kind === "sampler"
        ? {
            urls: { C4: "C4.mp3" },
            baseUrl: "https://tonejs.github.io/audio/salamander/",
            release: 1,
          }
        : undefined,
    fx: { ...defaultFx },
    engine: null,
  };
}

export function toPolySynthInstrument(defaults: TrackInstrument, data: PolysynthDataType): TrackInstrument {
  return {
    label: "polySynth",
    kind: "synth",
    gainDb: defaults.gainDb,
    oscillatorType: data.waveform.value,
    envelope: {
      attack: data.envelope.attack.value,
      release: data.envelope.release.value,
      sustain: data.envelope.sustain.value,
      decay: data.envelope.decay.value,
    },
    engine: data.voice.value,
    fx: normalizeFx(null),
  };
}

export function toMonoSynthInstrument(defaults: TrackInstrument, data: MonoSynthDataType): TrackInstrument {
  return {
    label: "polySynth",
    kind: "synth",
    gainDb: defaults.gainDb,
    oscillatorType: data.waveform.value,
    envelope: {
      attack: data.envelope.attack.value,
      release: data.envelope.release.value,
      sustain: data.envelope.sustain.value,
      decay: data.envelope.decay.value,
    },
    engine: data.voice.value,
    fx: normalizeFx(null),
  };
}

export function normalizeTrackInstrument(module: TrackModuleInstrument | null): TrackInstrument {
	
  const defaults = createDefaultTrackInstrument("synth");

  if (module && !isEmptyModule(module) && module.data) {
    if (module.label === "poly-synth") return toPolySynthInstrument(defaults, module.data as PolysynthDataType);
    if (module.label === "mono-synth") return toMonoSynthInstrument(defaults, module.data as MonoSynthDataType);
  }

  return {
    label: defaults.label,
    kind: "synth",
    gainDb: defaults.gainDb,
    oscillatorType: defaults.oscillatorType,
    envelope: defaults.envelope,
    fx: normalizeFx(null),
    engine: null,
  };
}
