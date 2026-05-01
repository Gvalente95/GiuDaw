import { Track } from "models/track/type";
import MxModuleSlot from "../moduleSlot/ModuleSlot";

export function TrackColumnEffects({ track }: { track: Track }) {
  const fxAmount = Math.max(track.effectModules.length + 1, 6);

  return (
    <div className="mx-track-column__section mx-track-column__section--effects">
      {
        <div className="mx-track-column__container">
          <div className="mx-track-column__label">FX</div>
          <div className="mx-track-column__slot-container">
            {[...Array(fxAmount)].map((_, i) => (
              <MxModuleSlot key={`fx${i}mxSlot`} track={track} slot={{ type: "fx", idx: i }} />
            ))}
          </div>
        </div>
      }
    </div>
  );
}
