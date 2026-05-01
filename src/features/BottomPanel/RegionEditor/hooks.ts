import { useGlobalContextMerged } from "contexts/Global_Context";
import { useTrackLaneContext } from "contexts/TrackLane_Context";
import { useMouseHandlers } from "hooks/useMouseHandler";
import { Region } from "models/region/type";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { clamp, placePlayheadAtMs } from "utils";
import { applyPredicateToBufferSection, applyPredicateToRegionSection, editorXToMs, normalizeBufferSection } from "./utils";
import { buildAudioRegionImages } from "models/region/utils";

export type selZoneType = {
  start: number;
  end: number;
};

export function useEditorSelZone({ region, zoom, containerRef }: { region: Region; zoom: number; containerRef: React.RefObject<HTMLDivElement | null> }) {
  const ctx = useGlobalContextMerged();
  const { setPendingPlayheadMs, isPaused, playheadMs, setContextMenuData, contextMenuData } = ctx;
  const [selZoneMs, setSelZoneMs] = useState<selZoneType>({ start: 0, end: 0 });
  const mouseXMsOnDown = useRef(0);
  const mouseXNormOnDown = useRef(0);
  const mouseXOnDown = useRef(0);
  const lastKnownY = useRef(0);
  const hasDragged = useRef(false);
  const [selZoneNorm, setSelZoneNorm] = useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const isDragInZone = useRef(false);

  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (e) => onMouseDown(e),
    onDrag: (e) => onDrag(e),
    onMouseUp: (e) => onMouseUp(e),
  });

  useEffect(() => {
    if (!hasDragged.current && !isPaused && selZoneMs.end - selZoneMs.start > 100 && playheadMs > selZoneMs.end) placePlayheadAtMs(ctx, selZoneMs.start);
  }, [playheadMs]);

  const onMouseDown = (e: MouseEvent) => {
    const xMs = editorXToMs(e.clientX, region, zoom, containerRef);
    mouseXOnDown.current = e.clientX;
    lastKnownY.current = e.clientY;
    mouseXMsOnDown.current = xMs;
    const w = region.endMs - region.startMs;
    const ms = xMs;
    mouseXNormOnDown.current = (ms - region.startMs) / w;
    isDragInZone.current = xMs >= selZoneMs.start && xMs <= selZoneMs.end;
  };

  const onDrag = (e: any) => {
    const xMs = editorXToMs(e.clientX, region, zoom, containerRef);
    if (isDragInZone.current) {
      if (region.type === "audio" && region.audioBuffer) {
        const diff = 1 - (e.clientY - lastKnownY.current) * 0.01;
        applyPredicateToRegionSection(selZoneMs, region, ctx, (n) => n * diff);
      }
      lastKnownY.current = e.clientY;
    } else if (Math.abs(e.movementX) >= 0.1) {
      setSelZoneMs({
        start: Math.min(xMs, mouseXMsOnDown.current),
        end: Math.max(xMs, mouseXMsOnDown.current),
      });
      const w = region.endMs - region.startMs;
      const xNorm = (xMs - region.startMs) / w;
      setSelZoneNorm({
        start: Math.min(xNorm, mouseXNormOnDown.current),
        end: Math.max(xNorm, mouseXNormOnDown.current),
      });
    }
    hasDragged.current = true;
  };

  const onMouseUp = (e: MouseEvent) => {
    hasDragged.current = false;
    if (isDragInZone.current) {
      if (region.type === "audio" && region.audioBuffer) {
        applyPredicateToRegionSection(selZoneMs, region, ctx, (n) => clamp(n, -1, 1));
        buildAudioRegionImages(region, ctx);
      }
      isDragInZone.current = false;
    }
    if (e.button === 0) {
      if (!contextMenuData) {
        const minX = Math.min(mouseXOnDown.current, e.clientX);
        const ms = editorXToMs(minX, region, zoom, containerRef);
        if (e.metaKey || !isPaused) placePlayheadAtMs(ctx, ms);
        setPendingPlayheadMs(ms);
      } else setContextMenuData(null);
    }
  };

  const containerWidth = containerRef.current?.getBoundingClientRect().width || window.innerWidth;
  const selZonePx = {
    start: selZoneNorm.start * containerWidth * zoom,
    end: selZoneNorm.end * containerWidth * zoom,
  };

  return { handleMouseDown, selZoneMs, selZonePx, isDragging: isDragInZone.current };
}

export function useWheelEditor({ region, containerRef }: { region: Region; containerRef: React.RefObject<HTMLDivElement | null> }) {
  const { playheadMs } = useTrackLaneContext();
  const [playheadEditorPos, setPlayheadEditorPos] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const prevZoom = useRef(0);

  const intendedCenter = useRef<number | null>(0);
  const w = region.endMs - region.startMs;

  function updatePlayheadEditorPos(scrollLeft?: number, curZoom = zoom) {
    const isInRegion = playheadMs >= region.startMs && playheadMs <= region.endMs;
    if (!isInRegion) setPlayheadEditorPos(null);
    else {
      const displayWidth: number = containerRef.current?.getBoundingClientRect().width || window.innerWidth;
      setPlayheadEditorPos(((playheadMs - region.startMs) / w) * displayWidth * curZoom);
    }
  }

  useEffect(() => {
    const scrollLeft = containerRef.current?.scrollLeft || 0;
    updatePlayheadEditorPos(scrollLeft, zoom);
  }, [zoom, playheadMs, region.startMs]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handler = (e: WheelEvent) => {
      e.preventDefault();
      if (e.altKey || e.ctrlKey) {
        setZoom((prev) => {
          let zoomDelta = (e.altKey ? e.deltaX : e.deltaY) * 0.01;
          if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) zoomDelta *= -1;
          return clamp(prev - zoomDelta, 1, 10);
        });
      } else {
        const maxScroll = el.scrollWidth - el.clientWidth;
        const newScrollLeft = clamp(el.scrollLeft + e.deltaX, 0, maxScroll);
        el.scrollLeft = newScrollLeft;
      }
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (intendedCenter.current !== null) {
      const rect = el.getBoundingClientRect();
      el.scrollLeft += (zoom - prevZoom.current) * rect.width / 2;
    }
    prevZoom.current = zoom;
  }, [zoom, containerRef]);
  return { playheadEditorPos, zoom };
}
