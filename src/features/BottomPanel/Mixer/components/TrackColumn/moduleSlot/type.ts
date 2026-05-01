import { Track } from "models/track/type";
import { TrackModuleSlot } from "models/track/module/type";

export interface MxDraggedSlot {
  shown: boolean;
  x: number;
  y: number;
  rx: number;
  ry: number;
  ref: React.Ref<HTMLDivElement>;
  track: Track;
  slot: TrackModuleSlot;
}
