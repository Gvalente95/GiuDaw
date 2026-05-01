import { Track } from "models/track/type";
import { getBusesOptions, getBusLabel } from "../busOptions";
import { useGlobalContextMerged } from "contexts/_index";
import { DropDownMenuButton } from "shared/ui";

export function TrackColumnOut({ track }: { track: Track }) {
  const ctx = useGlobalContextMerged();
  const { buses } = ctx;
  return (
    <div className="mx-track-column__section mx-track-column__section--name">
      <DropDownMenuButton style={{ fontSize: "9px", borderRadius: 0, width: "100%", height: "100%" }} label={getBusLabel(track, false, buses)} options={getBusesOptions(track, false, ctx)} />
    </div>
  );
}
