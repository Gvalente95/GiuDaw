import { useRef } from "react";
import { useGlobalContextMerged } from "contexts/_index";
import { useMouseHandlers } from "hooks/useMouseHandler";
import { clamp } from "utils/math";
import { getMusicalPosition, getPlayPositionFromMusicalPosition } from "./tools";
import { MusicalPosition } from "./type";

import "./style.css";

const dragPixelsPerStep = 12;

export function useTimeDisplayerHooks() {
  const ctx = useGlobalContextMerged();
  const { setBpm, playheadMs, signature, bpm, minBpm, maxBpm, setPlayheadMs } = ctx;

  const barDragRef = useRef<{ position: MusicalPosition; pendingDeltaX: number } | null>(null);
  const beatDragRef = useRef<{ position: MusicalPosition; pendingDeltaX: number } | null>(null);

  const { handleMouseDown: handleBpmMouseDown } = useMouseHandlers({
    onDrag: (e: MouseEvent) => {
      setBpm((prev) => clamp(prev + Math.round(e.movementX), minBpm, maxBpm));
    },
  });

  const { handleMouseDown: handleBarMouseDown } = useMouseHandlers({
    onMouseDown: () => {
      barDragRef.current = {
        position: getMusicalPosition(playheadMs, bpm, signature),
        pendingDeltaX: 0,
      };
    },
    onDrag: (e: MouseEvent) => {
      if (!barDragRef.current) return;
      barDragRef.current.pendingDeltaX += e.movementX;
      const step = Math.trunc(barDragRef.current.pendingDeltaX / dragPixelsPerStep);
      if (step === 0) return;

      barDragRef.current.pendingDeltaX -= step * dragPixelsPerStep;
      barDragRef.current.position.bar = Math.max(1, barDragRef.current.position.bar + step);
      setPlayheadMs(getPlayPositionFromMusicalPosition(barDragRef.current.position, bpm, signature));
    },
    onMouseUp: () => {
      barDragRef.current = null;
    },
  });

  const { handleMouseDown: handleBeatMouseDown } = useMouseHandlers({
    onMouseDown: () => {
      beatDragRef.current = {
        position: getMusicalPosition(playheadMs, bpm, signature),
        pendingDeltaX: 0,
      };
    },
    onDrag: (e: MouseEvent) => {
      if (!beatDragRef.current) return;
      beatDragRef.current.pendingDeltaX += e.movementX;
      const step = Math.trunc(beatDragRef.current.pendingDeltaX / dragPixelsPerStep);
      if (step === 0) return;

      beatDragRef.current.pendingDeltaX -= step * dragPixelsPerStep;

      const beatsPerBar = signature[0];
      const currentZeroBasedBeat = (beatDragRef.current.position.bar - 1) * beatsPerBar + (beatDragRef.current.position.beat - 1);
      const nextZeroBasedBeat = Math.max(0, currentZeroBasedBeat + step);

      beatDragRef.current.position.bar = Math.floor(nextZeroBasedBeat / beatsPerBar) + 1;
      beatDragRef.current.position.beat = (nextZeroBasedBeat % beatsPerBar) + 1;

      setPlayheadMs(getPlayPositionFromMusicalPosition(beatDragRef.current.position, bpm, signature));
    },
    onMouseUp: () => {
      beatDragRef.current = null;
    },
  });

  const musicalPosition = getMusicalPosition(playheadMs, bpm, signature);

  return { musicalPosition, handleMouseDown: handleBeatMouseDown, handleBarMouseDown, handleBpmMouseDown };
}
