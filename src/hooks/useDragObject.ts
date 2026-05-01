import { useCallback, useEffect, useRef, useState } from "react";
import { useMouseHandlers } from "./useMouseHandler";
import { clamp } from "utils";

type UseDragObjectOptions = {
  contained?: boolean;
  autoContainOnResize?: boolean; // default false
};

type UseDragObjectReturn = {
  handleMouseDown: (e: MouseEvent) => void;
  position: [number | null, number | null];
  isDragging: boolean;
  hasDragged: boolean;
  updatePosition: (x: number, y: number) => void;
  recontainNow: () => void;
};

interface UseDragObjectProps {
  objectRef: React.RefObject<HTMLDivElement | null>;
  optionsOrContained?: UseDragObjectOptions | boolean;
  startPosition?: [number, number];
}

export function useDragObject({ objectRef, optionsOrContained = { contained: true, autoContainOnResize: true }, startPosition = [0, 0] }: UseDragObjectProps): UseDragObjectReturn {
  const options: UseDragObjectOptions = typeof optionsOrContained === "boolean" ? { contained: optionsOrContained, autoContainOnResize: false } : optionsOrContained;

  const contained = options.contained ?? true;
  const autoContainOnResize = options.autoContainOnResize ?? false;

  const [hasDragged, setHasDragged] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const offsetX = useRef(0);
  const offsetY = useRef(0);
  const mouseDownX = useRef(0);
  const mouseDownY = useRef(0);
  const mouseUpTimeoutRef = useRef<number | null>(null);
  const [position, setPosition] = useState<[number | null, number | null]>(startPosition);
  const positionRef = useRef<[number | null, number | null]>(startPosition);

  const setPositionSafe = useCallback((pos: [number, number]) => {
    positionRef.current = pos;
    setPosition(pos);
  }, []);

  const getClampedPosition = useCallback(
    (pos: [number, number]): [number, number] => {
      if (!objectRef.current) return pos;
      const rect = objectRef.current.getBoundingClientRect();
      const maxX = Math.max(0, window.innerWidth - rect.width - 1);
      const maxY = Math.max(0, window.innerHeight - rect.height - 1);
      const clampedX = clamp(pos[0], 0, maxX);
      const clampedY = clamp(pos[1], 0, maxY);
      return [clampedX, clampedY];
    },
    [objectRef],
  );

  const updatePosition = useCallback(
    (x: number, y: number) => {
      const nextPos: [number, number] = contained ? getClampedPosition([x, y]) : [x, y];
      setPositionSafe(nextPos);
    },
    [contained, getClampedPosition, setPositionSafe],
  );

  const recontainNow = useCallback(() => {
    const [x, y] = positionRef.current;
    if (!contained || x === null || y === null) return;
    const [nextX, nextY] = getClampedPosition([x, y]);
    setPositionSafe([nextX, nextY]);
  }, [contained, getClampedPosition, setPositionSafe]);

  function onMouseDown(e: MouseEvent) {
    if (!objectRef.current) return;
    const rect = objectRef.current.getBoundingClientRect();
    offsetX.current = e.clientX - rect.left;
    offsetY.current = e.clientY - rect.top;
    mouseDownX.current = e.clientX;
    mouseDownY.current = e.clientY;
    if (mouseUpTimeoutRef.current !== null) {
      window.clearTimeout(mouseUpTimeoutRef.current);
      mouseUpTimeoutRef.current = null;
    }
    const endX = e.clientX - offsetX.current;
    const endY = e.clientY - offsetY.current;
    const pos: [number, number] = contained ? getClampedPosition([endX, endY]) : [endX, endY];
    setPositionSafe(pos);
    setIsDragging(true);
  }

  function onDrag(e: MouseEvent) {
    if (!objectRef.current) return;
    const endX = e.clientX - offsetX.current;
    const endY = e.clientY - offsetY.current;
    const pos: [number, number] = contained ? getClampedPosition([endX, endY]) : [endX, endY];
    setPositionSafe(pos);
    if (Math.abs(e.clientX - mouseDownX.current) > 5 || Math.abs(e.clientY - mouseDownY.current) > 5) {
      setHasDragged(true);
    }
  }

  function onMouseUp() {
    mouseUpTimeoutRef.current = window.setTimeout(() => {
      setHasDragged(false);
      mouseUpTimeoutRef.current = null;
    }, 100);
    setIsDragging(false);
  }

  useEffect(() => {
    if (!contained) return;
    const onResize = () => recontainNow();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [contained, recontainNow]);

  useEffect(() => {
    if (!contained || !autoContainOnResize || !objectRef.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      recontainNow();
    });
    observer.observe(objectRef.current);
    return () => observer.disconnect();
  }, [autoContainOnResize, contained, objectRef, recontainNow]);

  useEffect(() => {
    return () => {
      if (mouseUpTimeoutRef.current !== null) {
        window.clearTimeout(mouseUpTimeoutRef.current);
      }
    };
  }, []);

  const { handleMouseDown } = useMouseHandlers({ onMouseDown, onMouseUp, onDrag });
  return { handleMouseDown, position, isDragging, hasDragged, recontainNow, updatePosition };
}
