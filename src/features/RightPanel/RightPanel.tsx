import MmMediaManager from "./Media-manager/MediaManager";
import { RightMenuBar } from "shared/ui/Containers/MenuBar/RightMenuBar";

import "./style.css";

export function RightPanel() {
  return (
    <RightMenuBar>
        <MmMediaManager />
    </RightMenuBar>
  );
}
