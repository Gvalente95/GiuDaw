import type { GlobalContextMerged } from "contexts/_index";
import type { Track, TrackType } from "models/track/type";
import type { Automation } from "models/Automation";

import { createTrack } from "models/track/factory";
import { createAutomations } from "models/Automation";

function isAutomationArray(v: any): v is Automation[] {
  return Array.isArray(v) && v.every((a) => a && typeof a.param === "string" && Array.isArray(a.anchors));
}

export function hydrateTrack(raw: any, ctx?: GlobalContextMerged): Track {
  const trackType = (raw?.type ?? "audio") as TrackType;

  const tr = createTrack(trackType, {
    label: raw?.label,
    volume: raw?.volume,
    gain: raw?.gain,
    isMute: raw?.isMute,
    isSolo: raw?.isSolo,
    isMon: raw?.isMon,
    isRecReady: raw?.isRecReady,
    isHidden: raw?.isHidden,
    pan: raw?.pan,
    sends: Array.isArray(raw?.sends) ? [...raw.sends] : [],
    midiTransformerModules: Array.isArray(raw?.midiTransformerModules) ? [...raw.midiTransformerModules] : [],
    effectModules: Array.isArray(raw?.effects) ? [...raw.effects] : [],
    instrumentModule: null,
    inputBusId: raw?.inputBusId,
    outputBusId: raw?.outputBusId,
    automations: isAutomationArray(raw?.automations) ? [...raw.automations] : [],
  });

  if (typeof raw?.id === "number") tr.id = raw.id;
  return createAutomations(tr);
}
