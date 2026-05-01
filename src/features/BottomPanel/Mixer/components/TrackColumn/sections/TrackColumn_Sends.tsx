import { Track } from "models/track/type";
import MxModuleSlot from "../moduleSlot/ModuleSlot";

export function TrackColumnSends({ track }: { track: Track }) {
  const sendAmount = Math.max(track.sends.length + 1, 4);

  return (
    <div className="mx-track-column__section mx-track-column__section--sends">
      {
        <div className="mx-track-column__container">
          <div className="mx-track-column__label">Sends</div>
          <div className="mx-track-column__slot-container">
            {[...Array(sendAmount)].map((_, i) => (
              <MxModuleSlot key={`send${i}mxSlot`} track={track} slot={{ type: "send", idx: i }} />
            ))}
          </div>
        </div>
      }
    </div>
  );
}
