import type { Track } from "models/track/type";

import { useGlobalContextMerged } from "contexts/_index";
import { setTrackLabel } from "models/track/utils/set";
import { EditableText } from "shared/ui";
import { getScaledFontSize, truncateLabel } from "utils";

export function TrackColumnName({ track }: { track: Track }) {
  const ctx = useGlobalContextMerged();
  const { setTracks } = ctx;

  const label = truncateLabel(track.label, false, 12);
  const computedStyle = {
    backgroundColor: track.color,
    fontSize: getScaledFontSize(100, label, 0, 8, 10),
  };

  return (
    <div className="mx-track-column__section mx-track-column__section--name" style={computedStyle}>
      <EditableText style={{ color: "black" }} text={track.label} onRename={(nextLabel) => setTrackLabel(track, nextLabel, setTracks)} />
    </div>
  );
}
