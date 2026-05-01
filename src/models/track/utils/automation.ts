import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";

import { findAutomation } from "models/Automation";

export function toggleShowTrackAutomations(track: Track, ctx: GlobalContextMerged, newState: boolean | null = null) {
  const { tracks, setTracks } = ctx;
  if (!newState) newState = !track.editAutoParam.shown;
  track.editAutoParam.shown = newState;
  setTracks(tracks);
}

export function toggleEnableTrackAutomation(track: Track, ctx: GlobalContextMerged, newState: boolean | null = null) {
  const { tracks, setTracks } = ctx;

  var automation = findAutomation(track.automations, track.editAutoParam.param);
  if (!automation) return;
  if (!newState) newState = !automation.active;
  automation.active = !automation.active;
  setTracks(tracks);
}

export function setSelectedTracksAutomationState(ctx: GlobalContextMerged, newState: boolean | null = null) {
  const { setTracks, selectedTracksIndexes } = ctx;

  setTracks((prev) =>
    prev.map((t, _) => {
      if (selectedTracksIndexes.includes(_)) {
        var automation = findAutomation(t.automations, t.editAutoParam.param);
        if (automation) automation.active = newState === null ? !automation.active : newState;
      }
      return t;
    }),
  );
}

export function setSelectedTracksAllAutomationsState(ctx: GlobalContextMerged, newState: boolean) {
  const { setTracks, selectedTracksIndexes } = ctx;

  setTracks((prev) =>
    prev.map((t, _) => {
      if (selectedTracksIndexes.includes(_)) {
        for (const auto of t.automations) auto.active = newState;
      }
      return t;
    }),
  );
}

export function setSelectedTracksAutomationDisplay(ctx: GlobalContextMerged, newState: boolean | null = null) {
  const { setTracks, selectedTracksIndexes } = ctx;

  setTracks((prev) =>
    prev.map((t, _) => {
      if (selectedTracksIndexes.includes(_)) {
        t.editAutoParam.shown = newState !== null ? newState : !t.editAutoParam.shown;
      }
      return t;
    }),
  );
}
