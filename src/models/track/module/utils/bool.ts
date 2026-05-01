import type { TrackModule } from "models/track/module/type";

export function isEmptyModule(module: TrackModule | null) {
  return !module || module.label.length === 0;
}
