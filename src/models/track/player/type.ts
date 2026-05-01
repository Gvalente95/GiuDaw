import * as Tone from "tone";
import type { ToneFxWithId } from "models/track/player/effect/type";

export interface TrackPlayer extends Tone.Player {
  fxInputNode: Tone.Gain;
  panVolNode: Tone.PanVol;
  meterNode: Tone.Meter;
  effectsChain: ToneFxWithId[];
  eqNodes: Tone.Filter[];
  analyzer?: Tone.Analyser;
  activeRegionPlayerId?: number;
}
