import { useEffect } from "react";
import { useGlobalContextMerged } from "contexts/_index";
import { Panel, Group } from "react-resizable-panels";
import { focusPrRegion, usePrWheelZoom } from "./utils";
import PrRowContainer from "./RowContainer/RowContainer";
import PrSideMenu from "./SideMenu/SideMenu";
import { SouthMenuBar } from "shared/ui/Containers/MenuBar/SouthMenuBar";

import "style/Panel.css";
import "./style.css";

function PianoRoll() {
  const allContextMerged = useGlobalContextMerged();
  const { regions, regionLockId } = allContextMerged;

  useEffect(() => {
    if (regionLockId !== null) {
      const reToFollow = regions.find((r) => r.id === regionLockId);
      if (reToFollow) focusPrRegion(reToFollow, allContextMerged);
    }
  }, [regions, regionLockId]);

  usePrWheelZoom(allContextMerged);

  return (
    <div className="panel pr-piano-roll">
      <Group orientation="horizontal">
        <Panel collapsible collapsedSize={0} minSize={200} maxSize={200} defaultSize={200}>
          <PrSideMenu />
        </Panel>
        <Panel>
          <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
            <div style={{ flex: 1, minHeight: 0 }}>
              <PrRowContainer />
            </div>
          </div>
        </Panel>
      </Group>
    </div>
  );
}

export default PianoRoll;
