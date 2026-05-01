import { useEffect, useRef, useState } from "react";
import { useTrackLaneContext } from "contexts/TrackLane_Context";

interface useDragAutoScrollReturn {
  mouseDownDragHandler: (e: MouseEvent) => void;
  isDragging: boolean;
}
interface useDragAutoScrollProps {
  panelRef?: any;
  onMouseDown?: ((e: MouseEvent) => void) | null;
  onMouseMove?: ((e: MouseEvent) => void) | null;
  onMouseUp?: ((e: MouseEvent) => void) | null;
  scrollEdge?: number;
  scrollSpeed?: 20;
  scrollMax?: number;
}
export function useDragAutoScroll({ panelRef = null, onMouseDown = null, onMouseMove = null, onMouseUp = null, scrollEdge = 30, scrollSpeed = 20 }: useDragAutoScrollProps): useDragAutoScrollReturn {
  const mouseDownRef = useRef(false);
  const autoScrollRef = useRef<{ x: number; y: number; anim: number | null }>({ x: 0, y: 0, anim: null });
  const { trTimelinePanelRef } = useTrackLaneContext();
  const [mouseDown, setMouseDown] = useState<boolean>(false);
  const lastMousePosRef = useRef<[number, number]>([0, 0]);
  if (!panelRef) panelRef = trTimelinePanelRef;

  useEffect(() => {
    mouseDownRef.current = mouseDown;
  }, [mouseDown]);

  const autoScrollStep = () => {
    const el = panelRef.current;
    if (!el) return;
    let scrolled = false;

    if (autoScrollRef.current.x !== 0) {
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      el.scrollLeft = Math.max(0, Math.min(el.scrollLeft + autoScrollRef.current.x, maxScrollLeft - 20));
      scrolled = true;
    }
    if (autoScrollRef.current.y !== 0) {
      el.scrollTop += autoScrollRef.current.y;
      scrolled = true;
    }
    if (scrolled) {
      if (onMouseMove) {
        const evt = new MouseEvent("mousemove", {
          clientX: lastMousePosRef.current[0],
          clientY: lastMousePosRef.current[1],
        });
        onMouseMove(evt);
      }
      autoScrollRef.current.anim = requestAnimationFrame(autoScrollStep);
    } else autoScrollRef.current.anim = null;
  };

  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }; // eslint-disable-next-line
  }, [panelRef]);

  useEffect(() => {
    mouseDownRef.current = mouseDown;
  }, [mouseDown]);

  const handleMouseMove = (e: MouseEvent) => {
    if (!mouseDownRef.current) return;
    lastMousePosRef.current = [e.clientX, e.clientY];
    const el = panelRef.current;
    const rect = el.getBoundingClientRect();
    if (onMouseMove) onMouseMove(e);
    let scrollX = 0,
      scrollY = 0;
    if (e.clientX < rect.left + scrollEdge) scrollX = -scrollSpeed;
    else if (e.clientX > rect.right - scrollEdge) {
      scrollX = scrollSpeed;
    }
    if (e.clientY < rect.top + scrollEdge) scrollY = -scrollSpeed;
    else if (e.clientY > rect.bottom - scrollEdge) scrollY = scrollSpeed;
    autoScrollRef.current.x = scrollX;
    autoScrollRef.current.y = scrollY;
    if ((scrollX !== 0 || scrollY !== 0) && !autoScrollRef.current.anim) {
      autoScrollRef.current.anim = requestAnimationFrame(autoScrollStep);
    }
    if (scrollX === 0 && scrollY === 0 && autoScrollRef.current.anim) {
      cancelAnimationFrame(autoScrollRef.current.anim);
      autoScrollRef.current.anim = null;
    }
  };

  const handleMouseUp = (e: MouseEvent) => {
    if (onMouseUp) onMouseUp(e);
    setMouseDown(false);
    if (autoScrollRef.current.anim) {
      cancelAnimationFrame(autoScrollRef.current.anim);
      autoScrollRef.current.anim = null;
    }
    autoScrollRef.current.x = 0;
    autoScrollRef.current.y = 0;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  };

  const mouseDownDragHandler = (e: MouseEvent) => {
    if (onMouseDown) onMouseDown(e);
    setMouseDown(true);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [panelRef]);

  return { mouseDownDragHandler, isDragging: mouseDown };
}
