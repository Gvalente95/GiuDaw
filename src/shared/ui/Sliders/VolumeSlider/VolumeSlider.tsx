import { useDataContext } from "contexts/Data_Context";

import VerticalSlider from "shared/ui/Sliders/VolumeSlider/VerticalSlider/VerticalSlider";
import { findTrackAutomation, getAutomatizedValue } from "models/Automation";
import { useGlobalContextMerged } from "contexts/Global_Context";
import { setTrackOrSelectionProperty } from "models/track/utils/set";

import { usePlaybackContext } from "contexts/_index";
import HorizontalSlider from "./HorizontalSlider/HorizontalSlider";

interface VolumeSliderProps {
  index: number;
  direction: string;
  width?: number | string | null;
  height?: number | string | null;
}
export function VolumeSlider({ index, direction = "vertical", width = null, height = null }: VolumeSliderProps) {
  const allContextMerged = useGlobalContextMerged();
  const { tracks, masterTrack } = useDataContext();
  const { isPaused } = usePlaybackContext();

  const track = index === -1 ? masterTrack : tracks[index];
  const wrapperStyle =
    direction === "vertical" ? { marginRight: "20px", marginTop: "10px" } : { marginRight: "0px", marginTop: "0px", width: "100%", height: "100%", display: "flex", alignItems: "flex-end" as const };

  var volume = track.volume;
  if (!isPaused) volume = getAutomatizedValue(findTrackAutomation(track, "volume", allContextMerged), track.volume, allContextMerged);

  return (
    <div style={wrapperStyle}>
      {direction === "vertical" ? (
        <VerticalSlider
          fillColor={"rgba(0, 0, 0, 0.93)"}
          backgroundColor={"rgba(0, 0, 0, 0.93)"}
          minValue={-48}
          maxValue={6}
          decimals={1}
          height={height ?? 80}
          width={4}
          sensitivity={1}
          value={volume}
          onChange={(v: number, e: MouseEvent | null | undefined) => {
            const newVolume = e && e.altKey ? 0 : v <= -48 ? -Infinity : v;
            setTrackOrSelectionProperty(track, "volume", newVolume, allContextMerged);
          }}
        />
      ) : (
        <HorizontalSlider
          fillColor={"rgba(0, 0, 0, 0.93)"}
          backgroundColor={"rgba(0, 0, 0, 0.93)"}
          minValue={-48}
          maxValue={6}
          decimals={1}
          height={4}
          width={width ?? 80}
          sensitivity={1}
          value={volume}
          onChange={(v: number, e: MouseEvent) => {
            const newVolume = e.altKey ? 0 : v <= -48 ? -Infinity : v;
            setTrackOrSelectionProperty(track, "volume", newVolume, allContextMerged);
          }}
        />
      )}
    </div>
  );
}

export default VolumeSlider;
