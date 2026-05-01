import { useRef, useState } from "react";
import { useGlobalContextMerged, useDataContext } from "contexts/_index";

import { Region, regionTypeColors } from "models/region/type";

import { useTrackLaneContext } from "features/Track-lane/context";

import { useTrRegionDrag } from "./useRegionDrag";
import { useRegionHooks } from "./useRegionUpdater";

import { setContextMenuOnTimeline } from "shared/ui";
import { buildTrTimelineCtxOpts } from "shared/contextMenuOptions";
import { TrRegionImage } from "./Image/RegionImage";
import { TrRegionHeader } from "./Header/RegionHeader";

import "./style.css";
import { getRegionWidthMs } from "models/region/utils";

function TrRegion({ region, ghostMode = false }: { region: Region; ghostMode: boolean }) {
  const allContextMerged = useGlobalContextMerged();
  const trackPanelContext = useTrackLaneContext();
  const { regionRefs, showRegionHeader, pixelsPerMs } = trackPanelContext;
  const { selectedRegionIds, setSelectedRegionIds } = useDataContext();

  const resizeDirection = useRef(0);
  const [isMoving, setIsMoving] = useState(false);
  const { mouseDownDragHandler } = useTrRegionDrag({ regionData: region, setIsMoving: setIsMoving, resizeDirection, setResizeDirection: setResizeDirection });
  const { isAltPressed, left } = useRegionHooks(region);

  const id = region.id;
  const width = getRegionWidthMs(region) * pixelsPerMs;
  const displayWidth = ghostMode ? Math.max(24, Number.isFinite(width) ? width : 0) : width;
  const displayLeft = ghostMode ? 0 : left;
  const isRegionSelected = selectedRegionIds.includes(id);
  const isOriginal = region.originalId === undefined;
  const showImage = isOriginal || isAltPressed;
  const isDragged = ghostMode || !isOriginal || (isMoving && resizeDirection.current === 0);
  const isRecording = region.isRecording;
  const hasResizers = width > 2 && !isRecording;

  function setResizeDirection(val: number) {
    resizeDirection.current = val;
    if (val !== 0 && !selectedRegionIds.includes(region.id)) setSelectedRegionIds([region.id]);
  }

  if (!isAltPressed && !isOriginal) return <div></div>;
  return (
    <div
      ref={(el) => {
        regionRefs.current[region.id] = el;
      }}
      className={`tr-region${isRegionSelected ? " tr-region--selected" : ""}${isDragged ? " tr-region--dragged" : ""}${isRecording ? ` tr-region--recording` : ""}`}
      style={{ backgroundColor: regionTypeColors[region.type], left: displayLeft, width: displayWidth, zIndex: isRegionSelected ? 20 : 10 }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        mouseDownDragHandler(e.nativeEvent);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenuOnTimeline(e.nativeEvent, buildTrTimelineCtxOpts(e.nativeEvent, region, allContextMerged), allContextMerged);
      }}
    >
      {hasResizers && <div className="tr-region__resizer tr-region__resizer--left" onMouseDownCapture={() => setResizeDirection(-1)} style={{ width: width < 10 ? 1 : width < 20 ? 2 : 4 }} />}
      <div className="tr-region--container">
        {showRegionHeader && <TrRegionHeader width={width} region={region} isSelected={isRegionSelected} />}
        {showImage && <TrRegionImage region={region} ctx={allContextMerged} />}
      </div>
      {hasResizers && <div className="tr-region__resizer tr-region__resizer--right" onMouseDownCapture={() => setResizeDirection(1)} style={{ width: width < 10 ? 1 : width < 20 ? 2 : 4 }} />}
    </div>
  );
}

export default TrRegion;
