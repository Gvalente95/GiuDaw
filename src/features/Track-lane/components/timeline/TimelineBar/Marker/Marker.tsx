import { useRef, useState } from "react";
import { EditableText } from "shared/ui";
import { useGlobalContextMerged, useTrackLaneContext, useSettingsContext } from "contexts/_index";
import { setContextMenu } from "shared/ui";
import { ctxOption } from "shared/ui/Containers/ContextMenu";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { clamp, MagnetizedMs, trMouseXToMs } from "utils";

import "./style.css";

export type MarkerType = { id: string; key: string; position: number; label: string };

interface TrMarkerProps {
  marker: MarkerType;
}

export function getFirstAvailableKey(markers: MarkerType[]): string {
  var keyOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  var curKeys = markers.map((m) => m.key);
  for (const n of keyOptions) {
    if (!curKeys.includes(n)) return n;
  }
  return "10";
}

export function getMarkerClone(marker: MarkerType, key: string = String(Number(marker.key) + 1)): MarkerType {
  return { id: crypto.randomUUID(), label: marker.label, key: key, position: marker.position };
}
export function setMarker(marker: MarkerType, setMarkers: any, label: string = marker.label, position: number = marker.position, key: string = marker.key) {
  setMarkers((prev: MarkerType[]) => prev.map((m) => (m.id === marker.id ? { id: marker.id, label, position, key } : m)));
}

export function TrMarker({ marker }: TrMarkerProps) {
  const allContextMerged = useGlobalContextMerged();
  const { pixelsPerMs, tmTracksRowContainerRef, rowHeights } = useTrackLaneContext();
  const { markers, setContextMenuData, setMarkers } = useSettingsContext();
  const [isDragged, setIsDragged] = useState(false);
  const dragOffset = useRef(0);

  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: tmTracksRowContainerRef,
    onMouseDown: (e) => {
      setIsDragged(true);
      dragOffset.current = trMouseXToMs(e, allContextMerged) - marker.position;
      if (e.altKey) {
        var clone = getMarkerClone(marker, getFirstAvailableKey(markers));
        const mkey = marker.key;
        marker.key = clone.key;
        clone.key = mkey;
        setMarkers((prev) => [...prev, clone]);
      }
    },
    onMouseMove: (e) => {
      var Magnms = MagnetizedMs(trMouseXToMs(e, allContextMerged) - dragOffset.current, allContextMerged.snapValue, pixelsPerMs, allContextMerged.snapStrength);
      let clampedMs = clamp(Magnms, 0, allContextMerged.timelineMaxScrollMs);
      setMarker(marker, setMarkers, marker.label, clampedMs);
    },
    onMouseUp: (e) => {
      setIsDragged(false);
    },
  });

  const h = rowHeights.reduce((sum, h) => sum + h, 0) + 25;

  function trMarkerCtxMenOptions() {
    var keyOptions = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    var curKeys = markers.map((m) => m.key);
    var availableKeys = keyOptions.filter((opt) => !curKeys.includes(opt));

    var subOptions = [];
    for (const n of keyOptions) subOptions.push(ctxOption(`Set Key ['${n}']`, () => setMarker(marker, setMarkers, marker.label, marker.position, n), curKeys.includes(n)));

    var options = [];
    options.push(ctxOption(`Set Marker's key [${availableKeys.length}]`, () => {}, false, null, subOptions));
    options.push(
      ctxOption(`Delete Marker`, () => {
        setMarkers((prev) => prev.filter((m) => m.id !== marker.id));
      }),
    );

    return options;
  }

  return (
    <div
      style={{ left: marker.position * pixelsPerMs }}
      className={`tr-marker${isDragged ? " tr-marker--dragged" : ""}`}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu(e.nativeEvent, trMarkerCtxMenOptions(), setContextMenuData);
      }}
      onMouseDownCapture={(e) => {
        e.preventDefault();
        e.stopPropagation();
        mouseDownDragHandler(e.nativeEvent);
      }}
    >
      <div className="tr-marker--line" style={{ height: h }}></div>
      <div style={{ display: "flex", flexDirection: "row" }}>
        <EditableText
          style={{ marginLeft: "4px", marginTop: "2px", fontSize: "12px", height: "100%", top: "0%" }}
          text={marker.label}
          onRename={(name) => setMarker(marker, setMarkers, name)}
          displayMaxChar={12}
        />
        <span onClick={(e) => setContextMenu(e.nativeEvent, trMarkerCtxMenOptions(), setContextMenuData)} className="tr-marker--key">
          {marker.key}
        </span>
      </div>
    </div>
  );
}

export default TrMarker;
