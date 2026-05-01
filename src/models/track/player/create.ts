import * as Tone from "tone";

import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import { ExtendedPlayer, TonePlayer } from "services/playback/type";
import { getTrackPanValues } from "models/track/player/get";
import { initalizeToneFxs } from "models/track/player/effect/init_fx";
import { reroutePlayerFxChain } from "models/track/player/effect/update_fx";
import { connectTrackEqNodes, createTrackEqNodes, getTrackEqInputNode } from "models/track/player/eq";

export function createTrackPlayer(track: Track, ctx: GlobalContextMerged) {
  const isMaster = track.id === ctx.masterTrack.id;

  const { pan, volume } = getTrackPanValues(track, ctx);

  const tonePlayer = new TonePlayer();
  const fxInput = new Tone.Gain(1);
  const panVol = new Tone.PanVol(pan, volume);
  const meter = new Tone.Meter({ channelCount: 2 });
  const analyzer = new Tone.Analyser("fft", track.eqData.size);
  analyzer.smoothing = track.eqData.smoothing;
  analyzer.channelCount = 2;

  const player = tonePlayer.withTrack(undefined, { managed: false }) as ExtendedPlayer;

  // Keep a single explicit stereo input path per track.
  // This avoids parallel source feeds (notably on master) that can cause
  // channel behavior to collapse to a mono-like result.
  (fxInput as unknown as AudioNode).channelCount = 2;
  (fxInput as unknown as AudioNode).channelCountMode = "explicit";

  const chain = initalizeToneFxs(track);
  const eqNodes = createTrackEqNodes(track.eqData);
  connectTrackEqNodes(eqNodes, panVol);
  player.fxInputNode = fxInput;
  if (!isMaster) player.connect(fxInput);
  reroutePlayerFxChain(track, chain, player, getTrackEqInputNode({ panVolNode: panVol, eqNodes }));

  if (isMaster) panVol.toDestination();

  panVol.connect(meter);
  meter.connect(analyzer);

  player.effectsChain = chain;
  player.eqNodes = eqNodes;
  player.meterNode = meter;
  player.panVolNode = panVol;
  player.analyzer = analyzer;

  ctx.trackPlayersRef.current.set(track.id, player);
}
