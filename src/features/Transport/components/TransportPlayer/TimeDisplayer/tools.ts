import { MusicalPosition } from "./type";

export function toTwoDigits(value: number): string {
  return Math.floor(value).toString().padStart(2, "0");
}

export function formatClockTime(playPositionMs: number): string {
  const totalMs = Math.max(0, Math.floor(playPositionMs));
  const totalSeconds = Math.floor(totalMs / 1000);

  const hours = Math.floor(totalSeconds / 3600) + 1;
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const msInSecond = totalMs % 1000;
  const msScaled = Math.floor((msInSecond / 1000) * 10000);
  const msMajor = Math.floor(msScaled / 100);
  const msMinor = msScaled % 100;

  return `${toTwoDigits(hours)}:${toTwoDigits(minutes)}:${toTwoDigits(seconds)}:${toTwoDigits(msMajor)}.${toTwoDigits(msMinor)}`;
}

export function getMusicalPosition(playPositionMs: number, bpm: number, signature: [number, number]): MusicalPosition {
  const [beatsPerBar, beatUnit] = signature;
  if (bpm <= 0 || beatsPerBar <= 0 || beatUnit <= 0) {
    return { bar: 1, beat: 1, subBeat: 1, subSubBeat: 1 };
  }

  const totalMs = Math.max(0, playPositionMs);
  const msPerQuarter = 60000 / bpm;
  const msPerBeat = msPerQuarter * (4 / beatUnit);
  const msPerBar = msPerBeat * beatsPerBar;

  if (msPerBeat <= 0 || msPerBar <= 0) {
    return { bar: 1, beat: 1, subBeat: 1, subSubBeat: 1 };
  }

  const totalBars = Math.floor(totalMs / msPerBar);
  const msInBar = totalMs - totalBars * msPerBar;

  const totalBeatsInBar = Math.floor(msInBar / msPerBeat);
  const msInBeat = msInBar - totalBeatsInBar * msPerBeat;

  const subBeatsPerBeat = 4;
  const msPerSubBeat = msPerBeat / subBeatsPerBeat;
  const totalSubBeatsInBeat = Math.floor(msInBeat / msPerSubBeat);
  const msInSubBeat = msInBeat - totalSubBeatsInBeat * msPerSubBeat;

  const subSubBeatsPerSubBeat = 100;
  const msPerSubSubBeat = msPerSubBeat / subSubBeatsPerSubBeat;
  const totalSubSubBeatsInSubBeat = Math.floor(msInSubBeat / msPerSubSubBeat);

  const bar = totalBars + 1;
  const beat = totalBeatsInBar + 1;
  const subBeat = totalSubBeatsInBeat + 1;
  const subSubBeat = Math.min(totalSubSubBeatsInSubBeat + 1, subSubBeatsPerSubBeat);

  return { bar, beat, subBeat, subSubBeat };
}

export function formatMusicalPosition(playPositionMs: number, bpm: number, signature: [number, number]): string {
  const position = getMusicalPosition(playPositionMs, bpm, signature);
  return `${toTwoDigits(position.bar)}:${toTwoDigits(position.beat)}:${toTwoDigits(position.subBeat)}:${toTwoDigits(position.subSubBeat)}`;
}

export function getPlayPositionFromMusicalPosition(position: MusicalPosition, bpm: number, signature: [number, number]): number {
  const [beatsPerBar, beatUnit] = signature;
  if (bpm <= 0 || beatsPerBar <= 0 || beatUnit <= 0) return 0;

  const msPerQuarter = 60000 / bpm;
  const msPerBeat = msPerQuarter * (4 / beatUnit);
  const msPerSubBeat = msPerBeat / 4;
  const msPerSubSubBeat = msPerSubBeat / 100;

  const clampedBar = Math.max(1, position.bar);
  const clampedBeat = Math.min(Math.max(1, position.beat), beatsPerBar);
  const clampedSubBeat = Math.min(Math.max(1, position.subBeat), 4);
  const clampedSubSubBeat = Math.min(Math.max(1, position.subSubBeat), 100);

  return (clampedBar - 1) * beatsPerBar * msPerBeat + (clampedBeat - 1) * msPerBeat + (clampedSubBeat - 1) * msPerSubBeat + (clampedSubSubBeat - 1) * msPerSubSubBeat;
}
