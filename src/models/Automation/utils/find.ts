import { GlobalContextMerged } from "contexts/_index";
import { Track } from "../../track/type";
import type { Automation } from "models/Automation";

export function findAutomation(automations: Automation[], param: string): Automation | undefined {
  if (!param || !param.length || !automations.length) return undefined;
  return automations.find((a) => a.param.toLowerCase() === param.toLowerCase());
}

export function findTrackAutomation(track: Track, param: string, ctx: GlobalContextMerged): Automation | undefined {
  if (track.type === "master") {
    return findAutomation(ctx.globalAutomations, param);
  }
  return findAutomation(track.automations, param);
}
