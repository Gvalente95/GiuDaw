import { useEffect, useRef } from "react";

import { useGlobalContextMerged, useDataContext, useTrackLaneContext, useSettingsContext } from "contexts/_index";

import { SelBox, setContextMenuOnTimeline } from "shared/ui";
import { buildTrTimelineCtxOpts } from "shared/contextMenuOptions/TrackLane/trTimelinePanelCtx";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { setPlayPositionAtMouse } from "utils";

import TrRegionsContainer from "./RegionsContainer/RegionsContainer";
import TrTimelineBar from "./TimelineBar/TimelineBar";
import TrTimelineLoopBar from "./TimelineLoopBar/TimelineLoopBar";
import TrTimelineAutomationsRow from "./AutomationRow/AutomationRow";
import { calculateAnchorValue } from "models/Automation";
import { getVisibleTrackIndexes } from "models/track/utils/get";
import TrPlayhead from "./Playhead/Playhead";

import "./style.css";

function TrTimeline() {
  const allContextMerged = useGlobalContextMerged();
  const { lastClickedRef } = allContextMerged;
  const { globalAutomations } = useSettingsContext();
  const {
    timelineMaxScrollMs,
    tmTracksRowContainerRef,
    playheadMs,
    TrHeadersContainerRef,
    rowHeights,
    pixelsPerMs,
    trTimelinePanelRef,
    selBoxStart,
    setSelBoxStart,
    trackDragPreview,
    toolbarExpandData,
  } = useTrackLaneContext();
  const { setSelectedRegionIds } = useDataContext();
  const { lastClickedPanel } = useSettingsContext();
  const dragSet = new Set(trackDragPreview.trackIndexes);
  const orderedTrackIndexes = (() => {
    const base = getVisibleTrackIndexes(allContextMerged, false);
    if (!trackDragPreview.isActive || trackDragPreview.dropIndex == null) return base;

    const dragged = base.filter((idx) => dragSet.has(idx));
    if (!dragged.length) return base;

    const rest = base.filter((idx) => !dragSet.has(idx));
    const insertionPos = rest.filter((idx) => idx < trackDragPreview.dropIndex!).length;
    return [...rest.slice(0, insertionPos), ...dragged, ...rest.slice(insertionPos)];
  })();

  const automatatedParam = (toolbarExpandData.param || "").toLowerCase();
  const currentAutomation = globalAutomations.find((d) => d.param.toLowerCase() === automatatedParam);
  const y = useRef(0);

  useEffect(() => {
    if (currentAutomation) y.current = calculateAnchorValue(playheadMs, timelineMaxScrollMs, currentAutomation.anchors, currentAutomation.isBool ? true : false);
  }, [playheadMs]);

  const { mouseDownDragHandler } = useDragAutoScroll({
    onMouseDown: (e: MouseEvent) => {
      if (e.metaKey) setPlayPositionAtMouse(e, allContextMerged);
      else if (e.button === 0) {
        if (!e.shiftKey) setSelectedRegionIds([]);
        setSelBoxStart(e);
        lastClickedRef.current = "none";
      }
    },
  });

  useEffect(() => {
    const timelinePanel = trTimelinePanelRef.current;
    const tracksInfoPanel = TrHeadersContainerRef.current;
    if (!timelinePanel || !tracksInfoPanel) return;
    function syncScroll() {
      tracksInfoPanel!.scrollTop = timelinePanel!.scrollTop;
    }
    timelinePanel.addEventListener("scroll", syncScroll);
    return () => timelinePanel.removeEventListener("scroll", syncScroll);
  }, [trTimelinePanelRef, TrHeadersContainerRef]);

  return (
    <div className="tr-timeline-panel" ref={trTimelinePanelRef}>
      {selBoxStart && lastClickedPanel === "Main" && <SelBox e={selBoxStart} onUp={() => setSelBoxStart(null)} />}

      <div style={{ width: timelineMaxScrollMs * pixelsPerMs, flex: 1, minHeight: rowHeights[rowHeights.length], display: "flex", flexDirection: "column" }}>
        <TrTimelineLoopBar />
        {toolbarExpandData.shown && currentAutomation && y.current && (
          <div>
            <div className="tr-timeline--panel__automation-playhead" style={{ top: 80 * (1 - y.current) + 20, height: 80 * y.current + 40, left: pixelsPerMs * playheadMs }}>
              {/* {Number(y.current).toFixed(3)} */}
            </div>
            <TrTimelineAutomationsRow automation={currentAutomation} height={80} isGlobal={true} />
          </div>
        )}

        <TrTimelineBar />
        <div onMouseDown={(e) => mouseDownDragHandler(e.nativeEvent)} style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
          <div
            onContextMenu={(e) => setContextMenuOnTimeline(e.nativeEvent, buildTrTimelineCtxOpts(e.nativeEvent, null, allContextMerged), allContextMerged)}
            className="tr-timeline-panel__rows"
            ref={tmTracksRowContainerRef}
          >
            {orderedTrackIndexes.map((i) => (
              <TrRegionsContainer key={`trRow_${i}`} idx={i} isDragging={trackDragPreview.isActive && dragSet.has(i)} />
            ))}
          </div>
        </div>
        <TrPlayhead />
      </div>
    </div>
  );
}

export default TrTimeline;
