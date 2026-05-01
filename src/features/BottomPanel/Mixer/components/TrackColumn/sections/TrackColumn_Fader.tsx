import { Track } from "models/track/type";
import { VolumeSlider, VuMeter } from "shared/ui";

export function TrackColumnFader({ track, index }: { track: Track; index: number }) {
  return (
    <div style={{ height: 180 }} className="mx-track-column__section mx-track-column__section--fader">
      <div style={{ position: "relative", display: "flex", flexDirection: "row", alignItems: "flex-end", gap: 15, left: 10 }}>
        <VolumeSlider height={140} width={20} index={index} direction="vertical" />
        <VuMeter trackId={track.id} height={140} />
      </div>
    </div>
  );
}
