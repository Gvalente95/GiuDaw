import { useRef, useEffect } from "react";

import * as Tone from "tone";
import type { Track } from "models/track/type";
import type { MidiRegion } from "models/region/type";
import type { MidiTrackInstrumentRuntime } from "models/instrument/type";

import { useGlobalContextMerged, usePianoRollContext, usePlaybackContext } from "contexts/_index";
import { getOrCreateTrackInstrumentRuntime } from "models/instrument/get";
import { addRecordedMidiEvent } from "models/MidiEvent/factory";

export const keyboardToNotes: Record<string, string> = {
  A: "C-1",
  W: "C#-1",
  S: "D-1",
  E: "D#-1",
  D: "E-1",
  F: "F-1",
  T: "F#-1",
  G: "G-1",
  Z: "G#-1",
  H: "A-1",
  U: "A#-1",
  J: "B-1",

  a: "C",
  w: "C#",
  s: "D",
  e: "D#",
  d: "E",
  f: "F",
  t: "F#",
  g: "G",
  z: "G#",
  h: "A",
  u: "A#",
  j: "B",
  k: "C1",
  o: "C#1",
  l: "D1",
  p: "D#1",
  é: "E1",
};

type KeyboardTargetPlayer = {
  triggerAttack: (note: string) => void;
  triggerRelease: (note: string) => void;
};

type ActiveKeyboardKey = {
  raw: string;
  note: string;
  source: "keyboard" | "mouse";
  triggerRelease: () => void;
  recordedMidiEventIds: number[];
};

function resolveRawNoteFromKey(key: string): string | undefined {
  return keyboardToNotes[key] ?? keyboardToNotes[key.toLowerCase()];
}

export function resolveAbsoluteNote(raw: string, prKeyboardOctave: number): string {
  let root = raw;
  let noteOctave = 0;
  const lastChar = raw[raw.length - 1];

  if (lastChar >= "0" && lastChar <= "9") {
    noteOctave = Number(lastChar);
    if (raw[raw.length - 2] === "-") {
      noteOctave *= -1;
      root = raw.slice(0, raw.length - 2);
    } else root = raw.slice(0, raw.length - 1);
  }

  return `${root}${prKeyboardOctave + noteOctave}`;
}

function getSelectedMidiTrack(tracks: Track[], selectedTracksIndexes: number[]): Track | null {
  if (selectedTracksIndexes.length !== 1) return null;
  const selectedIndex = selectedTracksIndexes[0];
  if (selectedIndex < 0 || selectedIndex >= tracks.length) return null;
  const selectedTrack = tracks[selectedIndex];
  if (selectedTrack.type !== "midi") return null;
  return selectedTrack;
}

