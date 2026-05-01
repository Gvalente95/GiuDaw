import type { GlobalContextMerged } from "contexts/_index";
import type { Track, TrackEqDataType } from "models/track/type";

import { getTrackPanValues } from "models/track/player/get";
import { getTrackAutomatizedValue } from "models/Automation";
import { connectTrackEqNodes, createTrackEqNodes, disposeTrackEqNodes, getTrackEqInputNode, updateTrackEqNodes } from "models/track/player/eq";
import { reroutePlayerFxChain } from "models/track/player/effect/update_fx";

export function canTrackPlay(t: Track, ctx: GlobalContextMerged): boolean {
  var soloAutom = getTrackAutomatizedValue(t, "isSolo", ctx);
  if (soloAutom === 0 && ctx.soloTogState && ctx.tracks.findIndex((t) => t.isSolo) !== -1) return false;
  var muteAutom = getTrackAutomatizedValue(t, "isMute", ctx);
  return muteAutom === 0;
}

export function updateTrackPlayer(t: Track, ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  const player = trackPlayersRef.current.get(t.id);
  if (!player) return;
  const panVol = player.panVolNode;
  if (panVol) {
    if (!canTrackPlay(t, ctx)) {
      panVol.volume.value = -Infinity;
    } else {
      const { pan, volume } = getTrackPanValues(t, ctx);
      panVol.volume.value = volume;
      panVol.pan.value = pan;
    }
  }
}

export function updateTrackAnalyzer(t: Track, newEqData: TrackEqDataType = t.eqData, ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  const player = trackPlayersRef.current.get(t.id);
  if (!player) return;
  const analyzer = player.analyzer;
  if (analyzer) {
    analyzer.size = newEqData.size;
    analyzer.smoothing = newEqData.smoothing;
  }
}

export function updateTrackEq(t: Track, newEqData: TrackEqDataType = t.eqData, ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  const player = trackPlayersRef.current.get(t.id);
  if (!player) return;

  disposeTrackEqNodes(player.eqNodes);
  const eqNodes = createTrackEqNodes(newEqData);
  connectTrackEqNodes(eqNodes, player.panVolNode);
  player.eqNodes = eqNodes;

  reroutePlayerFxChain(t, player.effectsChain, player, getTrackEqInputNode(player));
}

export function updateTrackEqRuntime(t: Track, newEqData: TrackEqDataType = t.eqData, ctx: GlobalContextMerged) {
  const { trackPlayersRef } = ctx;
  const player = trackPlayersRef.current.get(t.id);
  if (!player) return;

  if (player.eqNodes.length !== newEqData.anchors.length) {
    updateTrackEq(t, newEqData, ctx);
    return;
  }

  updateTrackEqNodes(player.eqNodes, newEqData);
}
