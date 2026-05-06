import { GlobalContextMerged, useGlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModuleInstrument } from "models/track/module/type";
import type { PackageSlotUnionType, controlLabelType } from "./Controllers/type";

import { getSelectedTracks } from "models/track/utils/_index";
import { isEmptyModule } from "models/track/module/utils/bool";

import { GetControllersComponents, ControllerTypeToControllerCategory } from "./Controllers/utils";
import { Fragment, ReactElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { hexToRgb } from "utils";

import { IconButton, setContextMenu } from "shared/ui";
import { getAllTrackControlsOptions } from "shared/contextMenuOptions/moduleCtx";

import lockIcon from "assets/img/icons/toggle/lock.svg";

import "./style.css";

const elementsToZigZagGrid = (n: number, elements: (ReactElement | null)[], t: Track, lastCat: any, ctx: GlobalContextMerged) => {
  const rows = [];
  const elementsCopy = [...elements];
  elementsCopy.push(<div onMouseDown={(e) => setContextMenu(e.nativeEvent, getAllTrackControlsOptions(t, ctx, lastCat), ctx.setContextMenuData)} className="track-editor--ghost-controller" />);
  while (elementsCopy.length % n !== 0) {
    elementsCopy.push(null);
  }
  for (let i = 0; i < elementsCopy.length; i += n) {
    let row = elementsCopy.slice(i, i + n);
    if ((i / n) % 2 === 1) row = row.reverse();
    rows.push(row);
  }
  return rows;
};

export function getOrderedPackagesList(t: Track): PackageSlotUnionType[] {
  let instrument: TrackModuleInstrument | null = t.instrumentModule;
  let fxModules: PackageSlotUnionType[] = t.effectModules
    .map((m, index) => ({ m, index }))
    .filter(({ m }) => !isEmptyModule(m))
    .map(({ m, index }, filteredIdx) => ({
      module: m,
      slot: { type: ControllerTypeToControllerCategory[m.label], idx: index, filteredIdx },
    }));
  let midiModules: PackageSlotUnionType[] = t.midiTransformerModules
    .map((m, index) => ({ m, index }))
    .filter(({ m }) => !isEmptyModule(m))
    .map(({ m, index }) => {
      return { module: m, label: m.label, slot: { type: ControllerTypeToControllerCategory[m.label], idx: index } };
    });
  if (!isEmptyModule(instrument) && instrument) {
    let instrumentPackage: PackageSlotUnionType = { module: instrument, slot: { type: ControllerTypeToControllerCategory[instrument.label], idx: 0 } };
    return [...midiModules, instrumentPackage, ...fxModules];
  }
  return [...midiModules, ...fxModules];
}

export function getTrackModuleControllersData(t: Track, modules: PackageSlotUnionType[], ctx: GlobalContextMerged): (ReactElement | null)[] {
  return GetControllersComponents(t, modules, ctx);
}

export function TrackEditor() {
  const ctx = useGlobalContextMerged();
  const containerRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<Array<Array<HTMLDivElement | null>>>([]);
  const [numCols, setNumCols] = useState(2);
  const [resizeTick, setResizeTick] = useState(0);
  const [cellCenters, setCellCenters] = useState<{ x: number; xLeft: number; xRight: number; yTop: number; yBottom: number; col: number; row: number }[]>([]);
  const [track, setTrack] = useState<Track>(ctx.tracks[0]);
  const [isLocked, setIsLocked] = useState(false);

  function setTargetTrack() {
    const selTracks = getSelectedTracks(ctx);
    const tr = selTracks.length ? selTracks[0] : ctx.masterTrack;
    setTrack(tr);
  }
  useEffect(() => {
    if (!isLocked) setTargetTrack();
  }, ctx.selectedTracksIndexes);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setNumCols(Math.max(1, Math.floor(w / (240 + 16))));
      setResizeTick((t) => t + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!track) setTargetTrack();

  const orderedModules = getOrderedPackagesList(track);
  const lastCat = orderedModules.length ? ControllerTypeToControllerCategory[orderedModules[orderedModules.length - 1].module.label as controlLabelType] : null;
  const elements = getTrackModuleControllersData(track, orderedModules, ctx);
  const grid = elementsToZigZagGrid(numCols, elements, track, lastCat, ctx);

  useLayoutEffect(() => {
    const newCenters: { x: number; xLeft: number; xRight: number; yTop: number; yBottom: number; col: number; row: number }[] = [];
    const containerEl = containerRef.current;
    if (!containerEl) return;
    const parentRect = containerEl.getBoundingClientRect();
    for (let rowIdx = 0; rowIdx < colRefs.current.length; rowIdx++) {
      const cols = colRefs.current[rowIdx] || [];
      for (let colIdx = 0; colIdx < cols.length; colIdx++) {
        const colEl = cols[colIdx];
        if (!colEl) continue;
        const controller = colEl.firstElementChild as HTMLElement | null;
        const target = controller ?? colEl;
        const rect = target.getBoundingClientRect();
        newCenters.push({
          x: rect.left - parentRect.left + rect.width * 0.5,
          xLeft: rect.left - parentRect.left,
          xRight: rect.right - parentRect.left,
          yTop: rect.top - parentRect.top,
          yBottom: rect.bottom - parentRect.top,
          col: colIdx,
          row: rowIdx,
        });
      }
    }
    setCellCenters(newCenters);
  }, [grid.length, elements.length, numCols, resizeTick]);

  function getTrackEditorHeaderInfo() {
    let label = `Track: ${track.label}`;
    const midiCount = track.midiTransformerModules.length;
    const instrumentCount = track.instrumentModule ? 1 : 0;
    const fxCount = track.effectModules.length;

    if (ctx.showDebugger) {
      if (midiCount) label += ` midi modules=${midiCount}`;
      if (instrumentCount) label += ` instrument modules=${instrumentCount}`;
      if (fxCount) label += ` fx modules=${fxCount}`;
    }

    return label;
  }

  return (
    <div className="track-editor" style={{ "--track-color": hexToRgb(track.color) } as React.CSSProperties}>
      <div className="track-editor--background"></div>
      <div className="track-editor--track-info">
        {<span className="track-editor--track-info-name">{getTrackEditorHeaderInfo()}</span>}
        {
          <IconButton
            iconColor={`${isLocked ? "white" : "rgba(0, 0, 0, 0.5)"}`}
            className="track-editor--track-info-lock-button"
            iconUrl={lockIcon}
            style={{ width: 25, height: 25 }}
            onClick={() => {
              if (isLocked) setTargetTrack();
              setIsLocked(!isLocked);
            }}
          />
        }
      </div>
      <div className="track-editor--controllers-container" ref={containerRef} style={{ position: "relative" }}>
        {grid.map((row, rowIdx) => (
          <div className="track-editor--row" key={rowIdx}>
            {row.map((cell, colIdx) => (
              <div
                key={colIdx}
                className="track-editor--col"
                style={{ width: `${100 / numCols}%` }}
                ref={(el) => {
                  if (!colRefs.current[rowIdx]) colRefs.current[rowIdx] = Array(numCols).fill(null);
                  colRefs.current[rowIdx][colIdx] = cell !== null ? el : null;
                }}
              >
                {cell}
              </div>
            ))}
          </div>
        ))}

        {cellCenters.map((center) => {
          const rightNeighbor = cellCenters.find((c) => c.row === center.row && c.col === center.col + 1);
          const hLine = rightNeighbor ? (
            <div
              key={`hconn-${center.row}-${center.col}`}
              className="track-editor--connector"
              style={{
                left: center.xRight,
                top: (center.yTop + center.yBottom) / 2 - 1,
                width: Math.max(0, rightNeighbor.xLeft - center.xRight),
                position: "absolute",
                transform: "none",
              }}
            />
          ) : null;

          let next: typeof center | undefined;
          if (center.row % 2 === 0 && center.col === numCols - 1) {
            next = cellCenters.find((c) => c.row === center.row + 1 && c.col === numCols - 1);
          } else if (center.row % 2 === 1 && center.col === 0) {
            next = cellCenters.find((c) => c.row === center.row + 1 && c.col === 0);
          }
          const vLine = next
            ? (() => {
                const x1 = center.x;
                const y1 = center.yBottom;
                const x2 = next!.x;
                const y2 = next!.yTop;
                const dx = x2 - x1;
                const dy = y2 - y1;
                const length = Math.sqrt(dx * dx + dy * dy);
                const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
                return (
                  <div
                    key={`zigzag-line-${center.row}-${center.col}`}
                    className="track-editor--connector-vertical"
                    style={{
                      left: x1,
                      top: y1,
                      width: length,
                      height: 2,
                      transform: `rotate(${angle}deg)`,
                      transformOrigin: "0 50%",
                      pointerEvents: "none",
                    }}
                  />
                );
              })()
            : null;

          return (
            <Fragment key={`conn-${center.row}-${center.col}`}>
              {hLine}
              {vLine}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
