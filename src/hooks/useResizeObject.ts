import { useCallback, useEffect, useRef, useState } from "react";

type ResizeInfo = {
  event: MouseEvent;
  width: number;
  height: number;
  deltaX: number;
  deltaY: number;
  direction: "vertical" | "horizontal" | "all";
};

type useResizebject_Return = {
  w: number;
  h: number;
  handleResizeStart: (e: MouseEvent, direction: string) => void;
  handleResizeEnd: (e: MouseEvent, direction: string) => void;
  isResizing: boolean;
};

type resizeDirection = "vertical" | "horizontal" | "all";

interface useResizebject_Type {
  objectRef: React.RefObject<HTMLDivElement | null>;
  direction: resizeDirection;
  container?: React.RefObject<HTMLDivElement | null> | null;
  minSize?: number;
  maxSize?: number;
  onResizeStart?: (info: ResizeInfo) => void;
  onResizeEnd?: (info: ResizeInfo) => void;
  onResize?: (info: ResizeInfo) => void;
}

export function useResizeObject({ objectRef, direction = "all", container, minSize, maxSize }: useResizebject_Type): useResizebject_Return {
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const [isResizing, setIsResizing] = useState(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startWRef = useRef(0);
  const startHRef = useRef(0);
  const activeDirectionRef = useRef<resizeDirection>(direction);

  const clampSize = useCallback(
    (value: number) => {
      const min = minSize ?? 0;
      const max = maxSize ?? Number.POSITIVE_INFINITY;
      return Math.min(max, Math.max(min, value));
    },
    [minSize, maxSize],
  );

  const handleResizeEnd = useCallback((_: MouseEvent, __: string) => {
    setIsResizing(false);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onWindowMouseUp);
  }, []);

  const onWindowMouseUp = useCallback(
    (e: MouseEvent) => {
      handleResizeEnd(e, activeDirectionRef.current);
    },
    [handleResizeEnd],
  );

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      const el = objectRef.current;
      if (!el) return;

      const dx = e.clientX - startXRef.current;
      const dy = e.clientY - startYRef.current;
      const activeDirection = activeDirectionRef.current;

      let nextW = startWRef.current;
      let nextH = startHRef.current;

      if (activeDirection === "horizontal" || activeDirection === "all") {
        nextW = clampSize(startWRef.current + dx);
        if (container?.current) {
          nextW = Math.min(nextW, container.current.clientWidth);
        }
      }

      if (activeDirection === "vertical" || activeDirection === "all") {
        nextH = clampSize(startHRef.current + dy);
        if (container?.current) {
          nextH = Math.min(nextH, container.current.clientHeight);
        }
      }

      setW(nextW);
      setH(nextH);

      // Keep element size in sync even if caller does not bind w/h back to style.
      if (activeDirection === "horizontal" || activeDirection === "all") {
        el.style.width = `${nextW}px`;
      }
      if (activeDirection === "vertical" || activeDirection === "all") {
        el.style.height = `${nextH}px`;
      }
    },
    [objectRef, container, clampSize],
  );

  const handleResizeStart = useCallback(
    (e: MouseEvent, startDirection: string) => {
      const el = objectRef.current;
      if (!el) return;

      e.preventDefault();
      e.stopPropagation();

      startXRef.current = e.clientX;
      startYRef.current = e.clientY;
      startWRef.current = el.getBoundingClientRect().width;
      startHRef.current = el.getBoundingClientRect().height;

      const validDirection = startDirection === "horizontal" || startDirection === "vertical" || startDirection === "all";
      activeDirectionRef.current = validDirection ? (startDirection as resizeDirection) : direction;

      setIsResizing(true);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onWindowMouseUp);
    },
    [objectRef, direction, onMouseMove, onWindowMouseUp],
  );

  useEffect(() => {
    const el = objectRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setW(rect.width);
    setH(rect.height);
  }, [objectRef]);

  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onWindowMouseUp);
    };
  }, [onMouseMove, onWindowMouseUp]);

  return { w: w, h: h, handleResizeStart, handleResizeEnd, isResizing };
}
