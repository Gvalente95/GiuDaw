import * as Tone from "tone";
import React, { SetStateAction, Dispatch, useState, createContext, ReactNode, useContext, useRef } from "react";

import type { RegionPlayer } from "models/region/player/_index";
import type { MidiTrackInstrumentRuntime } from "models/instrument/type";
import type { TrackPlayer } from "models/track/player/type";

import { setIfDefined } from "utils/edit/set";
import { ActiveMidiNotePlayer } from "models/instrument/type";

export interface PlaybackContext_Type {
  playbackContext_Load: (context: PlaybackContext_SavedValues_Type) => void;
  playbackContext_Reset: () => void;
  // T-FUNC
  // T-CONST
  isPaused: boolean;
  setIsPaused: React.Dispatch<React.SetStateAction<boolean>>;
  isRecording: boolean;
  setIsRecording: React.Dispatch<React.SetStateAction<boolean>>;
  metronomeActive: boolean;
  setMetronomeActive: React.Dispatch<React.SetStateAction<boolean>>;
  playAheadBars: number;
  setPlayAheadBars: React.Dispatch<React.SetStateAction<number>>;
  pendingPlayheadMs: number;
  setPendingPlayheadMs: Dispatch<SetStateAction<number>>;
  readFromCycleActive: boolean;
  setReadFromCycleActive: React.Dispatch<React.SetStateAction<boolean>>;
  recStartMs: number;
  setRecStart: React.Dispatch<React.SetStateAction<number>>;
  // T-STATE
  isPunchRec: React.RefObject<boolean>;
  recRegionsCreated: React.RefObject<boolean>;
  metronomeSynth: React.RefObject<any>;
  regionPlayersRef: React.RefObject<Map<number, RegionPlayer>>;
  trackPlayersRef: React.RefObject<Map<number, TrackPlayer>>;
  lastMetronomeBeatRef: React.RefObject<null | number>;
  playingNotesRef: React.RefObject<Map<number, ActiveMidiNotePlayer>>;
  trackMidiInstrumentRef: React.RefObject<Map<number, MidiTrackInstrumentRuntime>>;
  metronomeBeatRef: React.RefObject<number>;
  recordedBlobRef: React.RefObject<Blob | null>;
  // T-REF
}

export interface PlaybackContext_SavedValues_Type {
  metronomeActive: boolean;
  playAheadBars: number;
  // FT-STATE
  // FT-REF
}

const playbackContext_FactoryValues = {
  isPaused: true,
  isRecording: false,
  metronomeActive: false,
  readFromCycleActive: true,
  playAheadBars: 4,
  recStartMs: 0,
  pendingPlayheadMs: 0,
  // F-STATE
  // F-REF
};

const PLAYBACK_CONTEXT_OBJECT = createContext<PlaybackContext_Type | undefined>(undefined);

export function usePlaybackContext(): PlaybackContext_Type {
  const ctx = useContext(PLAYBACK_CONTEXT_OBJECT);
  if (!ctx) throw new Error("usePlaybackContext must be used within PLAYBACK_PROVIDER");
  return ctx;
}

export function PLAYBACK_PROVIDER({ children }: { children: ReactNode }) {
  function playbackContext_Load(context: PlaybackContext_SavedValues_Type) {
    setIfDefined(context.metronomeActive, setMetronomeActive);
    setIfDefined(context.playAheadBars, setPlayAheadBars);
    // RELOAD
  }
  function playbackContext_Reset() {
    playbackContext_Load(playbackContext_FactoryValues);
  }
  function playbackContext_GetSavedValues(): PlaybackContext_SavedValues_Type {
    return {
      metronomeActive,
      playAheadBars,
      // SAVE
    };
  }
  // D-FUNC

  // D-CONST
  const [isPaused, setIsPaused] = useState<boolean>(playbackContext_FactoryValues.isPaused);
  const [isRecording, setIsRecording] = useState<boolean>(playbackContext_FactoryValues.isRecording);
  const [metronomeActive, setMetronomeActive] = useState<boolean>(playbackContext_FactoryValues.metronomeActive);
  const [readFromCycleActive, setReadFromCycleActive] = useState<boolean>(playbackContext_FactoryValues.readFromCycleActive);
  const [pendingPlayheadMs, setPendingPlayheadMs] = useState<number>(playbackContext_FactoryValues.pendingPlayheadMs);
  const [recStartMs, setRecStart] = useState<number>(playbackContext_FactoryValues.recStartMs);
  const [playAheadBars, setPlayAheadBars] = useState<number>(playbackContext_FactoryValues.playAheadBars);

  // D-STATE
  const regionPlayersRef = useRef<Map<number, RegionPlayer>>(new Map());
  const trackPlayersRef = useRef<Map<number, TrackPlayer>>(new Map());
  const recordedBlobRef = useRef<Blob | null>(null);

  const recRegionsCreated = useRef<boolean>(false);
  const isPunchRec = useRef<boolean>(false);

  const metronomeSynth = useRef<any>(
    new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: { attack: 0.005, decay: 0, sustain: 1, release: 0.005 },
    }).toDestination(),
  );
  const lastMetronomeBeatRef = useRef<any>(null);
  const playingNotesRef = useRef<Map<number, ActiveMidiNotePlayer>>(new Map());
  const trackMidiInstrumentRef = useRef<Map<number, MidiTrackInstrumentRuntime>>(new Map());
  const metronomeBeatRef = useRef<number>(0);
  // D-REF

  const value = {
    playbackContext_Load,
    playbackContext_Reset,
    playbackContext_GetSavedValues,
    // V-FUNC

    // V-CONST
    isPaused,
    setIsPaused,
    isRecording,
    setIsRecording,
    metronomeActive,
    setMetronomeActive,
    pendingPlayheadMs,
    setPendingPlayheadMs,
    playAheadBars,
    setPlayAheadBars,
    readFromCycleActive,
    setReadFromCycleActive,
    recStartMs,
    setRecStart,
    // V-STATE
    regionPlayersRef,
    trackPlayersRef,
    recRegionsCreated,
    metronomeSynth,
    lastMetronomeBeatRef,
    playingNotesRef,
    trackMidiInstrumentRef,
    metronomeBeatRef,
    recordedBlobRef,
    isPunchRec,
    // V-REF
  };

  return <PLAYBACK_CONTEXT_OBJECT.Provider value={value}>{children}</PLAYBACK_CONTEXT_OBJECT.Provider>;
}
