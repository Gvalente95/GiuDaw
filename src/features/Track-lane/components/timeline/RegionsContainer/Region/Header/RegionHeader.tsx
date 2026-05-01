import { useRef } from "react";

import type { AudioRegion, Region } from "models/region/type";

import { useGlobalContextMerged } from "contexts/_index";
import { clamp, getScaledLabel } from "utils";
import { useMouseHandlers } from "hooks/useMouseHandler";
import { setRegionProperty } from "models/region/utils/set";
import { buildAudioRegionImages, getRegionImage } from "models/region/utils/display";

import "./style.css";

export function useDragRegionGain({ region }: { region: Region }) {
  const ctx = useGlobalContextMerged();
  const gainRef = useRef(region.gain);
  const y = useRef(0);

  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (e) => {
      y.current = e.clientY;
      if (e.altKey) {
        gainRef.current = 0;
        setRegionProperty(region, "gain", 0, ctx);
        if (region.type === "audio") {
          buildAudioRegionImages(region as AudioRegion, ctx, getRegionImage(region, ctx).type, 0);
          ctx.setRegions((prev) => prev.map((r) => (r.id === region.id ? { ...r, images: region.images } : r)));
        }
      }
    },
    onDrag: (e) => {
      const deltaY = e.clientY - y.current;
      const sensitivity = 10;
      var gainDelta = sensitivity * Math.log10(1 + Math.abs(deltaY)) * -Math.sign(deltaY);
      gainDelta = -deltaY * 0.1;
      const newGain = e.altKey ? 0 : e.altKey ? 0 : Math.round(clamp(region.gain + gainDelta, -46, 30));
      gainRef.current = newGain;
      setRegionProperty(region, "gain", newGain, ctx);
      if (region.type === "audio") {
        buildAudioRegionImages(region as AudioRegion, ctx, getRegionImage(region, ctx).type, newGain);
        ctx.setRegions((prev) => prev.map((r) => (r.id === region.id ? { ...r, images: region.images } : r)));
      }
    },
    onMouseUp: (e) => {
      if (e.altKey) return;
      if (region.type === "audio") {
        buildAudioRegionImages(region as AudioRegion, ctx, "all", gainRef.current);
        ctx.setRegions((prev) => prev.map((r) => (r.id === region.id ? { ...r, images: region.images } : r)));
      }
    },
  });
  return { handleMouseDownGain: handleMouseDown };
}

export function useDragRegionPitch({ region }: { region: Region }) {
  const ctx = useGlobalContextMerged();
  const y = useRef(0);

  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (e) => {
      y.current = e.clientY;
      if (e.altKey) setRegionProperty(region, "depitchSemitones", 0, ctx);
    },
    onDrag: (e) => {
      const deltaY = y.current - e.clientY;
      const sensitivity = 0.05;
      var pitchDelta = Math.round(deltaY * sensitivity);
      const endPitch = e.altKey ? 0 : clamp(region.depitchSemitones + pitchDelta, -24, 24);
      setRegionProperty(region, "depitchSemitones", endPitch, ctx);
    },
  });
  return { handleMouseDownPitch: handleMouseDown };
}

export function TrRegionHeader({ region, width, isSelected }: { region: Region; width: number; isSelected: boolean }) {
  const { handleMouseDownGain } = useDragRegionGain({ region });
  const { handleMouseDownPitch } = useDragRegionPitch({ region });

  const isOriginal = region.originalId === undefined;
  const truncatedLabel = region.label.includes("/") ? region.label.slice(region.label.lastIndexOf("/") + 1) : region.label;
  const displayedLabel = width < 20 || !isOriginal ? "" : getScaledLabel(width, truncatedLabel);

  return (
    <div className={`tr-region__header${isSelected ? " tr-region__header--selected" : ""}`}>
      <div onMouseDown={(e) => handleMouseDownPitch(e)} className={`tr-region__header--pitch${region.depitchSemitones === 0 ? (isSelected ? "--discrete-selected" : "--discrete") : ""}`}>
        {`${region.depitchSemitones}st`}
      </div>
      <div className="tr-region__header--label"> {displayedLabel}</div>
      <div onMouseDown={(e) => handleMouseDownGain(e)} className={`tr-region__header--gain${region.gain === 0 ? (isSelected ? "--discrete-selected" : "--discrete") : ""}`}>
        {`${region.gain >= 0 ? "+" : ""}${region.gain}db`}
      </div>
    </div>
  );
}
