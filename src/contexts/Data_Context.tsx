import React, { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction } from "react";
import { PartialGlobalContextMerged } from "contexts/Global_Context";

import type { Region } from "models/region/type";
import type { Bus } from "models/Bus/type";
import type { Track } from "models/track/type";
import type { MidiEvent } from "models/MidiEvent/type";

import { setIfDefined } from "utils/edit/set";
import { hydrateMidiEventData } from "models/MidiEvent/utils/hydrate";
import { hydrateTrack } from "models/track/utils/hydration";
import { createTrack } from "models/track/factory";

import { hydrateRegion } from "models/region/utils/hydrate";
import { hydrateBus } from "models/Bus/hydrate";

export interface DataContext_SavedValuesType {
  // FT-CONST
  tracks: Track[];
  regions: Region[];
  midiEvents: MidiEvent[];
  masterTrack: Track;
  buses: Bus[];
  // FT-STATE
  // FT-REF
}
const DataContext_FactoryValues = {
  // F-CONST
  tracks: [],
  masterTrack: createTrack("master"),
  selectedTracksIndexes: [0],
  regions: [],
  selectedRegionIds: [],
  midiEvents: [],
  selectedMidiEventsIds: [],
  buses: [],
  // F-STATE
  // F-REF
};
export interface DataContext_Type {
  dataContext_GetSavedData: () => DataContext_SavedValuesType;
  dataContext_Reset: () => void;
  dataContext_Load: (context: DataContext_SavedValuesType) => void;
  // T-FUNC
  MaxRedoStackSize: number;
  // T-CONST
  masterTrack: Track;
  setMasterTrack: React.Dispatch<React.SetStateAction<Track>>;
  tracks: Track[];
  setTracks: Dispatch<SetStateAction<Track[]>>;
  regions: any[];
  setRegions: Dispatch<SetStateAction<Region[]>>;
  selectedTracksIndexes: number[];
  setSelectedTracksIndexes: Dispatch<SetStateAction<number[]>>;
  selectedRegionIds: number[];
  setSelectedRegionIds: Dispatch<SetStateAction<number[]>>;
  midiEvents: MidiEvent[];
  setMidiEvents: Dispatch<SetStateAction<MidiEvent[]>>;
  selectedMidiEventsIds: number[];
  setSelectedMidiEventsIds: Dispatch<SetStateAction<number[]>>;
  redoStack: PartialGlobalContextMerged[];
  setRedoStack: Dispatch<SetStateAction<PartialGlobalContextMerged[]>>;
  hasSaved: boolean;
  setHasSaved: Dispatch<SetStateAction<boolean>>;
  redoIndex: number;
  setRedoIndex: Dispatch<SetStateAction<number>>;
  tmpGlobalState: PartialGlobalContextMerged | null;
  setTmpGlobalState: Dispatch<SetStateAction<PartialGlobalContextMerged | null>>;
  trackSelectionAnchor: number | null;
  setTrackSelectionAnchor: Dispatch<React.SetStateAction<number | null>>;
  buses: Bus[];
  setBuses: Dispatch<React.SetStateAction<Bus[]>>;
  // T-STATE

  // T-REF
}

// eslint-disable-next-line
const DataContextObject = createContext<DataContext_Type | undefined>(undefined);

export function useDataContext(): DataContext_Type {
  const ctx = useContext(DataContextObject);
  if (!ctx) throw new Error("useDataContext must be used within DATA_PROVIDER");
  return ctx;
}

