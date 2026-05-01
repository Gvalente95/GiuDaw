import { useRef, useState, useEffect } from "react";

import { toLinearValueFromCurved, toCurvedValueFromLinear, setGlobalDragCursor } from "../utils";
import { clamp } from "utils/math";

import "./HorizontalSlider.css";

interface HorizontalSliderProps {
  onChange?: (value: number, e: MouseEvent) => void;
  minValue?: number;
  maxValue?: number;
  value?: number;
  decimals?: number;
  sensitivity?: number;
  width?: number | string;
  height?: number | string;
  enabled?: boolean;
  fillColor?: string | null;
  backgroundColor?: string | null;
}

export function HorizontalSlider({
  onChange,
  value = 40,
  minValue = 0,
  maxValue = 40,
  decimals = 2,
  sensitivity = 0.35,
  width = 80,
  height = 20,
  fillColor = null,
  backgroundColor = null,
  enabled = true,
}: HorizontalSliderProps) {
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const lastClientXRef = useRef<number | null>(null);
  const dragLinearValueRef = useRef<number>(value);
  const isDraggingRef = useRef(false);

  const [w, setW] = useState<number>(typeof width === "number" ? width : 0);
  const h = typeof height === "number" ? height : 0;

  useEffect(() => {
    if (isDraggingRef.current) return;
    dragLinearValueRef.current = toLinearValueFromCurved(value, minValue, maxValue);
  }, [value, minValue, maxValue]);

  useEffect(() => {
    const element = sliderRef.current;
    if (!element) return;

    const updateWidth = () => {
      const nextWidth = element.getBoundingClientRect().width;
      if (nextWidth > 0) setW(nextWidth);
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(element);
    window.addEventListener("resize", updateWidth);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateWidth);
    };
  }, [height, width]);

  function updateValue(e: MouseEvent, forceAbsolute = false) {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const currentWidth = rect.width > 0 ? rect.width : w;
    if (currentWidth <= 0) return;

    let nextLinearValue: number;
    if (forceAbsolute || decimals <= 0 || e.shiftKey) {
      const diff = clamp(e.clientX - rect.left, 0.001, currentWidth);
      const normDiff = diff / currentWidth;
      nextLinearValue = normDiff * (maxValue - minValue) + minValue;
    } else {
      const previousX = lastClientXRef.current ?? e.clientX;
      const deltaX = e.clientX - previousX;
      const baseStep = (maxValue - minValue) / currentWidth;
      nextLinearValue = dragLinearValueRef.current + deltaX * baseStep * sensitivity;
      dragLinearValueRef.current = nextLinearValue;
      lastClientXRef.current = e.clientX;
    }

    const clampedLinearValue = clamp(nextLinearValue, minValue, maxValue);

    if (decimals > 0) dragLinearValueRef.current = clampedLinearValue;
    const emittedValue = toCurvedValueFromLinear(clampedLinearValue, minValue, maxValue);
    const outputValue = emittedValue;
    if (typeof onChange === "function") onChange(outputValue, e);
  }

  function handleMouseMove(e: MouseEvent) {
    if (!enabled) return;
    updateValue(e, false);
  }

  function handleMouseUp() {
    isDraggingRef.current = false;
    setGlobalDragCursor(false);
    lastClientXRef.current = null;
    window.removeEventListener("mouseup", handleMouseUp);
    window.removeEventListener("mousemove", handleMouseMove);
  }

  function handleMouseDown(e: MouseEvent, options?: { forceAbsoluteStart?: boolean }) {
    if (!enabled) return;
    isDraggingRef.current = true;
    setGlobalDragCursor(true);

    e.stopPropagation();
    e.preventDefault();
    lastClientXRef.current = e.clientX;
    dragLinearValueRef.current = toLinearValueFromCurved(value, minValue, maxValue);
    updateValue(e, options?.forceAbsoluteStart ?? true);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove);
  }

  const renderedWidth = w > 0 ? w : typeof width === "number" ? width : 0;
  const renderedHeight = h > 0 ? h : typeof height === "number" ? height : 0;
  const displayLinearValue = toLinearValueFromCurved(value, minValue, maxValue);
  const x = ((displayLinearValue - minValue) / (maxValue - minValue)) * renderedWidth;
  const displayedValue = isFinite(value) ? `${minValue < 0 && value >= 0 ? "+" : ""}${Number(value).toFixed(decimals)} db` : value;

  const fillStyle = fillColor
    ? {
        height: renderedHeight > 0 ? renderedHeight : undefined,
        width: "100%",
        background: `linear-gradient(to right, rgba(255, 255, 255, 0.24), rgba(0, 0, 0, 0.22)), ${fillColor}`,
      }
    : { height: renderedHeight > 0 ? renderedHeight : undefined, width: x };
  const backgroundStyle = backgroundColor
    ? {
        background: `linear-gradient(to right, rgba(255, 255, 255, 0.14), rgba(0, 0, 0, 0.16)), ${backgroundColor}`,
      }
    : {};

  const containerStyle = { height, width };

  const knobX = x;

  return (
    <div className="horizontal-slider__container" style={containerStyle}>
      <div className="horizontal-slider__value">{displayedValue}</div>
      <div className="horizontal-slider__track-wrap">
        <div className="horizontal-slider__collide-zone" onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent, { forceAbsoluteStart: true })}></div>
        <div ref={sliderRef} className="horizontal-slider" style={backgroundStyle} onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent, { forceAbsoluteStart: true })}>
          <div className="horizontal-slider__fill" style={fillStyle} />
          <div onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent, { forceAbsoluteStart: false })} style={{ left: knobX }} className="horizontal-slider__knob"></div>
        </div>
      </div>
    </div>
  );
}

export default HorizontalSlider;
