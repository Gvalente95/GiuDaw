import { createPortal } from "react-dom";

import { Region } from "models/region/type";
import TrRegion from "features/Track-lane/components/timeline/RegionsContainer/Region/Region";

import { useDraggedRegionHooks } from "./hooks";

import "./style.css";

function MmDraggedRegion({ draggedRegion }: { draggedRegion: Region }) {
  const { left, top, height } = useDraggedRegionHooks();
  const ghost = (
    <div className="mm-dragged-region" style={{ left: left, top: top, height: height }}>
      <TrRegion region={draggedRegion} ghostMode={true} />
    </div>
  );

  return createPortal(ghost, document.body);
}

export default MmDraggedRegion;