export function DATA_PROVIDER({ children }: { children: ReactNode }) {
  function dataContext_Load(context: DataContext_SavedValuesType) {
    if (context.masterTrack) setMasterTrack(hydrateTrack(context.masterTrack));

    const oldToNewRegionId: Record<number, number> = {};
    const oldToNewMidiEventId: Record<number, number> = {};
    const previousRegionsById = new Map<number, Region>(regions.map((region) => [region.id, region]));

    if (Array.isArray(context.buses) && context.buses.length) {
      setIfDefined(
        context.buses.map((busObj) => hydrateBus(busObj)),
        setBuses,
      );
    } else console.warn("Error => no context.buses in dataContext_Load");
    if (Array.isArray(context.tracks)) {
      setTracks(context.tracks.map((t: any) => hydrateTrack(t)));
    } else console.warn("Error => no context.tracks in dataContext_Load");
    if (Array.isArray(context.regions)) {
      const newRegions = context.regions.map((r: any) => hydrateRegion(r, previousRegionsById)).filter((r): r is Region => r !== null);
      for (const r of newRegions) oldToNewRegionId[r.id] = r.id;
      setRegions(newRegions);
      console.warn(newRegions);
    }
    if (Array.isArray(context.midiEvents)) {
      const regionsById = new Map<number, Region>((Array.isArray(context.regions) ? context.regions : []).map((r: any) => [r.id, r]));
      const newMidiEvents = context.midiEvents
        .map((m: any) => {
          const region = regionsById.get(m?.RegionDataId);
          return hydrateMidiEventData(m, typeof region?.startMs === "number" ? region.startMs : 0);
        })
        .filter((m): m is MidiEvent => m !== null);
      for (const me of newMidiEvents) oldToNewMidiEventId[me.id] = me.id;
      setMidiEvents(newMidiEvents);
    }

    // RELOAD
  }
  function dataContext_Reset() {
    dataContext_Load(DataContext_FactoryValues);
  }

  function dataContext_GetSavedData(): DataContext_SavedValuesType {
    return {
      masterTrack,
      tracks,
      regions,
      midiEvents,
      buses,
      // SAVE
    };
  }

  const [tracks, setTracks] = useState<Track[]>(DataContext_FactoryValues.tracks);
  const [masterTrack, setMasterTrack] = useState<Track>(DataContext_FactoryValues.masterTrack);
  const [regions, setRegions] = useState<Region[]>(DataContext_FactoryValues.regions);
  const [selectedTracksIndexes, setSelectedTracksIndexes] = useState<number[]>(DataContext_FactoryValues.selectedTracksIndexes);
  const [selectedRegionIds, setSelectedRegionIds] = useState<number[]>(DataContext_FactoryValues.selectedRegionIds);
  const [midiEvents, setMidiEvents] = useState<MidiEvent[]>(DataContext_FactoryValues.midiEvents);
  const [selectedMidiEventsIds, setSelectedMidiEventsIds] = useState<number[]>(DataContext_FactoryValues.selectedMidiEventsIds);
  const [redoStack, setRedoStack] = useState<PartialGlobalContextMerged[]>([]);
  const [redoIndex, setRedoIndex] = useState<number>(0);
  const [tmpGlobalState, setTmpGlobalState] = useState<PartialGlobalContextMerged | null>(null);
  const [trackSelectionAnchor, setTrackSelectionAnchor] = useState<number | null>(null);
  const [buses, setBuses] = useState<Bus[]>(DataContext_FactoryValues.buses);
  const [hasSaved, setHasSaved] = useState<boolean>(true);
  // D-STATE

  const MaxRedoStackSize = 100;
  // D-CONST
  const value: DataContext_Type = {
    // V-FUNC

    MaxRedoStackSize,
    // V-CONST

    tracks,
    setTracks,
    regions,
    setRegions,
    selectedTracksIndexes,
    setSelectedTracksIndexes,
    selectedRegionIds,
    setSelectedRegionIds,
    midiEvents,
    setMidiEvents,
    selectedMidiEventsIds,
    setSelectedMidiEventsIds,
    dataContext_GetSavedData,
    dataContext_Reset,
    dataContext_Load,
    masterTrack,
    setMasterTrack,
    redoStack,
    setRedoStack,
    redoIndex,
    setRedoIndex,
    tmpGlobalState,
    setTmpGlobalState,
    trackSelectionAnchor,
    setTrackSelectionAnchor,
    buses,
    setBuses,
    hasSaved,
    setHasSaved,
    // V-STATE

    // V-REF
  };

  return <DataContextObject.Provider value={value}> {children}</DataContextObject.Provider>;
}
