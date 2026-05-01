import { DropDownMenuButton } from "shared/ui";
import { getBusesOptions, getBusLabel } from "../busOptions";
import { Track } from "models/track/type";
import { useGlobalContextMerged } from "contexts/_index";

export function TrackColumnInput({ track }: { track: Track }) {
  const ctx = useGlobalContextMerged();
  const { buses } = ctx;
  return (
    <div className="mx-track-column__section mx-track-column__header">
      <DropDownMenuButton
        style={{ fontSize: "9px", backgroundColor: "var(--secondary-color)", borderRadius: 0, width: "100%", height: "100%" }}
        label={getBusLabel(track, true, buses)}
        options={getBusesOptions(track, true, ctx)}
      />
    </div>
  );
}
