import { useGlobalContextMerged } from "contexts/_index";
import { TrackEditor } from "./TrackEditor/TrackEditor";
import RoutingPanel from "./Routing-panel";
import { LeftMenuBar } from "shared/ui/Containers/MenuBar/LeftMenuBar";

import "./style.css";

export function LeftPanel() {
  const { leftPanelCurrent } = useGlobalContextMerged();

  return (
    <LeftMenuBar>
      <div className="left-panel">{leftPanelCurrent === "track-editor" ? <TrackEditor /> : <RoutingPanel />}</div>
    </LeftMenuBar>
  );
}
