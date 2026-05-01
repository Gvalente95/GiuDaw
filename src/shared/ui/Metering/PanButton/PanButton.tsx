import { useState, useCallback } from "react";

import type { Track } from "models/track/type";

import { setTracksProperty } from "models/track/utils/set";
import { useGlobalContextMerged } from "contexts/_index";

import "./style.css";

interface PanButtonProps {
  trackData: Track;
  trackIndex: number;
}

function normalizePanValue(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  if (Math.abs(numeric) <= 1) return Math.max(-1, Math.min(1, numeric));
  return Math.max(-1, Math.min(1, numeric / 36));
}

export function PanButton({ trackData, trackIndex }: PanButtonProps) {
  const ctx = useGlobalContextMerged();
  const [isPressed, setIsPressed] = useState(false);
  const [pan, setPan] = useState<number>(normalizePanValue(trackData.pan));

  const handleWindowMouseMove = useCallback(
    (e: MouseEvent) => {
      document.body.style.cursor = "ns-resize";
      setPan((prev) => {
        const prevNum = normalizePanValue(prev);
        let next = prevNum + -e.movementY * 0.01;
        next = Math.max(-1, Math.min(1, next));
        setTracksProperty("pan", next, true, ctx);
        return next;
      });
    }, // eslint-disable-next-line
    [trackData, trackIndex],
  );

  function handleMouseDown(e: React.MouseEvent) {
    e.stopPropagation();
    setIsPressed(true);
    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);
  }

  function handleWindowMouseUp() {
    document.body.style.cursor = "";
    setIsPressed(false);
    window.removeEventListener("mousemove", handleWindowMouseMove);
    window.removeEventListener("mouseup", handleWindowMouseUp);
  }

  const radius = 12;
  const angle = ((pan + 1) / 2) * 240 - 120 - 90;
  const rad = (angle * Math.PI) / 180;
  const x = radius * Math.cos(rad);
  const y = radius * Math.sin(rad);

  return (
    <div onMouseDown={handleMouseDown} className={"ui-pan-button" + (isPressed ? " ui-pan-button--selected" : "")} style={{ position: "relative" }}>
      <div
        className="ui-pan-button__selector"
        style={{
          position: "absolute",
          left: `calc(50% + ${x}px)`,
          top: `calc(50% + ${y}px)`,
        }}
      />
      <span style={{ position: "relative", zIndex: 3, color: "#fff", fontWeight: 600 }}>{normalizePanValue(pan).toFixed(1)}</span>
    </div>
  );
}

export default PanButton;
