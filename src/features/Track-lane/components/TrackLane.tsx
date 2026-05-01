import { Group, Panel } from "react-resizable-panels";

import { useTrackLaneContext } from "features/Track-lane/context";
import TrHeaders from "./headers/Headers";
import TrTimeline from "./timeline/Timeline";
import { useBpmUpdater, useTimelinePanelScrollLimits, useWheelZoom } from "./hooks";
import { Separator } from "react-resizable-panels";

import "style/Panel.css";
import "./style.css";

function TrackLanePanel() {
  const trackPanelContext = useTrackLaneContext();
  const { tracklanePanelRef } = trackPanelContext;

  useBpmUpdater();
  useTimelinePanelScrollLimits(trackPanelContext);
  useWheelZoom();
  return (
    <div ref={tracklanePanelRef} className="tr-track-panel" id="track-lane__full" style={{ width: "100%", height: "100%" }}>
      <Group orientation="horizontal" style={{ width: "100%", height: "100%" }}>
        <Panel collapsible collapsedSize={10} defaultSize={300} minSize={300} maxSize={300}>
          <TrHeaders />
        </Panel>
        <div className="track-lane__separator" />
        <Separator disabled />
        <Panel>
          <TrTimeline />
        </Panel>
      </Group>
    </div>
  );
}

export default TrackLanePanel;
