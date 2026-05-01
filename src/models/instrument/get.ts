import * as Tone from "tone";
import type { GlobalContextMerged } from "contexts/_index";
import type { TrackPlayer } from "models/track/player/type";
import type { Track } from "models/track/type";
import type { TrackModuleInstrument } from "models/track/module/type";

import { createDefaultTrackInstrument, normalizeTrackInstrument } from "models/instrument/factory";
import { TrackInstrument, MidiTrackInstrumentRuntime, MidiVoiceNode } from "models/instrument/type";
import { clamp } from "utils";

function createVoice(instrument: TrackInstrument): MidiVoiceNode {
  if (instrument.kind === "sampler") {
    const fallback = createDefaultTrackInstrument("sampler").sampler;
    const sampler = instrument.sampler ?? fallback;
    const urls = sampler?.urls && Object.keys(sampler.urls).length > 0 ? sampler.urls : (fallback?.urls ?? { C4: "C4.mp3" });
    return new Tone.Sampler({
      urls,
      baseUrl: sampler?.baseUrl ?? fallback?.baseUrl,
      release: sampler?.release ?? fallback?.release,
    });
  }

  return new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: instrument.oscillatorType },
    envelope: {
      attack: instrument.envelope.attack,
      decay: instrument.envelope.decay,
      sustain: instrument.envelope.sustain,
      release: instrument.envelope.release,
    },
  });
}

function buildRuntime(track: Track, player?: TrackPlayer): MidiTrackInstrumentRuntime {
  const instrument = normalizeTrackInstrument(track.instrumentModule);
  const signature = getTrackInstrumentSignature(track.instrumentModule);

  const voice = createVoice(instrument);
  const output = new Tone.Volume(instrument.gainDb);

  const nodes: Tone.ToneAudioNode[] = [voice];
  nodes.push(output);

  for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
  if (player) {
    output.connect(player.fxInputNode);
  }
  //   output.toDestination();

  return {
    signature,
    voice,
    output,

    triggerAttack: (note: string, velocity: number) => {
      if (!voice.disposed) voice.triggerAttack(note, undefined, clamp(velocity, 0, 1));
    },
    triggerRelease: (note: string) => {
      if (!voice.disposed) voice.triggerRelease(note);
    },
    dispose: () => {
      voice.disconnect();
      output.disconnect();
      voice.dispose();
      output.dispose();
    },
  };
}

export function getOrCreateTrackInstrumentRuntime(track: Track, ctx: GlobalContextMerged): MidiTrackInstrumentRuntime | null {
  if (track.type !== "midi") return null;
  const { trackMidiInstrumentRef, trackPlayersRef } = ctx;

  const player = trackPlayersRef.current.get(track.id);

  const runtimes = trackMidiInstrumentRef.current;
  const nextSignature = getTrackInstrumentSignature(track.instrumentModule);
  const previous = runtimes.get(track.id);

  if (previous && previous.signature === nextSignature) {
    console.warn("RETURNING PREVIOUS");
    return previous;
  }

  if (previous) {
    previous.dispose();
    runtimes.delete(track.id);
  }

  const runtime = buildRuntime(track, player);
  runtimes.set(track.id, runtime);
  return runtime;
}

export function getTrackInstrumentSignature(raw: TrackModuleInstrument | null): string {
  const instrument = normalizeTrackInstrument(raw);
  return JSON.stringify(instrument);
}
