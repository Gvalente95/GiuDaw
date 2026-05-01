import * as Tone from "tone";

import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { Bus } from "models/Bus/type";
import type { TrackPlayer } from "models/track/player/type";

export function tryConnectToTrack(player: TrackPlayer, targetId: number, ctx: GlobalContextMerged) {
  const targetPlayer = ctx.trackPlayersRef.current.get(targetId);
  if (!targetPlayer || !targetPlayer.panVolNode) return;
  player.panVolNode.connect(targetPlayer.fxInputNode);
}

export function tryDisconnectFromTrack(trackid: number, targetId: number, ctx: GlobalContextMerged) {
  const player = ctx.trackPlayersRef.current.get(trackid);
  if (!player || !player.panVolNode) return;
  const targetPlayer = ctx.trackPlayersRef.current.get(targetId);
  if (!targetPlayer || !targetPlayer.panVolNode) return;
  try {
    player.panVolNode.disconnect(targetPlayer.fxInputNode);
  } catch {}
}

export function connectPanVolToStereoOut(player: TrackPlayer) {
  player.panVolNode.toDestination();
}

export function tryConnectToOutput(t: Track, player: TrackPlayer, ctx: GlobalContextMerged) {
  if (!t.outputBusId) {
    try {
      player.panVolNode.disconnect(Tone.getDestination());
    } catch (e) {}
    if (player.meterNode) player.panVolNode.connect(player.meterNode);
    return;
  }

  const bus = ctx.buses.find((b) => b.id === t.outputBusId);
  if (!bus) return;
  const endBus: Bus = bus;
  const endPoint = endBus.outputs;

  if (!endPoint || !endPoint.length) return;
  for (const out of endPoint) {
    const kind = out.kind;
    if (kind === "track") tryConnectToTrack(player, out.trackId, ctx);
    else if (kind === "hardware-out") connectPanVolToStereoOut(player);
  }
}

export function tryConnectToInput(t: Track, player: TrackPlayer, ctx: GlobalContextMerged) {
  if (!t.inputBusId) return;

  const bus = ctx.buses.find((b) => b.id === t.inputBusId);
  if (!bus) return;
  const endBus: Bus = bus;
  const endPoint = endBus.inputs;

  if (!endPoint || !endPoint.length) return;
  const kind = endPoint[0].kind;
  if (kind === "hardware-in") {
  }
}
