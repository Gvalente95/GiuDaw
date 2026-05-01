import { useEffect, useRef } from "react";
import { useGlobalContextMerged, useSettingsContext, useDataContext, useTrackLaneContext, usePlaybackContext } from "contexts/_index";

import { updateRegionPlayback } from "models/region/player/playback";
import { stopAllRegionPlayers } from "models/region/player/stop";
import { updateMetronome } from "services/playback/updateMetronome";
import { stopAllTrackPlayers } from "models/track/player/stop";
import { deleteAllTrackPlayers, deleteTracksPlayers } from "models/track/player/delete";
import { deleteAllRegionPlayers } from "models/region/player/delete";
import { updateTrackPlayer } from "models/track/player/update";
import { ensureTrackOutputs, ensureTrackPlayers } from "models/track/player/ensure";
import { useRecorder } from "./useRecorder";

function removeSilentPlayers(trackPlayersRef: any) {
  const idsToDelete = [];
  for (const [id, player] of trackPlayersRef.current.entries()) {
    if (!player.panVol || player.panVol.volume.value < 60) {
      idsToDelete.push(id);
    }
  }
  deleteTracksPlayers(idsToDelete, trackPlayersRef);
}
function useUpdatePlayback(startRecorder: () => void, recorderIsStarted: boolean) {
  const allContextMerged = useGlobalContextMerged();
  const { soloTogState, playheadMs } = useTrackLaneContext();
  const { tracks, regions } = useDataContext();
  const { bpm, signature } = useSettingsContext();
  const { metronomeActive, isPaused, isRecording, recStartMs, trackPlayersRef } = usePlaybackContext();

  const prevPlayPositionRef = useRef(playheadMs);

  useEffect(() => {
    if (isPaused) {
      if (trackPlayersRef.current.size) removeSilentPlayers(trackPlayersRef);
      return;
    }

    if (isRecording && !recorderIsStarted && playheadMs >= recStartMs - 50) startRecorder();

    updateMetronome(allContextMerged);

    const jump = Math.abs(playheadMs - prevPlayPositionRef.current) > 100;
    if (jump) deleteAllRegionPlayers(allContextMerged);

    tracks.forEach((t) => updateTrackPlayer(t, allContextMerged));
    regions.forEach((r) => updateRegionPlayback(r, allContextMerged));
    prevPlayPositionRef.current = playheadMs;
    return () => {};
    // eslint-disable-next-line
  }, [tracks, bpm, metronomeActive, signature, playheadMs, regions, isPaused, soloTogState]);
}

function useOnStopRecording(stopRecorder: () => void) {
  const { playheadMs } = useTrackLaneContext();
  const { setPendingPlayheadMs, isRecording } = usePlaybackContext();

  useEffect(() => {
    if (!isRecording) {
      setPendingPlayheadMs(playheadMs);
      stopRecorder();
      return;
    }
  }, [isRecording]);
}

function useOnPausePlayback() {
  const ctx = useGlobalContextMerged();
  const { isPaused } = usePlaybackContext();
  useEffect(() => {
    if (isPaused) {
      stopAllRegionPlayers(ctx);
      stopAllTrackPlayers(ctx);
    } else {
      ensureTrackPlayers(ctx);
      ensureTrackOutputs(ctx);
    }
  }, [isPaused]);
}
function useOnPlaybackStart() {
  const ctx = useGlobalContextMerged();

  useEffect(() => {
    return () => {
      deleteAllTrackPlayers(ctx);
      deleteAllRegionPlayers(ctx);
    };
    // eslint-disable-next-line
  }, []);
}
function usePlayback() {
  const { startRecorder, stopRecorder, recorderIsStarted } = useRecorder();

  useOnPlaybackStart();
  useOnStopRecording(stopRecorder);
  useOnPausePlayback();
  useUpdatePlayback(startRecorder, recorderIsStarted);
}

export default usePlayback;