export function useAudioKeyboard() {
  const { prKeyboardOctave, setPrKeyboardNotes, setPrKeyboardOctave } = usePianoRollContext();
  const allContextMerged = useGlobalContextMerged();
  const { tracks, selectedTracksIndexes, playheadMs, regions, setMidiEvents } = allContextMerged;
  const { isRecording, recStartMs } = usePlaybackContext();
  const keyboardSynthRef = useRef<Tone.PolySynth<Tone.Synth> | null>(null);
  const activeKeysRef = useRef<Map<string, ActiveKeyboardKey>>(new Map());

  function registerMidiRecordIfNeeded(note: string): number[] {
    if (!(isRecording && recStartMs <= playheadMs)) return [];

    const midiRegionsPlaying = regions.filter((r) => r.type === "midi" && r.isRecording);
    return midiRegionsPlaying.map((r) => addRecordedMidiEvent(r as MidiRegion, playheadMs, note, allContextMerged).id);
  }

  function finalizeRecordedMidiEvents(recordedMidiEventIds: number[]) {
    if (!recordedMidiEventIds.length) return;

    const idsSet = new Set(recordedMidiEventIds);
    setMidiEvents((prev) => {
      let changed = false;
      const next = prev.map((mev) => {
        if (!idsSet.has(mev.id)) return mev;
        if (mev.endMs === playheadMs && mev.isRecording === false) return mev;
        changed = true;
        return { ...mev, endMs: playheadMs, isRecording: false };
      });
      return changed ? next : prev;
    });
  }

  function pressNote(keyId: string, note: string, source: "keyboard" | "mouse", raw: string) {
    if (activeKeysRef.current.has(keyId)) return;

    const player = getKeyboardTargetPlayer();
    player.triggerAttack(note);

    activeKeysRef.current.set(keyId, {
      raw,
      note,
      source,
      triggerRelease: () => player.triggerRelease(note),
      recordedMidiEventIds: registerMidiRecordIfNeeded(note),
    });

    setPrKeyboardNotes((prev) => (prev.includes(note) ? prev : [...prev, note]));
  }

  function releaseKey(keyId: string) {
    const activeKey = activeKeysRef.current.get(keyId);
    if (!activeKey) return;

    // Runtime/synth can be disposed by external track/runtime lifecycle between attack and release.
    // Swallow release-time disposal errors so note-up never crashes UI.
    try {
      activeKey.triggerRelease();
    } catch (error) {
      console.warn("AudioKeyboard release skipped on disposed player", error);
    }
    finalizeRecordedMidiEvents(activeKey.recordedMidiEventIds);
    activeKeysRef.current.delete(keyId);

    const hasStillPressedForNote = Array.from(activeKeysRef.current.values()).some((entry) => entry.note === activeKey.note);
    if (!hasStillPressedForNote) {
      setPrKeyboardNotes((prev) => prev.filter((n) => n !== activeKey.note));
    }
  }

  function releaseAllMouseNotes() {
    const mouseKeyIds = Array.from(activeKeysRef.current.entries())
      .filter(([, value]) => value.source === "mouse")
      .map(([keyId]) => keyId);
    mouseKeyIds.forEach((keyId) => releaseKey(keyId));
  }

  function getFallbackSynth(): Tone.PolySynth<Tone.Synth> {
    const synth = keyboardSynthRef.current ?? new Tone.PolySynth(Tone.Synth).toDestination();
    keyboardSynthRef.current = synth;
    return synth;
  }

  function getKeyboardTargetPlayer(): KeyboardTargetPlayer {
    const selectedMidiTrack = getSelectedMidiTrack(tracks, selectedTracksIndexes);

    if (selectedMidiTrack && selectedMidiTrack.instrumentModule) {
      const runtime: MidiTrackInstrumentRuntime | null = getOrCreateTrackInstrumentRuntime(selectedMidiTrack, allContextMerged);
      if (!runtime) console.warn("Error in getOrCreateTrackInstrumentRuntime - returned null");
      else {
        return {
          triggerAttack: (note: string) => runtime.triggerAttack(note, 0.9),
          triggerRelease: (note: string) => runtime.triggerRelease(note),
        };
      }
    }

    const fallbackSynth = getFallbackSynth();
    return {
      triggerAttack: (note: string) => fallbackSynth.triggerAttack(note),
      triggerRelease: (note: string) => fallbackSynth.triggerRelease(note),
    };
  }

  useEffect(() => {
    return () => {
      activeKeysRef.current.forEach((active) => {
        try {
          active.triggerRelease();
        } catch {
          // Ignore disposal race during teardown.
        }
      });
      activeKeysRef.current.clear();
      keyboardSynthRef.current?.dispose();
      keyboardSynthRef.current = null;
    };
  }, []);

  function onKeyDown(e: KeyboardEvent) {
    if (e.metaKey || e.altKey) return false;
    if (e.key >= "0" && e.key <= "7") {
      setPrKeyboardOctave(Number(e.key));
      e.preventDefault();
      e.stopImmediatePropagation();
      return true;
    }
    const raw = resolveRawNoteFromKey(e.key);
    if (raw) {
      e.preventDefault();
      e.stopImmediatePropagation();

      const keyId = e.code || e.key;
      const note = resolveAbsoluteNote(raw, prKeyboardOctave);
      pressNote(keyId, note, "keyboard", raw);
      return true;
    }
    return false;
  }

  function onKeyUp(e: KeyboardEvent) {
    if (e.metaKey || e.altKey) return false;
    const raw = resolveRawNoteFromKey(e.key);
    if (raw) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const keyId = e.code || e.key;
      releaseKey(keyId);
      return true;
    }
    return false;
  }

  function onMouseNoteDown(note: string, keyId: string) {
    if (!note) return;
    pressNote(keyId, note, "mouse", note);
  }

  function onMouseNoteUp(keyId: string) {
    releaseKey(keyId);
  }

  return { onKeyDown, onKeyUp, onMouseNoteDown, onMouseNoteUp, releaseAllMouseNotes };
}
