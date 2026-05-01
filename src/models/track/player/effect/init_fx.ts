import * as Tone from "tone";
import type {
  ChorusDataType,
  CompressorDataType,
  DelayDataType,
  DistortionDataType,
  FilterDataType,
  FreeverbDataType,
  fxLabelType,
  FxType,
  GainDataType,
  JCReverbDataType,
  NoiseDataType,
  PhaserDataType,
  ReverbDataType,
  TremoloDataType,
} from "features/LeftPanel/TrackEditor/Controllers/type";
import type { Track } from "models/track/type";
import type { ToneFxWithId } from "./type";

import { indexToRoloffValue } from "features/LeftPanel/TrackEditor/Controllers/Effect/Filter_Controls/Filter_Controls";

export function initToneFx(data: FxType, type: fxLabelType, id: number): ToneFxWithId | undefined {
  switch (type) {
    case "reverb": {
      const verbD = data as ReverbDataType;
      const toneReverb = new Tone.Reverb(verbD.decay.value);
      toneReverb.preDelay = verbD.preDelay.value;
      toneReverb.wet.value = verbD.wet.value;
      toneReverb.generate();
      return { id, effect: toneReverb };
    }
    case "freeverb": {
      const verbD = data as FreeverbDataType;
      const toneFreeVerb = new Tone.Freeverb(verbD.roomSize.value, verbD.dampening.value);
      toneFreeVerb.wet.value = verbD.wet.value;
      return { id, effect: toneFreeVerb };
    }
    case "jcreverb": {
      const verbD = data as JCReverbDataType;
      const toneJcReverb = new Tone.Reverb(verbD.roomSize.value);
      toneJcReverb.wet.value = verbD.wet.value;
      toneJcReverb.generate();
      return { id, effect: toneJcReverb };
    }
    case "chorus": {
      const chorD = data as ChorusDataType;
      const toneChorus = new Tone.Chorus(chorD.frequency.value, chorD.wet.value, chorD.depth.value).start();
      return { id, effect: toneChorus };
    }
    case "distortion": {
      const distD = data as DistortionDataType;
      const toneDistortion = new Tone.Distortion(distD.distortion.value);
      toneDistortion.wet.value = distD.wet.value;
      return { id, effect: toneDistortion };
    }
    case "tremolo": {
      const tremD = data as TremoloDataType;
      const toneTremolo = new Tone.Tremolo(tremD.frequency.value, tremD.depth.value);
      toneTremolo.wet.value = tremD.wet.value;
      toneTremolo.start();
      return { id, effect: toneTremolo };
    }
    case "delay": {
      const delayD = data as DelayDataType;
      const toneDelay = new Tone.FeedbackDelay(delayD.delayTime.value, delayD.feedback.value);
      toneDelay.wet.value = delayD.wet.value;
      return { id, effect: toneDelay };
    }
    case "filter": {
      const filterD = data as FilterDataType;
      const toneFilter = new Tone.Filter(filterD.frequency.value, filterD.type.value, indexToRoloffValue(filterD.roloff.value) as Tone.FilterRollOff);
      return { id, effect: toneFilter };
    }
    case "gain": {
      const gainD = data as GainDataType;
      const toneGain = new Tone.Gain(gainD.gain.value);
      return { id, effect: toneGain };
    }
    case "noise": {
      const noiseD = data as NoiseDataType;
      const toneNoise = new Tone.Noise(noiseD.type.value);
      toneNoise.fadeIn = noiseD.fadeIn.value;
      toneNoise.fadeOut = noiseD.fadeOut.value;
      toneNoise.start();
      return { id, effect: toneNoise };
    }
    case "phaser": {
      const phaserD = data as PhaserDataType;
      const tonePhaser = new Tone.Phaser(phaserD.frequency.value, phaserD.octaves.value, phaserD.rate.value);
      tonePhaser.wet.value = phaserD.wet.value;
      return { id, effect: tonePhaser };
    }

    case "compressor": {
      const compD = data as CompressorDataType;
      const toneCompressor = new Tone.Compressor(compD.threshold.value, compD.ratio.value);
      return { id, effect: toneCompressor };
    }
    default:
      return undefined;
  }
}

export function initalizeToneFxs(t: Track): ToneFxWithId[] {
  const toneFxs: ToneFxWithId[] = t.effectModules
    .filter((m) => !m.disabled)
    .map((fxModule) => initToneFx(fxModule.data, fxModule.label, fxModule.id))
    .filter((fx) => fx !== undefined);
  return toneFxs;
}
