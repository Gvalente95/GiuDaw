import { Region } from "models/region/type";

import { useTrackLaneContext } from "contexts/_index";
import { useKeys } from "hooks/useKeys";
import { getRegionWidthMs } from "models/region/utils";
import { FadeSide } from "./useRegionFadeDrag";
import { clamp } from "utils";

export function RegionFade({
  region,
  onFadeMouseDown,
  side,
}: {
  region: Region;
  onFadeMouseDown: (e: MouseEvent, side: FadeSide, isCurveDrag?: boolean, isTimeDrag?: boolean) => void;
  side: FadeSide;
}) {
  const { pixelsPerMs } = useTrackLaneContext();
  const keys = useKeys();
  let curvature = side === "left" ? region.leftFade.curveFactor : region.rightFade.curveFactor;

  let controlX = (1 - curvature) * 100;
  let controlY = (1 - curvature) * 100;

  const w = getRegionWidthMs(region);

  const maxLeftAnchorX = (w - region.rightFade.amountMs) * pixelsPerMs;
  const minRightAnchorX = (-w + region.rightFade.amountMs + region.leftFade.amountMs) * pixelsPerMs - 40;

  const maxLeftReach = clamp(region.leftFade.amountMs, 0, w);
  const maxRightReach = clamp(region.rightFade.amountMs, 0, w - region.leftFade.amountMs - 40);

  const leftFadeWidth = maxLeftReach * pixelsPerMs;
  const rightFadeWidth = maxRightReach * pixelsPerMs;

  const width = side === "left" ? leftFadeWidth : rightFadeWidth;

  let path = "";
  if (side === "left") path = `M0,0 L0,100 Q${controlX},${controlY} 100,0 Z`;
  else {
    controlX = curvature * 100;
    path = `M100,0 L100,100 Q${controlX},${controlY} 0,0 Z`;
  }

  function RegionFadeCurveLine() {
    const path = side === "left" ? `M0,100 Q${controlX},${controlY} 100,0` : `M100,100 Q${controlX},${controlY} 0,0`;
    return (
      <path
        className="tr-region__fade-overlay--line"
        d={path}
        fill="none"
        vectorEffect="non-scaling-stroke"
        stroke="rgba(0, 0, 0, 0.1)"
        strokeWidth={5}
        onMouseDownCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFadeMouseDown(e.nativeEvent, side, true, e.metaKey);
        }}
      />
    );
  }

  return (
    <div className={`tr-region__fade-overlay--${side}`} style={{ right: 0, width: width }}>
      {width > 0 && (
        <svg preserveAspectRatio="none" width="100%" height="100%" viewBox="0 0 100 100">
          <path className={`tr-region__fade-overlay--path${keys.meta ? "-ready" : ""}`} d={path} fill="rgba(84, 170, 176, 0.6)" />
          <RegionFadeCurveLine />
        </svg>
      )}

      <div
        style={{ left: side === "left" ? Math.min(width - 20, maxLeftAnchorX - 40) : Math.max(minRightAnchorX + 40, -20) }}
        onMouseDownCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFadeMouseDown(e.nativeEvent, side, e.metaKey, !e.metaKey);
        }}
        className={`tr-region__fade-anchor--left`}
      ></div>
    </div>
  );
}
