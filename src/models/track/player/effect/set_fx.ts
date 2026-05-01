import * as Tone from "tone";
import {
  ChorusDataType,
  CompressorDataType,
  ControllerDataType,
  DelayDataType,
  DistortionDataType,
  FilterDataType,
  FreeverbDataType,
  fxLabelType,
  GainDataType,
  JCReverbDataType,
  NoiseDataType,
  PhaserDataType,
  ReverbDataType,
  TremoloDataType,
} from "features/LeftPanel/TrackEditor/Controllers/type";
import type { Track } from "models/track/type";
import type { TrackModuleFx } from "models/track/module/type";
import type { GlobalContextMerged } from "contexts/_index";

import { indexToRoloffValue } from "features/LeftPanel/TrackEditor/Controllers/Effect/Filter_Controls/Filter_Controls";
import { initToneFx } from "models/track/player/effect/init_fx";
import { clamp } from "utils";
import { rebuildPlayerFxChain } from "models/track/player/effect/update_fx";

export function setToneFx(toneFx: Tone.ToneAudioNode, data: ControllerDataType, type: fxLabelType) {
  let effect;
  switch (type) {
    case "reverb": {
      const verbD = data as ReverbDataType;
      effect = toneFx as Tone.Reverb;
      effect.decay = verbD.decay.value;
      effect.preDelay = verbD.preDelay.value;
      effect.wet.value = verbD.wet.value;
      break;
    }
    case "freeverb": {
      const verbD = data as FreeverbDataType;
      effect = toneFx as Tone.Freeverb;
      effect.roomSize.value = verbD.roomSize.value;
      effect.dampening = verbD.dampening.value;
      effect.wet.value = verbD.wet.value;
      break;
    }
    case "jcreverb": {
      const verbD = data as JCReverbDataType;
      effect = toneFx as Tone.JCReverb;
      effect.roomSize.value = verbD.roomSize.value;
      effect.wet.value = verbD.wet.value;
      break;
    }
    case "chorus": {
      const chorD = data as ChorusDataType;
      effect = toneFx as Tone.Chorus;
      effect.frequency.value = chorD.frequency.value;
      effect.delayTime = chorD.delayTime.value;
      effect.depth = chorD.depth.value;
      effect.wet.value = chorD.wet.value;
      break;
    }
    case "distortion": {
      const distD = data as DistortionDataType;
      effect = toneFx as Tone.Distortion;
      effect.distortion = distD.distortion.value;
      effect.wet.value = distD.wet.value;
      break;
    }
    case "tremolo": {
      const tremD = data as TremoloDataType;
      effect = toneFx as Tone.Tremolo;
      effect.frequency.value = tremD.frequency.value;
      effect.depth.value = tremD.depth.value;
      effect.wet.value = tremD.wet.value;
      effect.start();
      break;
    }
    case "delay": {
      const delayD = data as DelayDataType;
      effect = toneFx as Tone.FeedbackDelay;
      effect.delayTime.value = delayD.delayTime.value;
      effect.feedback.value = delayD.feedback.value;
      effect.wet.value = delayD.wet.value;
      break;
    }
    case "noise": {
      const noiseD = data as NoiseDataType;
      effect = toneFx as Tone.Noise;
      effect.type = noiseD.type.value;
      effect.fadeIn = noiseD.fadeIn.value;
      effect.fadeOut = noiseD.fadeOut.value;
      effect.start();
      break;
    }
    case "phaser": {
      const phaserD = data as PhaserDataType;
      effect = toneFx as Tone.Phaser;
      effect.frequency.value = phaserD.frequency.value;
      effect.octaves = phaserD.octaves.value;
      effect.baseFrequency = phaserD.rate.value;
      effect.wet.value = phaserD.wet.value;
      break;
    }
    case "filter": {
      const filterD = data as FilterDataType;
      effect = toneFx as Tone.Filter;
      effect.frequency.value = filterD.frequency.value;
      effect.type = filterD.type.value;
      effect.rolloff = indexToRoloffValue(filterD.roloff.value) as Tone.FilterRollOff;
      break;
    }
    case "gain": {
      const gainD = data as GainDataType;
      effect = toneFx as Tone.Gain;
      effect.gain.value = gainD.gain.value;
      break;
    }
    case "compressor": {
      const compD = data as CompressorDataType;
      effect = toneFx as Tone.Compressor;
      effect.threshold.value = compD.threshold.value;
      effect.ratio.value = compD.ratio.value;
      break;
    }
  }
}

export function insertToneFx(module: TrackModuleFx, insertIndex: number, track: Track, ctx: GlobalContextMerged) {
  if (ctx.isPaused) return;

  const player = ctx.trackPlayersRef.current.get(track.id);
  if (!player) return;

  // Runtime insertion is safer as a full rebuild from track.effectModules,
  // which avoids stale ordering/ID mismatches in the existing in-memory chain.
  rebuildPlayerFxChain(track, player);
}
