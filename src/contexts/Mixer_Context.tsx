import { createContext, ReactNode, SetStateAction, useContext, useRef, useState } from "react";
import type { MxDraggedSlot } from "features/BottomPanel/Mixer/components/TrackColumn/moduleSlot/type";
import type { TrackModuleCategories } from "models/track/module/type";
import { TrackDragPreview, getFactoryTrackDragPreview } from "./TrackLane_Context";

export interface MixerContext_SavedValues_Type {
  // FT-CONST
  // FT-STATE
  // FT-REF
}
const mixerContext_FactoryValues = {
  // F-CONST
  // F-STATE
  // F-REF
};

export interface MixerContext {
  MixerContext_Load: (context: any) => void;
  MixerContext_Reset: () => void;
  MixerContext_GetSavedValues: () => MixerContext_SavedValues_Type;
  // T-FUNC

  // T-CONST
  draggedSlot: MxDraggedSlot;
  setDraggedSlot: React.Dispatch<SetStateAction<MxDraggedSlot | null>>;
  draggedTarget: { trackId: number; slotIdx: number; type: TrackModuleCategories };
  setDraggedTarget: React.Dispatch<SetStateAction<MxDraggedSlot | null>>;
  mxTrackDragPreview: TrackDragPreview;
  setMxTrackDragPreview: React.Dispatch<React.SetStateAction<TrackDragPreview>>; // addToCtx.js
  // T-STATE
  mixerRef: React.RefObject<HTMLDivElement | null>;
  // T-REF
}
const MixerContextObject = createContext<MixerContext | undefined>(undefined);

export function useMixerContext(): MixerContext {
  const ctx = useContext(MixerContextObject);
  if (!ctx) throw new Error("useMixerContext must be used within MIXER_PROVIDER");
  return ctx;
}

export function MIXER_PROVIDER({ children }: { children: ReactNode }) {
  function MixerContext_Load(context: MixerContext_SavedValues_Type) {
    // RELOAD
  }
  function MixerContext_Reset() {
    MixerContext_Load(mixerContext_FactoryValues);
  }
  function MixerContext_GetSavedValues(): MixerContext_SavedValues_Type {
    return {
      // SAVE
    };
  }

  // D-CONST
  const [draggedSlot, setDraggedSlot] = useState<any>(null);
  const [draggedTarget, setDraggedTarget] = useState<any>(null);
  const [mxTrackDragPreview, setMxTrackDragPreview] = useState<TrackDragPreview>(getFactoryTrackDragPreview()); // addToCtx.js
  // D-STATE
  // D-REF
  const mixerRef = useRef<HTMLDivElement | null>(null);

  const value = {
    MixerContext_Load,
    MixerContext_Reset,
    MixerContext_GetSavedValues,
    // V-FUNC

    // V-CONST

    draggedSlot,
    setDraggedSlot,
    mxTrackDragPreview,
    setMxTrackDragPreview, // addToCtx.js
    // V-STATE

    draggedTarget,
    setDraggedTarget,
    mixerRef,
    // V-REF
  };

  return <MixerContextObject.Provider value={value}>{children}</MixerContextObject.Provider>;
}
