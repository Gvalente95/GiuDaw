import { useEffect, useId, useMemo, useState, type ReactElement } from "react";
import type { RateOption, WaveformOption } from "../../type";
import { clampModDepth, getHorizontalScrollDelta, getModulatorRateByDelta, getRateCycleSeconds, sampleWaveValue, toModulatorRateLabel } from "./utils";

const MODULATOR_SCREEN_TRAVEL_SECONDS = 1.4;
const MODULATOR_DEPTH_STEP = 1;
const MODULATOR_MAX_VISUAL_CYCLES = 6;

export const ModulatorWaveScreen = ({
  wave,
  rate,
  depth,
  onRateChange,
  onDepthChange,
}: {
  wave: WaveformOption;
  rate: RateOption;
  depth: number;
  onRateChange: (nextRate: RateOption) => void;
  onDepthChange: (nextDepth: number) => void;
}): ReactElement => {
  const [playheadProgress, setPlayheadProgress] = useState(0);
  const dynamicClipId = useId().replace(/:/g, "");

  useEffect(() => {
    let rafId = 0;
    let mounted = true;

    const tick = () => {
      if (!mounted) return;

      const uiSeconds = (globalThis.performance?.now?.() ?? Date.now()) / 1000;
      const lineProgress = ((uiSeconds % MODULATOR_SCREEN_TRAVEL_SECONDS) + MODULATOR_SCREEN_TRAVEL_SECONDS) % MODULATOR_SCREEN_TRAVEL_SECONDS;
      const nextPlayheadProgress = lineProgress / MODULATOR_SCREEN_TRAVEL_SECONDS;

      setPlayheadProgress((previous) => (Math.abs(previous - nextPlayheadProgress) < 0.0004 ? previous : nextPlayheadProgress));

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      mounted = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [rate]);

  const cycleSeconds = getRateCycleSeconds(rate);
  const cyclesAcrossScreen = MODULATOR_SCREEN_TRAVEL_SECONDS / cycleSeconds;
  const visualCyclesAcrossScreen = Math.min(MODULATOR_MAX_VISUAL_CYCLES, cyclesAcrossScreen);
  const depthRatio = Math.max(0, Math.min(1, depth / 12));
  const amplitude = depthRatio * 18;
  const midY = 24;
  const dynamicStrokeWidth = Math.max(0.45, 1.1 / Math.max(1, Math.sqrt(visualCyclesAcrossScreen)));
  //   const staticPath = useMemo(() => {
  //     const staticPointCount = 96;
  //     return Array.from({ length: staticPointCount })
  //       .map((_, index) => {
  //         const xNorm = index / Math.max(1, staticPointCount - 1);
  //         const phase = xNorm;
  //         const x = 4 + xNorm * 92;
  //         const y = midY - sampleWaveValue(wave, phase) * amplitude;
  //         return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  //       })
  //       .join(" ");
  //   }, [amplitude, midY, wave]);
  const dynamicPath = useMemo(() => {
    const dynamicPointCount = Math.max(120, Math.min(520, Math.round(96 * visualCyclesAcrossScreen)));
    return Array.from({ length: dynamicPointCount })
      .map((_, index) => {
        const xNorm = index / Math.max(1, dynamicPointCount - 1);
        const phase = xNorm * visualCyclesAcrossScreen;
        const x = 4 + xNorm * 92;
        const y = midY - sampleWaveValue(wave, phase) * amplitude;
        return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }, [amplitude, midY, visualCyclesAcrossScreen, wave]);
  const playheadX = 4 + playheadProgress * 92;
  const dynamicClipWidth = Math.max(0, Math.min(92, playheadProgress * 92));
  const phaseAtPlayhead = playheadProgress * visualCyclesAcrossScreen;
  const audiblePhase = ((phaseAtPlayhead % 1) + 1) % 1;
  const playheadY = midY - sampleWaveValue(wave, audiblePhase) * amplitude;

  return (
    <div className={`modulator-screen`} aria-label="Modulator waveform screen" data-param-id="waveform">
      <svg className="modulator-screen-svg" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {
          <defs>
            <clipPath id={dynamicClipId}>
              <rect x="4" y="4" width={dynamicClipWidth} height="40" />
            </clipPath>
          </defs>
        }
        <path className="modulator-screen-grid" d="M4 12 H96 M4 24 H96 M4 36 H96" />
        <path className="modulator-screen-grid" d="M4 4 V44 M27 4 V44 M50 4 V44 M73 4 V44 M96 4 V44" />
        {<path className="modulator-screen-wave" d={dynamicPath} clipPath={`url(#${dynamicClipId})`} style={{ strokeWidth: dynamicStrokeWidth }} />}
        {<circle className="modulator-screen-point" cx={playheadX} cy={playheadY} r="1.2" />}
      </svg>
      {<span className="modulator-screen-playhead" style={{ left: `${playheadX.toFixed(3)}%` }} />}
      <div className="modulator-screen-legend">
        <button
          type="button"
          className="modulator-screen-chip nodrag"
          title="Rate (drag horizontally, wheel, or arrows)"
          onPointerDown={(event) => {
            event.stopPropagation();
            event.preventDefault();

            const pointerId = event.pointerId;
            const startX = event.clientX;
            let currentRate = rate;
            let appliedSteps = 0;

            const button = event.currentTarget;
            button.setPointerCapture(pointerId);

            const handlePointerMove = (moveEvent: PointerEvent) => {
              if (moveEvent.pointerId !== pointerId) {
                return;
              }

              const nextSteps = Math.trunc((moveEvent.clientX - startX) / 16);
              if (nextSteps === appliedSteps) {
                return;
              }

              const deltaSteps = nextSteps - appliedSteps;
              const direction = deltaSteps > 0 ? 1 : -1;
              for (let i = 0; i < Math.abs(deltaSteps); i += 1) {
                currentRate = getModulatorRateByDelta(currentRate, direction);
              }

              appliedSteps = nextSteps;
              onRateChange(currentRate);
            };

            const clearPointer = (upEvent: PointerEvent) => {
              if (upEvent.pointerId !== pointerId) {
                return;
              }

              window.removeEventListener("pointermove", handlePointerMove);
              window.removeEventListener("pointerup", clearPointer);
              window.removeEventListener("pointercancel", clearPointer);
            };

            window.addEventListener("pointermove", handlePointerMove);
            window.addEventListener("pointerup", clearPointer);
            window.addEventListener("pointercancel", clearPointer);
          }}
          onWheel={(event) => {
            event.preventDefault();
            const delta = getHorizontalScrollDelta(event);
            if (delta === 0) return;
            onRateChange(getModulatorRateByDelta(rate, delta));
          }}
        >
          {`Rate ${toModulatorRateLabel(rate)}`}
        </button>
        <button
          type="button"
          className="modulator-screen-chip nodrag"
          title="Depth (drag horizontally, wheel, or arrows)"
          onPointerDown={(event) => {
            event.stopPropagation();
            event.preventDefault();

            const pointerId = event.pointerId;
            const startX = event.clientX;
            const startDepth = depth;
            let lastDepth = startDepth;

            const button = event.currentTarget;
            button.setPointerCapture(pointerId);

            const handlePointerMove = (moveEvent: PointerEvent) => {
              if (moveEvent.pointerId !== pointerId) {
                return;
              }

              const rawDepth = startDepth + ((moveEvent.clientX - startX) / 22) * MODULATOR_DEPTH_STEP;
              const nextDepth = clampModDepth(rawDepth);
              if (Math.abs(nextDepth - lastDepth) < 0.0001) {
                return;
              }

              lastDepth = nextDepth;
              onDepthChange(nextDepth);
            };

            const clearPointer = (upEvent: PointerEvent) => {
              if (upEvent.pointerId !== pointerId) {
                return;
              }

              window.removeEventListener("pointermove", handlePointerMove);
              window.removeEventListener("pointerup", clearPointer);
              window.removeEventListener("pointercancel", clearPointer);
            };

            window.addEventListener("pointermove", handlePointerMove);
            window.addEventListener("pointerup", clearPointer);
            window.addEventListener("pointercancel", clearPointer);
          }}
        >
          {`Depth ${depth.toFixed(1)}Hz`}
        </button>
      </div>
    </div>
  );
};
