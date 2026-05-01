import { useRef, useState, useEffect } from "react";

import { toLinearValueFromCurved, toCurvedValueFromLinear, setGlobalDragCursor } from "../utils";
import { clamp } from "utils/math";

import "./VerticalSlider.css";

interface VerticalSliderProps {
  onChange: (value: number, e?: MouseEvent | null) => void;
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

export function VerticalSlider({
  onChange,
  value = 40,
  minValue = 0,
  maxValue = 40,
  decimals = 2,
  sensitivity = 0.35,
  width = 20,
  height = 80,
  fillColor = null,
  backgroundColor = null,
  enabled = true,
}: VerticalSliderProps) {
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const lastClientYRef = useRef<number | null>(null);
  const dragLinearValueRef = useRef<number>(value);
  const isDraggingRef = useRef(false);

  const [h, setH] = useState<number>(typeof height === "number" ? height : 0);
  const w = typeof width === "number" ? width : 0;

  useEffect(() => {
    if (isDraggingRef.current) return;
    dragLinearValueRef.current = toLinearValueFromCurved(value, minValue, maxValue);
  }, [value, minValue, maxValue]);

  useEffect(() => {
    const element = sliderRef.current;
    if (!element) return;

    const updateHeight = () => {
      const nextHeight = element.getBoundingClientRect().height;
      if (nextHeight > 0) setH(nextHeight);
    };

    updateHeight();

    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(element);
    window.addEventListener("resize", updateHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [height, width]);

  function updateValue(e: MouseEvent, forceAbsolute = false) {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const down = rect.bottom;
    const currentHeight = rect.height > 0 ? rect.height : h;
    if (currentHeight <= 0) return;

    let nextLinearValue: number;
    if (forceAbsolute || decimals <= 0 || e.shiftKey) {
      const diff = clamp(down - e.clientY, 0.001, currentHeight);
      const normDiff = diff / currentHeight;
      nextLinearValue = normDiff * (maxValue - minValue) + minValue;
    } else {
      const previousY = lastClientYRef.current ?? e.clientY;
      const deltaY = previousY - e.clientY;
      const baseStep = (maxValue - minValue) / currentHeight;
      nextLinearValue = dragLinearValueRef.current + deltaY * baseStep * sensitivity;
      dragLinearValueRef.current = nextLinearValue;
      lastClientYRef.current = e.clientY;
    }

    const clampedLinearValue = clamp(nextLinearValue, minValue, maxValue);
    if (decimals > 0) dragLinearValueRef.current = clampedLinearValue;
    const emittedValue = toCurvedValueFromLinear(clampedLinearValue, minValue, maxValue);
    const outputValue = emittedValue;
    onChange(outputValue, e);
  }

  function handleMouseMove(e: MouseEvent) {
    if (!enabled) return;
    updateValue(e, false);
  }

  function handleMouseUp() {
    isDraggingRef.current = false;
    setGlobalDragCursor(false);
    lastClientYRef.current = null;
    window.removeEventListener("mouseup", handleMouseUp);
    window.removeEventListener("mousemove", handleMouseMove);
  }

  function handleMouseDown(e: MouseEvent, options?: { forceAbsoluteStart?: boolean }) {
    if (!enabled) return;
    isDraggingRef.current = true;
    setGlobalDragCursor(true);

    e.stopPropagation();
    e.preventDefault();
    lastClientYRef.current = e.clientY;
    dragLinearValueRef.current = toLinearValueFromCurved(value, minValue, maxValue);
    updateValue(e, options?.forceAbsoluteStart ?? true);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove);
  }

  const renderedWidth = w > 0 ? w : typeof width === "number" ? width : 0;
  const renderedHeight = h > 0 ? h : typeof height === "number" ? height : 0;
  const displayLinearValue = toLinearValueFromCurved(value, minValue, maxValue);
  const y = ((displayLinearValue - minValue) / (maxValue - minValue)) * renderedHeight;
  const displayedValue = `${minValue < 0 && value >= 0 ? "+" : ""}${isFinite(Number(value)) ? Number(value).toFixed(decimals) : "∞"}`;

  const fillStyle = fillColor
    ? {
        width: renderedWidth > 0 ? renderedWidth : undefined,
        height: y,
        background: `linear-gradient(to bottom, rgba(255, 255, 255, 0.24), rgba(0, 0, 0, 0.22)), ${fillColor}`,
      }
    : { width: renderedWidth > 0 ? renderedWidth : undefined, height: y };
  const backgroundStyle = backgroundColor
    ? {
        background: `linear-gradient(to bottom, rgba(255, 255, 255, 0.14), rgba(0, 0, 0, 0.16)), ${backgroundColor}`,
      }
    : {};

  const containerStyle = { height, width };

  const knobY = renderedHeight - y;

  return (
    <div className="vertical-slider__container" style={containerStyle}>
      <div className="vertical-slider__value">{displayedValue}</div>
      <div className="vertical-slider__track-wrap">
        <div className="vertical-slider__collide-zone" onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent, { forceAbsoluteStart: true })}></div>
        <div ref={sliderRef} className="vertical-slider" style={backgroundStyle} onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent, { forceAbsoluteStart: true })}>
          <div className="vertical-slider__fill" style={fillStyle} />
          <div onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent, { forceAbsoluteStart: false })} style={{ top: knobY }} className="vertical-slider__knob"></div>
        </div>
      </div>
    </div>
  );
}

export default VerticalSlider;
