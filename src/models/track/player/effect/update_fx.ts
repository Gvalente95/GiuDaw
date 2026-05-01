import * as Tone from "tone";
import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModuleFx } from "models/track/module/type";
import type { TrackPlayer } from "models/track/player/type";

import { initToneFx } from "./init_fx";
import { insertToneFx, setToneFx } from "./set_fx";
import { ToneFxWithId } from "./type";
import { getTrackEqInputNode } from "models/track/player/eq";
import { initalizeToneFxs } from "./init_fx";

export function reroutePlayerFxChain(t: Track, chain: ToneFxWithId[], player: TrackPlayer, destinationNode: Tone.ToneAudioNode) {
  const fxInputNode = player.fxInputNode ?? player;
  fxInputNode.disconnect();

  for (const e of chain) {
    if (e.effect) e.effect.disconnect();
  }

  const newChain = chain.filter((node) => {
    if (!node.effect) return false;
    const module = t.effectModules.find((mod) => mod?.id === node.id);
    return !module?.disabled;
  });

  if (newChain.length > 0) {
    fxInputNode.connect(newChain[0].effect);
    for (let i = 0; i < newChain.length - 1; i++) {
      newChain[i].effect.connect(newChain[i + 1].effect);
    }
    newChain[newChain.length - 1].effect.connect(destinationNode);
  } else fxInputNode.connect(destinationNode);
}

export function rebuildPlayerFxChain(track: Track, player: TrackPlayer) {
  const previousChain = player.effectsChain ?? [];
  const nextChain = initalizeToneFxs(track);

  reroutePlayerFxChain(track, nextChain, player, getTrackEqInputNode(player));
  player.effectsChain = nextChain;

  for (const node of previousChain) {
    node.effect.disconnect();
    if (typeof node.effect.dispose === "function") node.effect.dispose();
  }
}

export function onToggleFxModuleState(track: Track, module: TrackModuleFx, ctx: GlobalContextMerged) {
  const player = ctx.trackPlayersRef.current.get(track.id);
  if (!player || !player.effectsChain || !player.effectsChain.length) return;
  rebuildPlayerFxChain(track, player);
}

export function updatePlayerFxModule(track: Track, newModule: TrackModuleFx, player: TrackPlayer, ctx: GlobalContextMerged) {
  if (newModule.disabled) return;
  const chain = player.effectsChain;
  const { id, data } = newModule;
  const newChainElement = initToneFx(data, newModule.label, id);
  if (!newChainElement) return;
  if (!chain.length) {
    chain.push(newChainElement);
    reroutePlayerFxChain(track, chain, player, getTrackEqInputNode(player));
  } else {
    const idx = chain.findIndex((c) => c.id === id);
    if (idx === -1) {
      console.warn("Error in updatePlayerFxModule: Module not found - rebuilding chain");
      rebuildPlayerFxChain(track, player);
    } else setToneFx(chain[idx].effect, data, newModule.label);
  }
}

export function updatePlayerFxModules(track: Track, player: TrackPlayer, ctx: GlobalContextMerged) {
  const effectChain = player.effectsChain;
  if (!effectChain || !effectChain.length) return;
  for (const node of effectChain) {
    const module = track.effectModules.find((mod) => mod.id === node.id);
    if (module && !module.disabled) updatePlayerFxModule(track, module, player, ctx);
  }
}
