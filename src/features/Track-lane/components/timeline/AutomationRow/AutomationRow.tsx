import { useEffect, useMemo, useRef, useState } from "react";
import { useTrackLaneContext, useSettingsContext, useGlobalContextMerged } from "contexts/_index";
import type { AnchorPoint, Automation, AnchorSelBox } from "models/Automation";

import { clamp } from "utils/math";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { setContextMenu } from "shared/ui/Containers/ContextMenu";

import { buildPath, getSvgLocalPoint } from "./utils/svg";
import { sortAnchors, boolifyValue, deleteAnchor } from "./utils/anchor";
import { getCtxAutomationRowOptions } from "shared/contextMenuOptions/automationCtx";

import "./style.css";
import { Track } from "models/track/type";

const DRAW_SNAP_PX = 8;
const DOUBLE_CLICK_MS = 280;

interface TrTimelineAutomationsRowProps {
  automation: Automation;
  height?: number;
  onChange?: ((anchors: AnchorPoint[]) => void) | null;
  isGlobal?: boolean;
  track?: Track;
}
function TrTimelineAutomationsRow({ automation, height = 90, onChange = null, isGlobal = false, track }: TrTimelineAutomationsRowProps) {
  const ctx = useGlobalContextMerged();
  const { setContextMenuData } = useSettingsContext();
  const { lastClickedRef, timelineMaxScrollMs, pixelsPerMs, trTimelinePanelRef } = useTrackLaneContext();
  const { mouseDownDragHandler } = useDragAutoScroll({ panelRef: trTimelinePanelRef });
  const [curAnchors, setCurAnchors] = useState<AnchorPoint[]>(
    automation.anchors.map((a) => {
      return { id: a.id, xNorm: a.xNorm, value: a.value };
    }),
  );
  var isActive = automation.active;

  const anchors = automation.anchors;
  const isBool = automation.isBool === true;

  const laneRef = useRef<SVGSVGElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const nextAnchorIdRef = useRef<number>(3);
  const dragAnchorIdRef = useRef<number | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const isSelectingRef = useRef<boolean>(false);
  const dragStartNormRef = useRef<{ xNorm: number; value: number } | null>(null);
  const dragStartAnchorsRef = useRef<Map<number, AnchorPoint>>(new Map());
  const lastSimplePointerDownAtRef = useRef<number>(0);
  const hoveredAnchorIdRef = useRef<number | null>(null);
  const [selectedAnchorIds, setSelectedAnchorIds] = useState<number[]>([]);
  const [anchorSelBox, setAnchorSelBox] = useState<AnchorSelBox | null>(null);

  const width = timelineMaxScrollMs * pixelsPerMs;

  const pathData = useMemo(() => buildPath(curAnchors, width, height, isBool, automation.curve), [curAnchors, width, height, isBool, automation.curve]);
  const sortedAnchors = useMemo(() => sortAnchors(curAnchors), [curAnchors]);

  useEffect(() => {
    setCurAnchors(anchors);
    const nextId = anchors.reduce((maxId, point) => Math.max(maxId, point.id), 0) + 1;
    nextAnchorIdRef.current = Math.max(1, nextId);
    setSelectedAnchorIds((prev) => prev.filter((id) => anchors.some((a) => a.id === id)));
  }, [anchors]);

  const updateAnchors = (updater: (prev: AnchorPoint[]) => AnchorPoint[]) => {
    setCurAnchors((prev) => {
      const next = updater(prev);
      if (onChange) onChange(next);
      automation.anchors = next;
      return next;
    });
  };

  const upsertAnchorAtPointer = (clientX: number, clientY: number) => {
    const lane = laneRef.current;
    if (!lane) return;

    const localPoint = getSvgLocalPoint(lane, clientX, clientY, width, height);
    if (!localPoint) return;

    updateAnchors((prev) => {
      const sorted = sortAnchors(prev);
      const snapNorm = DRAW_SNAP_PX / Math.max(1, width);
      let nearestId: number | null = null;
      let nearestDist = Number.POSITIVE_INFINITY;
      let value = automation.isBool ? boolifyValue(localPoint.value) : localPoint.value;
      for (const point of sorted) {
        const dist = Math.abs(point.xNorm - localPoint.xNorm);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestId = point.id;
        }
      }

      if (nearestId != null && nearestDist <= snapNorm) {
        return sorted.map((point) => (point.id === nearestId ? { ...point, value: value } : point));
      }

      const nextPoint: AnchorPoint = {
        id: nextAnchorIdRef.current++,
        xNorm: localPoint.xNorm,
        value: value,
      };

      return sortAnchors([...sorted, nextPoint]);
    });
  };

  const deleteAnchors = (anchorIds: number[]) => {
    if (!anchorIds.length) return;
    const idSet = new Set(anchorIds);
    updateAnchors((prev) => prev.filter((p, _) => !idSet.has(p.id) || _ === 0 || _ === curAnchors.length - 1));
    setSelectedAnchorIds((prev) => prev.filter((id) => !idSet.has(id)));
    if (hoveredAnchorIdRef.current != null && idSet.has(hoveredAnchorIdRef.current)) hoveredAnchorIdRef.current = null;
  };

  const moveAnchorAtPointer = (anchorId: number, clientX: number, clientY: number) => {
    const lane = laneRef.current;
    if (!lane) return;

    const localPoint = getSvgLocalPoint(lane, clientX, clientY, width, height);
    if (!localPoint) return;

    const finalValue = automation.isBool ? (localPoint.value < 0.5 ? 0 : 1) : localPoint.value;
    const isEdge = anchorId === curAnchors[0].id || anchorId === curAnchors[curAnchors.length - 1].id;
    updateAnchors((prev) => sortAnchors(prev.map((point) => (point.id === anchorId ? (isEdge ? { ...point, value: finalValue } : { ...point, xNorm: localPoint.xNorm, value: finalValue }) : point))));
  };

  const moveSelectedAnchorsAtPointer = (clientX: number, clientY: number) => {
    const lane = laneRef.current;
    if (!lane) return;

    const localPoint = getSvgLocalPoint(lane, clientX, clientY, width, height);
    const dragStartNorm = dragStartNormRef.current;
    if (!localPoint || !dragStartNorm) return;

    const deltaXNorm = localPoint.xNorm - dragStartNorm.xNorm;
    const deltaValue = localPoint.value - dragStartNorm.value;
    const selectedSet = new Set(selectedAnchorIds);
    const startAnchors = dragStartAnchorsRef.current;

    updateAnchors((prev) => {
      const firstId = prev[0]?.id;
      const lastId = prev[prev.length - 1]?.id;

      const next = prev.map((point) => {
        if (!selectedSet.has(point.id)) return point;
        const startPoint = startAnchors.get(point.id);
        if (!startPoint) return point;

        const nextValue = automation.isBool ? boolifyValue(clamp(startPoint.value + deltaValue, 0, 1)) : clamp(startPoint.value + deltaValue, 0, 1);
        const isEdge = point.id === firstId || point.id === lastId;
        if (isEdge) return { ...point, value: nextValue };

        return {
          ...point,
          xNorm: clamp(startPoint.xNorm + deltaXNorm, 0, 1),
          value: nextValue,
        };
      });

      return sortAnchors(next);
    });
  };

  const startAnchorSelectionBox = (event: React.PointerEvent<SVGSVGElement>) => {
    const lane = laneRef.current;
    if (!lane) return;
    const localPoint = getSvgLocalPoint(lane, event.clientX, event.clientY, width, height);
    if (!localPoint) return;

    const px = localPoint.xNorm * width;
    const py = (1 - localPoint.value) * height;

    activePointerRef.current = event.pointerId;
    isSelectingRef.current = true;
    isDrawingRef.current = false;
    dragAnchorIdRef.current = null;
    setAnchorSelBox({ startX: px, startY: py, endX: px, endY: py });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const updateAnchorSelectionBox = (event: React.PointerEvent<SVGSVGElement>) => {
    const lane = laneRef.current;
    const box = anchorSelBox;
    if (!lane || !box) return;
    const localPoint = getSvgLocalPoint(lane, event.clientX, event.clientY, width, height);
    if (!localPoint) return;

    const endX = localPoint.xNorm * width;
    const endY = (1 - localPoint.value) * height;

    const left = Math.min(box.startX, endX);
    const right = Math.max(box.startX, endX);
    const top = Math.min(box.startY, endY);
    const bottom = Math.max(box.startY, endY);

    const selected = sortedAnchors
      .filter((point) => {
        const px = point.xNorm * width;
        const py = (1 - point.value) * height;
        return px >= left && px <= right && py >= top && py <= bottom;
      })
      .map((point) => point.id);

    setAnchorSelBox((prev) => (prev ? { ...prev, endX, endY } : prev));
    setSelectedAnchorIds(selected);
  };

  const createAnchorAtPointer = (clientX: number, clientY: number): number | null => {
    const lane = laneRef.current;
    if (!lane) return null;

    const localPoint = getSvgLocalPoint(lane, clientX, clientY, width, height);
    if (!localPoint) return null;

    const finalValue = isBool ? (localPoint.value < 0.5 ? 0 : 1) : localPoint.value;
    const newAnchorId = nextAnchorIdRef.current++;

    var newAnchorData = [
      {
        id: newAnchorId,
        xNorm: localPoint.xNorm,
        value: finalValue,
      },
    ];

    updateAnchors((prev) => sortAnchors([...prev, ...newAnchorData]));
    return newAnchorId;
  };

  return (
    <div className={`tr-automation-row${isGlobal ? (isActive ? "--global" : "--global-disabled") : isActive ? "" : "--disabled"}`} style={{ width, height }}>
      <svg
        ref={laneRef}
        tabIndex={0}
        focusable="true"
        onKeyDownCapture={(event) => {
          if (!isActive) return;
          if (event.key !== "Backspace" && event.key !== "Delete" && event.key !== "a") return;
          event.preventDefault();
          event.stopPropagation();
          if (event.key === "a") setSelectedAnchorIds(anchors.map((a) => a.id));
          else if (selectedAnchorIds.length > 0) deleteAnchors(selectedAnchorIds);
          else if (hoveredAnchorIdRef.current != null) deleteAnchor(hoveredAnchorIdRef.current, curAnchors, updateAnchors);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setContextMenu(
            e.nativeEvent,
            getCtxAutomationRowOptions(automation, curAnchors, setSelectedAnchorIds, selectedAnchorIds, updateAnchors, deleteAnchors, ctx, undefined, track),
            setContextMenuData,
          );
        }}
        className={`tr-automation-row__svg${isActive ? "" : " tr-automation-row__svg--disabled"}`}
        width="100%"
        height="100%"
        viewBox={`0 0 ${Math.max(1, width)} ${Math.max(1, height)}`}
        preserveAspectRatio="none"
        onPointerDown={(event) => {
          if (!isActive) return;
          lastClickedRef.current = "anchor";
          if (event.button !== 0) return;
          setContextMenuData(null);
          mouseDownDragHandler(event.nativeEvent);
          event.preventDefault();
          event.stopPropagation();
          laneRef.current?.focus();

          if (event.shiftKey) {
            activePointerRef.current = event.pointerId;
            isDrawingRef.current = true;
            dragAnchorIdRef.current = null;
            event.currentTarget.setPointerCapture(event.pointerId);
            upsertAnchorAtPointer(event.clientX, event.clientY);
          } else startAnchorSelectionBox(event);
        }}
        onPointerMove={(event) => {
          if (!isActive) return;
          if (activePointerRef.current !== event.pointerId) return;
          event.preventDefault();
          event.stopPropagation();
          if (isSelectingRef.current) {
            updateAnchorSelectionBox(event);
            return;
          }
          if (event.shiftKey && isDrawingRef.current) {
            upsertAnchorAtPointer(event.clientX, event.clientY);
            return;
          }
          if (!event.shiftKey && dragAnchorIdRef.current != null) {
            if (selectedAnchorIds.length > 1) moveSelectedAnchorsAtPointer(event.clientX, event.clientY);
            else moveAnchorAtPointer(dragAnchorIdRef.current, event.clientX, event.clientY);
          }
        }}
        onPointerUp={(event) => {
          if (!isActive) return;
          if (activePointerRef.current !== event.pointerId) return;
          activePointerRef.current = null;
          isDrawingRef.current = false;
          isSelectingRef.current = false;
          dragAnchorIdRef.current = null;
          dragStartNormRef.current = null;
          dragStartAnchorsRef.current = new Map();
          if (!event.shiftKey && !event.altKey && anchorSelBox && Math.abs(anchorSelBox?.startX - anchorSelBox?.endX) < 1 && Math.abs(anchorSelBox?.startY - anchorSelBox?.endY) < 1) {
            createAnchorAtPointer(event.clientX, event.clientY);
          }
          setAnchorSelBox(null);
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={(event) => {
          if (activePointerRef.current !== event.pointerId) return;
          activePointerRef.current = null;
          isDrawingRef.current = false;
          isSelectingRef.current = false;
          dragAnchorIdRef.current = null;
          dragStartNormRef.current = null;
          dragStartAnchorsRef.current = new Map();
          setAnchorSelBox(null);
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
      >
        <path className="tr-automation-row__line" d={pathData} style={{ stroke: automation.color ?? "blue" }} />
        {anchorSelBox && (
          <rect
            className="tr-automation-row__sel-box"
            x={Math.min(anchorSelBox.startX, anchorSelBox.endX)}
            y={Math.min(anchorSelBox.startY, anchorSelBox.endY)}
            width={Math.abs(anchorSelBox.endX - anchorSelBox.startX)}
            height={Math.abs(anchorSelBox.endY - anchorSelBox.startY)}
          />
        )}
        {sortedAnchors.map((point) => {
          const cx = point.xNorm * width;
          const cy = (1 - point.value) * height;
          const isSelected = selectedAnchorIds.includes(point.id);

          return (
            <circle
              key={"row_anchor_" + point.id}
              className={`tr-automation-row__anchor${isSelected ? " tr-automation-row__anchor--selected" : ""}`}
              fill="none"
              cx={cx}
              cy={cy}
              r={3}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu(
                  e.nativeEvent,
                  getCtxAutomationRowOptions(automation, curAnchors, setSelectedAnchorIds, selectedAnchorIds, updateAnchors, deleteAnchors, ctx, undefined, track),
                  setContextMenuData,
                );
              }}
              onPointerEnter={() => {
                hoveredAnchorIdRef.current = point.id;
              }}
              onPointerLeave={() => {
                if (hoveredAnchorIdRef.current === point.id) hoveredAnchorIdRef.current = null;
              }}
              onPointerDown={(event) => {
                if (!isActive) return;
                if (event.button !== 0) return;
                const now = performance.now();
                const prevClickAt = lastSimplePointerDownAtRef.current;
                const isDoubleClick = prevClickAt > 0 && now - prevClickAt <= DOUBLE_CLICK_MS;
                lastSimplePointerDownAtRef.current = now;

                event.preventDefault();
                event.stopPropagation();
                laneRef.current?.focus();
                if (event.shiftKey || isDoubleClick) deleteAnchor(point.id, curAnchors, updateAnchors);
                else if (event.altKey || event.metaKey) {
                  setSelectedAnchorIds((prev) => (prev.includes(point.id) ? prev.filter((id) => id !== point.id) : [...prev, point.id]));
                } else {
                  const nextSelected = selectedAnchorIds.includes(point.id) ? [...selectedAnchorIds] : [point.id];
                  setSelectedAnchorIds(nextSelected);

                  const startPoint = getSvgLocalPoint(event.currentTarget.ownerSVGElement as SVGSVGElement, event.clientX, event.clientY, width, height);
                  dragStartNormRef.current = startPoint ? { xNorm: startPoint.xNorm, value: startPoint.value } : null;
                  const startMap = new Map<number, AnchorPoint>();
                  for (const anchor of curAnchors) {
                    if (nextSelected.includes(anchor.id)) startMap.set(anchor.id, { ...anchor });
                  }
                  dragStartAnchorsRef.current = startMap;
                  dragAnchorIdRef.current = point.id;
                  isDrawingRef.current = false;
                  isSelectingRef.current = false;
                  activePointerRef.current = event.pointerId;
                  const svg = laneRef.current;
                  if (svg) svg.setPointerCapture(event.pointerId);
                }
              }}
            />
          );
        })}
      </svg>
      <div className="tr-automation-row__info-max">{automation.max}</div>
      <div className="tr-automation-row__info-min">{automation.min}</div>
    </div>
  );
}

export default TrTimelineAutomationsRow;
