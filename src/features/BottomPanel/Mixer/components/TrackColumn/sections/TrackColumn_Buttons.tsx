import { Track } from "models/track/type";
import { useTrackButtons } from "shared/ui";

export function TrackColumnButtons({ track }: { track: Track }) {
  const { soloClassName, muteClassName, recClassName, monitorClassName, handleSoloMouseDown, handleMuteMouseDown, handleRecMouseDown, handleMonitorMouseDown } = useTrackButtons(track);

  return (
    <>
      <div style={{ position: "relative", display: "flex", flexDirection: "row", alignItems: "flex-end" }}>
        <div className={soloClassName} style={{ height: "100%" }} onMouseDown={handleSoloMouseDown}>
          S
        </div>
        <div className={muteClassName} style={{ height: "100%" }} onMouseDown={handleMuteMouseDown}>
          M
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "row", alignItems: "flex-end" }}>
        <div className={recClassName} style={{ width: "50%", height: "100%" }} onMouseDown={handleRecMouseDown}>
          R
        </div>
        <div className={monitorClassName} style={{ width: "50%", height: "100%" }} onMouseDown={handleMonitorMouseDown}>
          I
        </div>
      </div>
    </>
  );
}
