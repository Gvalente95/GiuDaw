import { Track } from "models/track/type";
import MxModuleSlot from "../moduleSlot/ModuleSlot";

export function TrackColumnMidiTransformers({ track }: { track: Track }) {
  const slotAmount = Math.max(track.midiTransformerModules.length + 1, 6);

  return (
    <div className="mx-track-column__section mx-track-column__section--midi-transformers">
      {
        <div className={`mx-track-column__container${track.type === "midi" ? "" : "empty"}`}>
          {track.type === "midi" && <div className="mx-track-column__label">MIDI</div>}
          <div className="mx-track-column__slot-container">
            {track.type === "midi" && [...Array(slotAmount)].map((_, i) => <MxModuleSlot key={`fx${i}mxSlot`} track={track} slot={{ type: "midi-transformer", idx: i }} />)}
          </div>
        </div>
      }
    </div>
  );
}
