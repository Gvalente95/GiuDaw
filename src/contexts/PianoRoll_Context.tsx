import React, { createContext, ReactNode, useContext, useRef, useState } from "react";
import { setIfDefined } from "utils/edit/set";
import type { MidiEventPreviewPlayer } from "features/BottomPanel/Piano-roll/components/RowContainer/KeyTimelines/MidiEvent/functions";

export type PianoRoll_SavedValues_Type = {
  // FT-CONST

  prPlayheadPosition: number;
  prPixelsPerMs: number;
  prRowHeight: number;
  regionLockId: number | null;
  prSnapBeatFactor: number;
  prQuantizeFactor: number;
  prSnapValue: number;
  prKeyboardActive: boolean;
  prKeyboardOctave: number;
  prKeyboardCollapsed: boolean;
  // FT-STATE

  // FT-REF
};

const pianoRoll_FactoryValues = {
  prPlayheadPosition: 0,
  prPixelsPerMs: 0.1,
  prRowHeight: 40,
  regionLockId: null,
  prSnapBeatFactor: 0.5,
  prQuantizeFactor: 1,
  prSnapValue: (60000 / 120) * 0.5,
  prKeyboardActive: false,
  prKeyboardOctave: 4,
  prKeyboardNotes: [],
  prKeyboardCollapsed: true,
  // F-STATE
  // F-REF
};

export interface PianoRollContext_Type {
  pianoRoll_GetSavedValues: () => PianoRoll_SavedValues_Type;
  pianoRollContext_Load: (context: Partial<PianoRoll_SavedValues_Type>) => void;
  pianoRollContext_Reset: () => void;
  // T-FUNC

  maxPrRowHeight: number;
  minPrRowHeight: number;
  whiteKeyNames: string[];
  allKeyNames: string[];
  blackKeyNames: string[];
  octavesAmount: number;
  // T-CONST

  prPlayheadPosition: number;
  setPrPlayheadMs: React.Dispatch<React.SetStateAction<number>>;
  prPixelsPerMs: number;
  setPrPixelsPerMs: React.Dispatch<React.SetStateAction<number>>;
  prRowHeight: number;
  setPrRowheight: React.Dispatch<React.SetStateAction<number>>;
  selectedNotes: string[];
  setSelectedNotes: React.Dispatch<React.SetStateAction<string[]>>;
  rowRatios: number[];
  regionLockId: number | null;
  setRegionLockId: React.Dispatch<React.SetStateAction<number | null>>;
  prSnapBeatFactor: number;
  setPrSnapBeatFactor: React.Dispatch<React.SetStateAction<number>>;
  prSnapValue: number;
  setPrSnapValue: React.Dispatch<React.SetStateAction<number>>;
  prQuantizeFactor: number;
  setPrQuantizeFactor: React.Dispatch<React.SetStateAction<number>>;
  prTimelineLocatorMs: number | null;
  setprTimelineLocatorMs: React.Dispatch<React.SetStateAction<number | null>>;
  prPlayNotes: string[];
  setPrPlayNotes: React.Dispatch<React.SetStateAction<string[]>>;
  prKeyboardActive: boolean;
  setPrKeyboardActive: React.Dispatch<React.SetStateAction<boolean>>;
  prKeyboardOctave: number;
  setPrKeyboardOctave: React.Dispatch<React.SetStateAction<number>>;
  prKeyboardNotes: string[];
  setPrKeyboardNotes: React.Dispatch<React.SetStateAction<string[]>>;
  prKeyboardCollapsed: boolean;
  setPrKeyboardCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  // T-STATE
  midiDivsRefs: React.RefObject<Array<HTMLDivElement | null>>;
  prMidiEventPlayers: React.RefObject<Map<number, MidiEventPreviewPlayer>>;
  prTimelineRef: React.RefObject<HTMLDivElement | null>;
  prGridRef: React.RefObject<HTMLDivElement | null>;
  prLoopBarRef: React.RefObject<HTMLDivElement | null>;
  prRowContainer: React.RefObject<HTMLDivElement | null>;
  prKeyHeadersContainerRef: React.RefObject<HTMLDivElement | null>;
  // T-REF
}

const PIANOROLLCONTEXT_OBJECT = createContext<PianoRollContext_Type | undefined>(undefined);

export function usePianoRollContext(): PianoRollContext_Type {
  const ctx = useContext(PIANOROLLCONTEXT_OBJECT);
  if (!ctx) throw new Error("usePianoRollContext must be used within PIANOROLL_PROVIDER");
  return ctx;
}

