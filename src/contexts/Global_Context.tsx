import { ApiContextType, useApiContext } from "./Api_Context";
import { SettingsContext_Type, SettingsContext_SavedValues_Type, useSettingsContext } from "./Settings_Context";
import { TrackLaneContext_Type, TrackLane_SavedValues_Type, useTrackLaneContext } from "./TrackLane_Context";
import { MediaContext_Type, MediaContext_SaveType, useMediaContext } from "./Media_Context";
import { PianoRollContext_Type, PianoRoll_SavedValues_Type, usePianoRollContext } from "./PianoRoll_Context";
import { MixerContext, MixerContext_SavedValues_Type, useMixerContext } from "./Mixer_Context";
import { DataContext_Type, DataContext_SavedValuesType, useDataContext } from "./Data_Context";
import { PlaybackContext_Type, usePlaybackContext } from "./Playback_Context";

export interface GlobalContext {
  apiContext: ApiContextType;
  mediaContext: MediaContext_Type;
  settingsContext: SettingsContext_Type;
  trackPanelContext: TrackLaneContext_Type;
  mixerContext: MixerContext;
  pianoRollContext: PianoRollContext_Type;
  dataContext: DataContext_Type;
  playbackContext: PlaybackContext_Type;
}
export type GlobalContextMerged = ReturnType<typeof useSettingsContext> &
  ReturnType<typeof useTrackLaneContext> &
  ReturnType<typeof useMediaContext> &
  ReturnType<typeof useApiContext> &
  ReturnType<typeof useMixerContext> &
  ReturnType<typeof usePianoRollContext> &
  ReturnType<typeof useDataContext> &
  ReturnType<typeof usePlaybackContext>;

export type GlobalContextArray = [
  ReturnType<typeof useSettingsContext>,
  ReturnType<typeof useTrackLaneContext>,
  ReturnType<typeof useMediaContext>,
  ReturnType<typeof useApiContext>,
  ReturnType<typeof useMixerContext>,
  ReturnType<typeof usePianoRollContext>,
  ReturnType<typeof useDataContext>,
  ReturnType<typeof usePlaybackContext>,
];

export function useGlobalContext(): GlobalContext {
  const apiContext = useApiContext();
  const mediaContext = useMediaContext();
  const settingsContext = useSettingsContext();
  const trackPanelContext = useTrackLaneContext();
  const mixerContext = useMixerContext();
  const pianoRollContext = usePianoRollContext();
  const dataContext = useDataContext();
  const playbackContext = usePlaybackContext();
  return { settingsContext, trackPanelContext, mediaContext, apiContext, mixerContext, pianoRollContext, dataContext, playbackContext };
}

export function useGlobalContextMerged(): GlobalContextMerged {
  const { settingsContext, trackPanelContext, mediaContext, apiContext, mixerContext, pianoRollContext, dataContext, playbackContext } = useGlobalContext();
  return { ...settingsContext, ...trackPanelContext, ...mediaContext, ...apiContext, ...mixerContext, ...pianoRollContext, ...dataContext, ...playbackContext };
}

export function useGlobalContextArray(): GlobalContextArray {
  const { settingsContext, trackPanelContext, mediaContext, apiContext, mixerContext, pianoRollContext, dataContext, playbackContext } = useGlobalContext();
  return [settingsContext, trackPanelContext, mediaContext, apiContext, mixerContext, pianoRollContext, dataContext, playbackContext];
}

export type PartialGlobalContextMerged = TrackLane_SavedValues_Type &
  SettingsContext_SavedValues_Type &
  PianoRoll_SavedValues_Type &
  DataContext_SavedValuesType &
  MixerContext_SavedValues_Type &
  MediaContext_SaveType &
  TrackLane_SavedValues_Type;
