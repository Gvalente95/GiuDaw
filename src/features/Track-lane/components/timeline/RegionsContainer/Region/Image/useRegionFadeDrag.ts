import { useRef } from "react";

import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";

import { useGlobalContextMerged } from "contexts/_index";

import { trMouseXToMs, clamp } from "utils";
import { setRegionFade } from "models/region/utils/fade";
import { getRegionEndMs, getRegionStartMs } from "models/region/utils";

export type FadeSide = "left" | "right";

export function useRegionFadeDrag({ region, ctx }: { region: Region; ctx: GlobalContextMerged }) {
  const allContextMerged = useGlobalContextMerged();
  const startY = useRef(0);

  const startCurve = useRef(0);
  const dragState = useRef<{ direction: FadeSide; isCurveDrag?: boolean; isTimeDrag?: boolean }>({ direction: "left", isCurveDrag: false, isTimeDrag: true });

  function handleFadeDrag(e: MouseEvent) {
    const { direction, isCurveDrag, isTimeDrag } = dragState.current;

    if (isCurveDrag) {
      const scale = 0.01;
      const deltaY = (startY.current - e.clientY) * scale;
      const clamped = clamp(startCurve.current + deltaY, 0, 1);
      setRegionFade(region, direction, allContextMerged, undefined, clamped, true);
    }
    if (!isTimeDrag) return;

    const x = trMouseXToMs(e, allContextMerged);
    let diff = 0;
    if (direction === "left") diff = x - getRegionStartMs(region);
    else if (direction === "right") diff = getRegionEndMs(region) - x;
    setRegionFade(region, direction, allContextMerged, diff, undefined, true);
  }

  function onFadeMouseDown(e: MouseEvent, direction: FadeSide, isCurveDrag?: boolean, isTimeDrag?: boolean) {
    dragState.current = { direction, isCurveDrag, isTimeDrag };
    if (isCurveDrag) {
      startY.current = e.clientY;
      startCurve.current = direction === "left" ? region.leftFade.curveFactor : region.rightFade.curveFactor;
    }

    const moveHandler = (ev: MouseEvent) => handleFadeDrag(ev);
    const upHandler = () => {
      window.removeEventListener("mousemove", moveHandler!);
      window.removeEventListener("mouseup", upHandler!);
    };
    window.addEventListener("mousemove", moveHandler);
    window.addEventListener("mouseup", upHandler);
  }

  return { onFadeMouseDown };
}