export function PIANOROLL_PROVIDER({ children }: { children: ReactNode }) {
  function pianoRollContext_Load(context: Partial<PianoRoll_SavedValues_Type>) {
    setIfDefined(context.prPixelsPerMs, setPrPixelsPerMs);
    setIfDefined(context.prRowHeight, setPrRowheight);
    setIfDefined(context.prPlayheadPosition, setPrPlayheadMs);
    setIfDefined(context.regionLockId, setRegionLockId);
    setIfDefined(context.prSnapBeatFactor, setPrSnapBeatFactor);
    setIfDefined(context.prSnapValue, setPrSnapValue);
    setIfDefined(context.prQuantizeFactor, setPrQuantizeFactor);
    setIfDefined(context.prKeyboardActive, setPrKeyboardActive);
    setIfDefined(context.prKeyboardOctave, setPrKeyboardOctave);
    setIfDefined(context.prKeyboardCollapsed, setPrKeyboardCollapsed);
    // RELOAD
  }
  function pianoRollContext_Reset() {
    pianoRollContext_Load(pianoRoll_FactoryValues);
  }
  // D-FUNC

  const whiteKeyNames = ["C", "D", "E", "F", "G", "A", "B"];
  const blackKeyNames = ["C#", "D#", "F#", "G#", "A#"];
  const allKeyNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const rowRatios = [1.22, 1.22, 1.05, 1.15, 1.05, 1.18, 1.05, 1.22, 1.2, 1.25, 1.25, 1];
  const octavesAmount = 7;
  const minPrRowHeight = 10;
  const maxPrRowHeight = 80;
  // D-CONST

  const [prPixelsPerMs, setPrPixelsPerMs] = useState<number>(pianoRoll_FactoryValues.prPixelsPerMs);
  const [prRowHeight, setPrRowheight] = useState<number>(pianoRoll_FactoryValues.prRowHeight);
  const [prPlayheadPosition, setPrPlayheadMs] = useState(pianoRoll_FactoryValues.prPlayheadPosition);
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [regionLockId, setRegionLockId] = useState<number | null>(pianoRoll_FactoryValues.regionLockId);
  const [prSnapBeatFactor, setPrSnapBeatFactor] = useState<number>(pianoRoll_FactoryValues.prSnapBeatFactor);
  const [prSnapValue, setPrSnapValue] = useState<number>(pianoRoll_FactoryValues.prSnapValue);
  const [prQuantizeFactor, setPrQuantizeFactor] = useState<number>(pianoRoll_FactoryValues.prQuantizeFactor);
  const [prTimelineLocatorMs, setprTimelineLocatorMs] = useState<number | null>(null);
  const [prPlayNotes, setPrPlayNotes] = useState<string[]>([]);
  const [prKeyboardActive, setPrKeyboardActive] = useState<boolean>(false);
  const [prKeyboardOctave, setPrKeyboardOctave] = useState<number>(4);
  const [prKeyboardNotes, setPrKeyboardNotes] = useState<string[]>([]);
  const [prKeyboardCollapsed, setPrKeyboardCollapsed] = useState<boolean>(true);
  // D-STATE

  const prRowContainer = useRef<HTMLDivElement | null>(null);
  const prTimelineRef = useRef<HTMLDivElement | null>(null);
  const prGridRef = useRef<HTMLDivElement | null>(null);
  const prKeyHeadersContainerRef = useRef<HTMLDivElement | null>(null);
  const midiDivsRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prLoopBarRef = useRef(null);
  const prMidiEventPlayers = useRef<Map<number, MidiEventPreviewPlayer>>(new Map());
  // D-REF

  function pianoRoll_GetSavedValues(): PianoRoll_SavedValues_Type {
    return {
      prPlayheadPosition,
      prPixelsPerMs,
      prRowHeight,
      regionLockId,
      prSnapBeatFactor,
      prSnapValue,
      prQuantizeFactor,
      prKeyboardActive,
      prKeyboardOctave,
      prKeyboardCollapsed,
      // SAVE
    };
  }

  const value: PianoRollContext_Type = {
    pianoRollContext_Load,
    pianoRollContext_Reset,
    pianoRoll_GetSavedValues,
    // V-FUNC

    minPrRowHeight,
    maxPrRowHeight,
    whiteKeyNames,
    allKeyNames,
    blackKeyNames,
    octavesAmount,
    rowRatios,
    // V-CONST

    prPixelsPerMs,
    setPrPixelsPerMs,
    prRowHeight,
    setPrRowheight,
    selectedNotes,
    setSelectedNotes,
    prPlayheadPosition,
    setPrPlayheadMs,
    regionLockId,
    setRegionLockId,
    prSnapBeatFactor,
    setPrSnapBeatFactor,
    prSnapValue,
    setPrSnapValue,
    prQuantizeFactor,
    setPrQuantizeFactor,
    prTimelineLocatorMs,
    setprTimelineLocatorMs,
    prPlayNotes,
    setPrPlayNotes,
    prKeyboardActive,
    setPrKeyboardActive,
    prKeyboardOctave,
    setPrKeyboardOctave,
    prKeyboardNotes,
    setPrKeyboardNotes,
    prKeyboardCollapsed,
    setPrKeyboardCollapsed,
    // V-STATE

    prRowContainer,
    prLoopBarRef,
    prMidiEventPlayers,
    prTimelineRef,
    prGridRef,
    midiDivsRefs,
    prKeyHeadersContainerRef,
    // V-REF
  };

  return <PIANOROLLCONTEXT_OBJECT.Provider value={value}>{children}</PIANOROLLCONTEXT_OBJECT.Provider>;
}
