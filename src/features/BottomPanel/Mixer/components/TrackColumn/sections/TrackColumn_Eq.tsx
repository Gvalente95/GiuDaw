import { useId, useMemo } from "react";

import type { Track } from "models/track/type";

import { useGlobalContextMerged } from "contexts/Global_Context";
import { buildEqPath } from "features/FloatingEq/utils/path";
import { toggleTrackEqVisibility } from "features/FloatingEq/utils/toggle";

export function TrackColumnEq({ track }: { track: Track }) {
  const pathData = useMemo(() => buildEqPath(track.eqData.anchors), [track.eqData.anchors]);

  return (
    <div className="mx-track-column__section mx-track-column__section--eq">
      <TrackColumnEq_Collapsed pathData={pathData} track={track} />
    </div>
  );
}

export function TrackColumnEq_Collapsed({ pathData, track }: { pathData: string | null; track: Track }) {
  const ctx = useGlobalContextMerged();
  const gridId = useId().replace(/:/g, "");
  const fillGradientId = `eq-fill-gradient-${gridId}`;

  return (
    <div onMouseDown={() => toggleTrackEqVisibility(track.id, ctx)} className="mx-track-column__eq-slot">
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 206, 86, 0.36)" />
            <stop offset="49%" stopColor="rgba(255, 190, 64, 0.18)" />
            <stop offset="50%" stopColor="rgba(255, 255, 255, 0.08)" />
            <stop offset="51%" stopColor="rgba(72, 167, 255, 0.14)" />
            <stop offset="100%" stopColor="rgba(46, 128, 255, 0.30)" />
          </linearGradient>
        </defs>
        {pathData && <path d={pathData} stroke="white" strokeWidth=".5" fill={`url(#${fillGradientId})`} vectorEffect="non-scaling-stroke"></path>}
        {<path d={"M 0 50 L 100 50"} stroke="blue" strokeWidth=".5"></path>}
      </svg>
    </div>
  );
}
