import * as Tone from "tone";
import { GlobalContextMerged } from "contexts/Global_Context";
import sound0 from "assets/audio/metronome_0.wav";
import sound1 from "assets/audio/metronome_1.wav";

const barPlayer = new Tone.Player(sound0).toDestination();
const beatPlayer = new Tone.Player(sound1).toDestination();

export function updateMetronome(allContextMerged: GlobalContextMerged) {
  const { isRecording, metronomeBeatRef, metronomeActive, bpm, signature, recStartMs, playheadMs, lastMetronomeBeatRef } = allContextMerged;

  const shouldPlay = metronomeActive || (isRecording && playheadMs < recStartMs - 100);
  if (shouldPlay) {
    const msPerBeat = 60000 / bpm;
    const lookaheadMs = 100;
    const nextBeat = Math.floor(playheadMs / msPerBeat) + 1;
    const nextBeatTime = nextBeat * msPerBeat;
    if (nextBeatTime - playheadMs <= lookaheadMs && nextBeatTime - playheadMs > 0 && lastMetronomeBeatRef.current !== nextBeat) {
      const player = nextBeat % signature[0] === 0 ? barPlayer : beatPlayer;
      if (player.loaded) player.start();
      lastMetronomeBeatRef.current = nextBeat;
      metronomeBeatRef.current = nextBeat;
    }
  }
}
