import { useEffect } from "react";
import { useTrackLaneContext } from "features/Track-lane/context";
import { useDataContext } from "contexts/_index";
import TrRegion from "./Region/Region";
import TrTimelineAutomationsRow from "../AutomationRow/AutomationRow";

import type { Automation } from "models/Automation/type";

import "./style.css";

function TrRegionsContainer({ idx, isDragging = false }: { idx: number; isDragging?: boolean }) {
  const { timelineMaxScrollMs, pixelsPerMs, showHiddenTracks, rowHeights, defaultRowHeight } = useTrackLaneContext();
  const { selectedTracksIndexes, regions, tracks } = useDataContext();
  const w = timelineMaxScrollMs * pixelsPerMs;

  useEffect(() => {}, [timelineMaxScrollMs]);

  const track = tracks[idx];
  const param = track.editAutoParam.param;
  var displayedAutomations: Automation[] = [];
  if (track.editAutoParam.shown && param !== "none") {
    if (param === "all") {
      displayedAutomations = track.automations;
    } else {
      var autom = track.automations.find((autom) => autom.param.toLowerCase() === param.toLowerCase());
      if (autom) displayedAutomations.push(autom);
    }
  }

  const trackIsSelected = selectedTracksIndexes.includes(idx);

  return (
    <div
      key={`track-content-${idx}`}
      className={`tr-row__content${isDragging ? " tr-row__content--dragging" : ""}`}
      style={{ height: rowHeights[idx] ?? defaultRowHeight, width: w, position: "relative", zIndex: 1 }}
    >
      {trackIsSelected && <div className="tr-row__highlight" />}
      {displayedAutomations.length
        ? displayedAutomations.map((a, _) => (
            <div key={`key${idx}_${_}`} style={{ position: "absolute" }}>
              <TrTimelineAutomationsRow height={rowHeights[idx]} automation={a} track={track} />
            </div>
          ))
        : null}

      <div style={{ bottom: "-2px" }} className="tr-row__separator"></div>
      {regions
        .filter((region) => region.trackIndex === idx && (showHiddenTracks || !tracks[region.trackIndex].isHidden))
        .map((region, j) => (
          <TrRegion region={region} ghostMode={false} key={region.id + "trRegion" + j} />
        ))}
    </div>
  );
}

export default TrRegionsContainer;
