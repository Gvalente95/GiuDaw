import { Track } from "models/track/type";
import MxModuleSlot from "../moduleSlot/ModuleSlot";

export function TrackColumnInstrumentSection({ track }: { track: Track }) {
  return (
    <div className="mx-track-column__section mx-track-column__section--instrument">
      <div className={`mx-track-column__container${track.type === "midi" ? "" : "--empty"}`}>
        <div className="mx-track-column__slot-container" style={{ marginTop: "10px" }}>
          {track.type === "midi" && <div className={`mx-track-column__slot`}>{<MxModuleSlot track={track} slot={{ type: "instrument", idx: 0 }} />}</div>}
        </div>
      </div>
    </div>
  );
}
