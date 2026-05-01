import { useDragObject } from "hooks/useDragObject";
import { useRef, useEffect, useState, useId, useMemo } from "react";
import { createPortal } from "react-dom";
import { EQ_DB_LIMIT, EQ_FREQ_STEPS, EQ_TYPE_TO_COLOR } from "./utils/const";

import { removeEqAnchors } from "./utils/remove";
import { buildEqPath, buildAnalyzerEqPath } from "./utils/path";

import { CloseButton, DropDownMenuButton, setContextMenu, Slider, ToggleButton } from "shared/ui";
import { useGlobalContextMerged } from "contexts/Global_Context";
import { EqAnchor, RESOLUTION_OPTIONS } from "./utils/type";
import { getEqAnchorCtxOptions, getNormalizedEqPoints, xPercToEqFreq, xToEqFreq, yPercToEqDebAmount, yToEqGain } from "./utils/get";
import { addEqAnchor, eqPointAtMouse, updateEqAnchors, updateEqAnchorBandwidth } from "./utils/update";
import { closeTrackEqVisibility } from "./utils/toggle";

import "./style.css";
import { ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { updateTrackAnalyzer, updateTrackEq, updateTrackEqRuntime } from "models/track/player/update";

function getNormalizedWheelDelta(e: React.WheelEvent) {
  const dominantDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY;
  const modeScale = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? 0.1 : e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 1.5 : 6;
  return dominantDelta * modeScale;
}

export function TrackFloatingEq({ trackId }: { trackId: number }) {
  const ctx = useGlobalContextMerged();
  const { setTracks, setContextMenuData } = ctx;
  const ref = useRef(null);
  const { position, handleMouseDown } = useDragObject({ objectRef: ref, startPosition: [window.innerWidth * 0.25, window.innerHeight * 0.25], optionsOrContained: { contained: false } });
  const isDragging = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [aspect, setAspect] = useState(1);
  const gridId = useId().replace(/:/g, "");

  const minorGridId = `eq-grid-minor-${gridId}`;
  const fillGradientId = `eq-fill-gradient-${gridId}`;
  const analyzerGradientId = `eq-analyzer-fill-gradient-${gridId}`;
  const analyzerXGradientId = `eq-analyzer-fill-x-gradient-${gridId}`;

  const majorGridYValues = [10, 50, 90];

  const track = ctx.tracks.find((t) => t.id === trackId) || ctx.masterTrack;

  const [analyzerSide, setAnalyzerSide] = useState<"left" | "right" | "both">("both");
  const [analyzerIntensity, setAnalyzerIntensity] = useState(0.8);
  const [anchors, setAnchors] = useState<EqAnchor[]>(track?.eqData.anchors ?? []);
  const [selectedPointIds, setSelectedPointIds] = useState<number[]>([]);

  const pathData = useMemo(() => {
    return buildEqPath(anchors);
  }, [anchors]);

  const confirmer = (nextAnchors: EqAnchor[]) => {
    if (!track) return;

    const nextEqData = { ...track.eqData, anchors: nextAnchors };
    const nextTrack = { ...track, eqData: nextEqData };

    setAnchors(nextAnchors);
    if (track.type === "master") ctx.setMasterTrack({ ...track, eqData: { ...track.eqData, anchors: nextAnchors } });
    else
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id === trackId) return { ...t, eqData: { ...t.eqData, anchors: nextAnchors } };
          return t;
        }),
      );
    updateTrackEq(nextTrack, nextEqData, ctx);
    setSelectedPointIds((prev) => prev.filter((id) => nextAnchors.find((a) => a.id === id)));
  };

  const updater = (nextAnchors: EqAnchor[]) => {
    setAnchors(nextAnchors);
    if (!track) return;
    updateTrackEqRuntime(track, { ...track.eqData, anchors: nextAnchors }, ctx);
  };

  useEffect(() => {
    function updateAspect() {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setAspect(rect.width / rect.height);
      }
    }
    updateAspect();
    window.addEventListener("resize", updateAspect);
    return () => window.removeEventListener("resize", updateAspect);
  }, []);

  useEffect(() => {
    function handleWindowKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setSelectedPointIds([]);
      }
      if ((e.key === "Backspace" || e.key === "Delete") && selectedPointIds.length) {
        e.preventDefault();
        e.stopPropagation();
        removeEqAnchors(selectedPointIds, anchors, confirmer);
      }
    }

    window.addEventListener("keydown", handleWindowKeyDown, true);
    return () => window.removeEventListener("keydown", handleWindowKeyDown, true);
  }, [selectedPointIds, anchors, confirmer]);

  if (!track) {
    return <></>;
  }

  const points = getNormalizedEqPoints(anchors);
  const analyzerPath = buildAnalyzerEqPath(track, analyzerSide, ctx, analyzerIntensity);

  const eqComponent = (
    <div
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      ref={ref}
      className="mx-track-column__eq-full"
      style={{ left: position[0]!, top: position[1]! }}
    >
      <div
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (e.detail === 2) closeTrackEqVisibility(trackId, ctx);
          else handleMouseDown(e.nativeEvent);
        }}
        className="mx-track-column__eq-full--header"
      >
        <ToggleButton
          style={{ position: "absolute", left: 0, height: 18, boxShadow: "none", backgroundColor: "rgba(255, 255, 255, 0)", border: "none" }}
          state={analyzerSide === "left"}
          label={"L"}
          onClick={() => setAnalyzerSide("left")}
        />
        <ToggleButton
          style={{ position: "absolute", left: 22, height: 18, boxShadow: "none", backgroundColor: "rgba(255, 255, 255, 0)", border: "none" }}
          state={analyzerSide === "both"}
          label={"M"}
          onClick={() => setAnalyzerSide("both")}
        />
        <ToggleButton
          style={{ position: "absolute", left: 48, height: 18, boxShadow: "none", backgroundColor: "rgba(255, 255, 255, 0)", border: "none" }}
          state={analyzerSide === "right"}
          label={"R"}
          onClick={() => setAnalyzerSide("right")}
        />
        <div style={{ position: "absolute", top: -3, left: 75 }}>
          <DropDownMenuButton
            style={{ width: 80, boxShadow: "none", backgroundColor: "rgba(255, 255, 255, 0)", border: "none", borderRadius: 0, height: 18 }}
            label={"Res: " + String(track.eqData.size)}
            options={RESOLUTION_OPTIONS.map((opt) =>
              ctxSimpleOption(String(opt), () => {
                setTracks((prev) =>
                  prev.map((t) => {
                    if (t.id === trackId) return { ...t, eqData: { ...t.eqData, size: opt } };
                    return t;
                  }),
                );
                updateTrackAnalyzer(track, { ...track.eqData, size: opt }, ctx);
              }),
            )}
          />
        </div>
        <div style={{ position: "absolute", left: 165 }}>
          <Slider
            height={18}
            fillColor={"none"}
            backgroundColor={"none"}
            label={"smoothing"}
            displayValue={false}
            minValue={0.1}
            maxValue={0.9}
            sensitivity={1}
            value={track.eqData.smoothing}
            onChange={(v) => {
              setTracks((prev) =>
                prev.map((t) => {
                  if (t.id === trackId) return { ...t, eqData: { ...t.eqData, smoothing: v } };
                  return t;
                }),
              );
              updateTrackAnalyzer(track, { ...track.eqData, smoothing: v }, ctx);
            }}
          />
        </div>
        <div style={{ position: "absolute", left: 255 }}>
          <Slider
            height={18}
            fillColor={"none"}
            backgroundColor={"none"}
            label={"intensity"}
            displayValue={false}
            minValue={0.2}
            maxValue={1.5}
            sensitivity={1}
            value={analyzerIntensity}
            onChange={(v) => setAnalyzerIntensity(v)}
          />
        </div>
        {"EQ:" + track.label}
        <div style={{ position: "absolute", right: "0px", top: 5 }}>
          <CloseButton onClose={() => closeTrackEqVisibility(trackId, ctx)} />
        </div>
      </div>
      <svg
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setContextMenuData(null);
          addEqAnchor(eqPointAtMouse(e.nativeEvent, ref, anchors), anchors, confirmer);
        }}
        onPointerMove={(e) => {
          if (isDragging.current) updateEqAnchors(selectedPointIds, anchors, updater, xToEqFreq(e.clientX, ref), yToEqGain(e.clientY, ref));
        }}
        onPointerUp={(e) => {
          isDragging.current = false;
          confirmer(anchors);
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setSelectedPointIds([]);
          setContextMenuData(null);
        }}
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 148, 86, 0.36)" />
            <stop offset="49%" stopColor="rgba(144, 255, 64, 0.18)" />
            <stop offset="50%" stopColor="rgba(255, 255, 255, 0.08)" />
            <stop offset="51%" stopColor="rgba(72, 124, 255, 0.14)" />
            <stop offset="100%" stopColor="rgba(147, 46, 255, 0.3)" />
          </linearGradient>
          <linearGradient id={analyzerGradientId} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 254, 254, 0.5)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </linearGradient>
          <linearGradient id={analyzerXGradientId} x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(135, 91, 255, .9)" />
            <stop offset="100%" stopColor="rgba(255, 246, 145, 0.9)" />
          </linearGradient>

          <pattern id={minorGridId} width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="0.1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="100" height="95" fill={`url(#${minorGridId})`} />
        {Array.from(EQ_FREQ_STEPS.keys()).map((xPercent) => (
          <path key={`eqMajorGridXLine_${track.id}_${xPercent}`} d={`M ${xPercent} 0 L ${xPercent} 95`} fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="0.2" />
        ))}
        {Array.from(EQ_FREQ_STEPS.entries()).map(([xPercent, freq], i) => (
          <text
            key={`${i}_eqMajorGridXValue_${track.id}`}
            fill="rgba(255, 255, 255, 0.5)"
            fontSize="2"
            textAnchor="middle"
            dominantBaseline="hanging"
            pointerEvents="none"
            transform={`translate(${xPercent === 0 ? 2 : i === EQ_FREQ_STEPS.size - 1 ? xPercent - 3 : xPercent} 2) scale(${1 / aspect} 1)`}
          >
            {formatEqFrequencyLabel(freq)}
          </text>
        ))}
        {majorGridYValues.map((y, i) => (
          <text
            key={`${i}_eqMajorGridYValue_${track.id}`}
            fill="rgba(255, 255, 255, 0.5)"
            fontSize="2"
            textAnchor="middle"
            dominantBaseline="hanging"
            pointerEvents="none"
            transform={`translate(2, ${y === 0 ? 2 : i === majorGridYValues.length - 1 ? y - 3 : y}) scale(${1 / aspect} 1)`}
          >
            {formatEqGainDbLabel(EQ_DB_LIMIT - (y / 100) * EQ_DB_LIMIT * 2)}
          </text>
        ))}
        {analyzerPath && (
          <>
            <path d={analyzerPath} stroke="white" strokeWidth=".5" fill={`url(#${analyzerGradientId})`} vectorEffect="non-scaling-stroke" />
            <path d={analyzerPath} stroke="none" fill={`url(#${analyzerXGradientId})`} style={{ mixBlendMode: "multiply", opacity: 0.75 }} vectorEffect="non-scaling-stroke" />
          </>
        )}
        {pathData ? (
          <path d={pathData} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1" fill={`url(#${fillGradientId})`} vectorEffect="non-scaling-stroke"></path>
        ) : (
          <path d="M 0 50 L 100 50" stroke="rgb(40, 77, 212)" strokeWidth=".1" />
        )}

        {points.map((point, i) => (
          <g key={`eqPointGroup_${point.id}_${i}_${track.id}`}>
            {isDragging.current && selectedPointIds.includes(point.id) && (
              <g transform={`translate(${point.x - 4}, ${point.y - 10})`}>
                <rect x={0} y={0} width={8} height={8} fill="rgba(0, 0, 0, 0.1)" />
                <text fill="rgba(242, 187, 255, 0.5)" fontSize="2.5" textAnchor="start" dominantBaseline="hanging" pointerEvents="none" transform={`translate(1, 1) scale(${1 / aspect} 1)`}>
                  {`${formatEqFrequencyLabel(xPercToEqFreq(point.x))}`}
                </text>
                <text fill="rgba(200, 255, 181, 0.5)" fontSize="2.5" textAnchor="start" dominantBaseline="hanging" pointerEvents="none" transform={`translate(1, 4.5) scale(${1 / aspect} 1)`}>
                  {`${formatEqGainDbLabel(yPercToEqDebAmount(point.y))}`}
                </text>
              </g>
            )}
            <ellipse
              key={`eqPoint_${point.id}_${i}_${track.id}`}
              onWheelCapture={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const delta = getNormalizedWheelDelta(e);
                const anchor = anchors.find((and) => and.id === point.id);
                if (anchor) updateEqAnchorBandwidth(point.id, anchors, anchor.bandwidth + delta, confirmer);
              }}
              onPointerDownCapture={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedPointIds([point.id]);
                isDragging.current = true;
              }}
              onContextMenuCapture={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu(e.nativeEvent, getEqAnchorCtxOptions(point.id, anchors, updater), setContextMenuData);
              }}
              onPointerUpCapture={(e) => {}}
              className="mx-track-column__eq-full--anchor"
              fill={selectedPointIds.includes(point.id) ? "rgba(255, 255, 255, 1)" : EQ_TYPE_TO_COLOR[point.type]}
              cx={point.x}
              cy={point.y}
              rx={1 / aspect}
              ry={1}
            />
          </g>
        ))}
      </svg>
    </div>
  );
  return createPortal(eqComponent, document.body);
}

function formatEqFrequencyLabel(frequency: number) {
  return `${Math.round(frequency)}hz`;
}

function formatEqGainDbLabel(gainDb: number) {
  return `${Math.round(gainDb)}db`;
}
