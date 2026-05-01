import { useEffect, useRef } from "react";

import type { Region } from "models/region/type";

import { useGlobalContextMerged } from "contexts/Global_Context";
import { DropDownMenuButton, setContextMenu } from "shared/ui";

import { selZoneType, useEditorSelZone, useWheelEditor } from "./hooks";
import { editorMsToWidth, getRegionEditorCtxOptions, getRegionEditorSelZoneCtxOptions, placePlayheadAtEditorX } from "./utils";

import "./style.css";
import { getRegionImage } from "models/region/utils";

export function RegionEditorBar() {
  const defaultStyle = { width: "100%", borderRadius: 0, margin: "none", boxDisplay: "border-box", top: 0, height: "100%", boxShadow: "none" };
  return (
    <div className="region-editor--editor-menu">
      <DropDownMenuButton style={defaultStyle} label="Trim Section Options" options={[{ label: "a", onUse: () => {} }]} />
      <DropDownMenuButton style={defaultStyle} label="Normalize section Options" options={[{ label: "a", onUse: () => {} }]} />
      <DropDownMenuButton style={defaultStyle} label="Quantize Section Options" options={[{ label: "a", onUse: () => {} }]} />
      <DropDownMenuButton style={defaultStyle} label="Gain Options" options={[{ label: "a", onUse: () => {} }]} />
      <DropDownMenuButton style={defaultStyle} label="Normalize section" options={[{ label: "a", onUse: () => {} }]} />
      <DropDownMenuButton style={defaultStyle} label="yo" options={[{ label: "a", onUse: () => {} }]} />
      <DropDownMenuButton style={defaultStyle} label="yo" options={[{ label: "a", onUse: () => {} }]} />
    </div>
  );
}

export function RegionEditorSelZone({ selZonePx, selZoneMs, region, isDragging }: { selZonePx: selZoneType; selZoneMs: selZoneType; region: Region; isDragging: boolean }) {
  const ctx = useGlobalContextMerged();
  const { setContextMenuData } = ctx;

  return (
    <div
      onContextMenuCapture={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu(e.nativeEvent, getRegionEditorSelZoneCtxOptions(selZoneMs, region, ctx), setContextMenuData);
      }}
      className={`region-editor--sel-zone${isDragging ? "--dragged" : ""}`}
      style={{ left: selZonePx.start, width: selZonePx.end - selZonePx.start }}
    ></div>
  );
}

export function RegionEditorRegionDisplay({ region }: { region: Region }) {
  const ctx = useGlobalContextMerged();
  const { setContextMenuData } = ctx;
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {}, [region.gain]);

  const imgData = getRegionImage(region, ctx);

  const { playheadEditorPos, zoom } = useWheelEditor({ region, containerRef });
  const { selZonePx, selZoneMs, handleMouseDown, isDragging } = useEditorSelZone({ region, zoom, containerRef });
  const leftCropWidth = editorMsToWidth(region.truncStart, region, zoom, containerRef);
  const rightCropWidth = editorMsToWidth(region.truncEnd, region, zoom, containerRef);

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu(e.nativeEvent, getRegionEditorCtxOptions(ctx, region), setContextMenuData);
      }}
      ref={containerRef}
      className="region-editor--region-image--container"
      onMouseDownCapture={(e) => handleMouseDown(e)}
    >
      <div className="region-editor--region-image-crop" style={{ left: 0, width: `${leftCropWidth}px` }}></div>
      <div className="region-editor--region-image-crop" style={{ right: 0, width: `${rightCropWidth}px` }}></div>
      {playheadEditorPos !== null && <div className="region-editor--playhead" style={{ left: `${playheadEditorPos}px` }}></div>}
      {selZonePx.start !== -1 && <RegionEditorSelZone selZonePx={selZonePx} selZoneMs={selZoneMs} region={region} isDragging={isDragging} />}
      <img
        style={{
          width: `${zoom * 100}%`,
        }}
        className="region-editor--region-image"
        src={imgData.img || ""}
      ></img>
    </div>
  );
}

export function RegionEditor() {
  const { regions, selectedRegionIds } = useGlobalContextMerged();

  const targetRegion = selectedRegionIds.length ? regions.find((r) => r.id === selectedRegionIds[0]) : null;

  return (
    <div className="region-editor">
      {targetRegion ? (
        <>
          <div className="region-editor--container">
            <RegionEditorBar />
            <RegionEditorRegionDisplay region={targetRegion} />
          </div>
        </>
      ) : (
        <div className="region-editor--empty">No Region Selected</div>
      )}
    </div>
  );
}
