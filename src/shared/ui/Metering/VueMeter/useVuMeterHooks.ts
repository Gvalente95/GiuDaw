import * as Tone from "tone";
import { useState, useRef, useEffect } from "react";
import { usePlaybackContext } from "contexts/_index";

export type MeterLevels = {
  left: number;
  right: number;
  peakL: number;
  peakR: number;
  truePeak: number | null;
};

export const getCleanMeterLevels = (): MeterLevels => {
  return { left: -Infinity, right: -Infinity, peakL: -Infinity, peakR: -Infinity, truePeak: null };
};

export function useVuMeterLevelUpdater(meter: Tone.Meter | undefined): { levels: MeterLevels; resetTruePeak: () => void } {
  const { isPaused } = usePlaybackContext();
  const [levels, setLevels] = useState<MeterLevels>({ left: -Infinity, right: -Infinity, peakL: -Infinity, peakR: -Infinity, truePeak: null });
  const lastUpdate = useRef(performance.now());
  const rafRef = useRef<number>(0);

  const lastPeakLTime = useRef(performance.now());
  const lastPeakRTime = useRef(performance.now());

  const decayAmount = 1;
  const peakDecayAmount = 0.5;
  const interval = 40;
  const peakDecayAfter = 1000;
  const smoothing = 0.6;

  function resetTruePeak() {
    setLevels((prev) => ({ ...prev, truePeak: null }));
  }

  useEffect(() => {
    if (isPaused && levels.left <= -46 && levels.right <= -46 && levels.peakL <= -46 && levels.peakR <= -46) {
      setLevels(getCleanMeterLevels());
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }

    function updateLevels() {
      const now = performance.now();
      if (now - lastUpdate.current > interval) {
        lastUpdate.current = now;
        setLevels((prev) => {
          if (!meter) {
            return {
              peakL: prev.peakL - decayAmount,
              peakR: prev.peakR - decayAmount,
              left: prev.left - decayAmount,
              right: prev.right - decayAmount,
              truePeak: prev.truePeak,
            };
          } else {
            // ...your meter logic, but always use prev instead of levels...
            let left = -Infinity,
              right = -Infinity;
            const val = meter?.getValue() || -Infinity;
            let nextLeft = -Infinity,
              nextRight = -Infinity;
            if (Array.isArray(val)) {
              nextLeft = typeof val[0] === "number" ? val[0] : -Infinity;
              nextRight = typeof val[1] === "number" ? val[1] : nextLeft;
            } else if (typeof val === "number") {
              nextLeft = val;
              nextRight = val;
            }

            left = nextLeft > prev.left ? nextLeft : isFinite(prev.left) ? Math.max(nextLeft, prev.left * smoothing + nextLeft * (1 - smoothing)) : prev.left;
            right = nextRight > prev.right ? nextRight : isFinite(prev.right) ? Math.max(nextRight, prev.right * smoothing + nextRight * (1 - smoothing)) : prev.right;

            let newPeakL = prev.peakL;
            let newPeakR = prev.peakR;

            if (left > prev.peakL || !Number.isFinite(prev.peakL)) {
              newPeakL = left;
              lastPeakLTime.current = now;
            } else if (now - lastPeakLTime.current > peakDecayAfter) {
              newPeakL = Math.max(prev.left, prev.peakL - peakDecayAmount);
            }
            newPeakL = Math.max(newPeakL, prev.left);
            newPeakL = Math.round(newPeakL * 10) / 10;

            if (right > prev.peakR || !Number.isFinite(prev.peakR)) {
              newPeakR = right;
              lastPeakRTime.current = now;
            } else if (now - lastPeakRTime.current > peakDecayAfter) {
              newPeakR = Math.max(prev.right, prev.peakR - peakDecayAmount);
            }
            newPeakR = Math.max(newPeakR, prev.right);
            newPeakR = Math.round(newPeakR * 10) / 10;

            return { left, right, peakL: newPeakL, peakR: newPeakR, truePeak: Math.max(prev.truePeak || -Infinity, Math.max(newPeakL, newPeakR)) };
          }
        });
      }
      rafRef.current = requestAnimationFrame(updateLevels);
    }
    rafRef.current = requestAnimationFrame(updateLevels);
    return () => cancelAnimationFrame(rafRef.current);
  }, [meter, isPaused]);
  return { levels, resetTruePeak };
}
