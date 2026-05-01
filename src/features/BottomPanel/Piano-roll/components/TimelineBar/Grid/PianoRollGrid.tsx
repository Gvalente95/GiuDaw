import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { useTrackLaneContext } from "features/Track-lane/context";
import { useSettingsContext } from "contexts/_index";
import PrPlayhead from "./Playhead/Playhead";
import { useEffect, useState } from "react";

import "./style.css";

function PrGrid() {
  const { timelineMaxScrollMs } = useTrackLaneContext();
  const { bpm, signature } = useSettingsContext();
  const { prTimelineLocatorMs, prPixelsPerMs, prGridRef, prTimelineRef } = usePianoRollContext();
  const [gridHeight, setGridHeight] = useState<number>(0);
  const msPerBeat = 60000 / bpm;
  const majorEvery = signature[0];
  const grid = [];
  var gridWidth = timelineMaxScrollMs * prPixelsPerMs;

  useEffect(() => {
    const timelineEl = prTimelineRef?.current;
    if (!timelineEl) return;

    const updateHeight = () => {
      const next = timelineEl.getBoundingClientRect().height;
      setGridHeight(next > 0 ? next : 0);
    };

    updateHeight();
    const raf = window.requestAnimationFrame(updateHeight);
    const ro = new ResizeObserver(updateHeight);
    ro.observe(timelineEl);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [prTimelineRef]);

  const h = gridHeight + 22;
  for (let beat = 0; beat < 200; beat++) {
    const ms = beat * msPerBeat;
    const left = ms * prPixelsPerMs;
    if (beat % majorEvery === 0) {
      grid.push(
        <div key={"major-" + beat} className="pr-grid__line pr-grid__line--major" style={{ left, height: h }}>
          <div className="pr-grid__line-label">{beat}</div>
        </div>,
      );
    } else {
      grid.push(<div key={"minor-" + beat} className="pr-grid__line pr-grid__line--minor" style={{ left, height: h }} />);
    }
  }

  if (prTimelineLocatorMs) {
    const rounded_ms = Number(prTimelineLocatorMs).toFixed(2);
    const rounded_s = Number(prTimelineLocatorMs / 1000).toFixed(2);
    grid.push(
      <div
        key={"timeline-locator"}
        className={`pr-grid__line pr-grid__line--timeline-locator`}
        style={{
          left: prTimelineLocatorMs * prPixelsPerMs,
          height: h,
        }}
      >
        <div className="pr-grid__locator-label">{prPixelsPerMs < 1 ? `${rounded_s}s` : `${rounded_ms}ms`}</div>
      </div>,
    );
  }

  return (
    <div ref={prGridRef} style={{ position: "absolute", top: -20, left: 0, width: gridWidth, height: h, pointerEvents: "none", zIndex: 3, overflow: "hidden" }}>
      {grid}
      <PrPlayhead />
    </div>
  );
}

export default PrGrid;
