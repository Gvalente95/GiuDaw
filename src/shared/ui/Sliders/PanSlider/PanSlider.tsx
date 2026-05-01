import { CSSProperties, useRef } from "react";

import type { Track } from "models/track/type";

import { useGlobalContextMerged } from "contexts/Global_Context";
import { useMouseHandlers } from "hooks/useMouseHandler";
import { findTrackAutomation, getAutomatizedValue } from "models/Automation";
import { setTrackOrSelectionProperty } from "models/track/utils/set";

import "./style.css";

interface PanButtonProps {
  trackData: Track;
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
}
export function PanSlider({ trackData, width = 80, height = 20 }: PanButtonProps) {
  const allContextMerged = useGlobalContextMerged();
  const { isPaused } = allContextMerged;

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const sliderStyle: CSSProperties = { width, height };
  const maxPan = 1;
  var pan = trackData.pan;
  if (!isPaused) pan = getAutomatizedValue(findTrackAutomation(trackData, "pan", allContextMerged), trackData.pan, allContextMerged);

  function setPanFromClientX(e: MouseEvent) {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    if (e.altKey) {
      trackData.pan = 0;
      setTrackOrSelectionProperty(trackData, "pan", 0, allContextMerged);
      return;
    }
    const x = e.clientX;

    const localX = Math.max(0, Math.min(rect.width, x - rect.left));
    const normalized = localX / rect.width;
    const panValue = normalized * (maxPan * 2) - maxPan;
    setTrackOrSelectionProperty(trackData, "pan", panValue, allContextMerged);
  }

  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (mouseEvent) => {
      setPanFromClientX(mouseEvent);
    },
    onDrag: (mouseEvent) => {
      setPanFromClientX(mouseEvent);
    },
  });

  const normalizedPan = Math.max(-1, Math.min(1, pan / maxPan));
  const knobLeftPercent = (normalizedPan + 1) * 50;
  const indicatorLeftPercent = normalizedPan >= 0 ? 50 : 50 + normalizedPan * 50;
  const indicatorWidthPercent = Math.abs(normalizedPan) * 50;

  return (
    <div ref={sliderRef} onMouseDown={handleMouseDown} style={sliderStyle} className="PanSlider">
      <div
        className="PanSlider__value"
        style={{
          left: `${indicatorLeftPercent}%`,
          width: `${indicatorWidthPercent}%`,
        }}
      />
      <div
        className="PanSlider__knob"
        style={{
          left: `${knobLeftPercent}%`,
        }}
      />
      <div className="PanSlider__labels">
        <span className="PanSlider__label PanSlider__label--left">L</span>
        <span className="PanSlider__label PanSlider__label--center">{}</span>
        <span className="PanSlider__label PanSlider__label--right">R</span>
      </div>
    </div>
  );
}

export default PanSlider;
