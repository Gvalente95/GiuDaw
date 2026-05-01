import { useRef, useState, useEffect } from "react";

import { clamp } from "utils/math";
import { useMouseHandlers } from "hooks/useMouseHandler";

import "./Slider.css";

function scale(val: number, f0: number, f1: number, t0: number, t1: number) {
  return ((val - f0) * (t1 - t0)) / (f1 - f0) + t0;
}

const LOG_CURVE_FACTOR = 3;

function toCurvedValueFromLinear(linearValue: number, minValue: number, maxValue: number) {
  if (maxValue === minValue) return linearValue;
  const t = clamp((linearValue - minValue) / (maxValue - minValue), 0, 1);
  const curvedT = 1 - Math.pow(1 - t, LOG_CURVE_FACTOR);
  return scale(curvedT, 0, 1, minValue, maxValue);
}

function toLinearValueFromCurved(curvedValue: number, minValue: number, maxValue: number) {
  if (maxValue === minValue) return curvedValue;
  const curvedT = clamp((curvedValue - minValue) / (maxValue - minValue), 0, 1);
  const t = 1 - Math.pow(1 - curvedT, 1 / LOG_CURVE_FACTOR);
  return scale(t, 0, 1, minValue, maxValue);
}

interface SliderProps {
  minValue?: number;
  maxValue?: number;
  value?: number;
  onChange?: (value: number, e: MouseEvent) => void;
  decimals?: number;
  label?: string | null;
  icon?: string | null;
  width?: number | string;
  height?: number | string;
  displayValue?: boolean;
  valueType?: string;
  enabled?: boolean;
  showSteps?: boolean;
  fillColor?: string | null;
  backgroundColor?: string | null;
  sensitivity?: number;
  isLogarythmic?: boolean;
}

export function Slider({
  minValue = 0,
  maxValue = 40,
  value = 40,
  onChange,
  decimals = 2,
  label = null,
  icon = null,
  width = 80,
  height = 20,
  displayValue = true,
  valueType = "",
  enabled = true,
  showSteps = false,
  fillColor = null,
  backgroundColor = null,
  sensitivity = 0.35,
  isLogarythmic = false,
}: SliderProps) {
  const dragCursorClassName = "slider-drag-cursor";

  function setGlobalDragCursor(active: boolean) {
    document.body.classList.toggle(dragCursorClassName, active);
  }

  const sliderRef = useRef<any>(null);
  const lastClientXRef = useRef<number | null>(null);
  const dragLinearValueRef = useRef<number>(value);
  const isDraggingRef = useRef(false);
  const [w, setW] = useState<number>(typeof width === "number" ? width : 0);
  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (e) => {
      if (!enabled) return;
      isDraggingRef.current = true;
      e.stopPropagation();
      setGlobalDragCursor(true);
      lastClientXRef.current = e.clientX;
      dragLinearValueRef.current = isLogarythmic ? toLinearValueFromCurved(value, minValue, maxValue) : value;
      updateValue(e, true);
    },
    onDrag: (e) => {
      updateValue(e, false);
    },
    onMouseUp: () => {
      isDraggingRef.current = false;
      setGlobalDragCursor(false);
      lastClientXRef.current = null;
    },
  });

  useEffect(() => {
    return () => setGlobalDragCursor(false);
  }, []);

  useEffect(() => {
    if (isDraggingRef.current) return;
    dragLinearValueRef.current = isLogarythmic ? toLinearValueFromCurved(value, minValue, maxValue) : value;
  }, [value, isLogarythmic, minValue, maxValue]);

  useEffect(() => {
    const element = sliderRef.current as HTMLDivElement | null;
    if (!element) return;

    const updateSize = () => {
      const nextWidth = element.getBoundingClientRect().width;
      if (nextWidth > 0) setW(nextWidth);
    };

    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(element);
    window.addEventListener("resize", updateSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [width, height]);

  function updateValue(e: MouseEvent, forceAbsolute = false) {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const left = rect.left;
    const currentWidth = rect.width > 0 ? rect.width : w;
    if (currentWidth <= 0) return;

    let nextLinearValue: number;
    if (forceAbsolute || decimals <= 0 || e.shiftKey) {
      const diff = e.clientX - left;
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
    const emittedValue = isLogarythmic ? toCurvedValueFromLinear(clampedLinearValue, minValue, maxValue) : clampedLinearValue;
    const outputValue = isLogarythmic ? emittedValue : Number(emittedValue.toFixed(decimals));
    if (onChange) onChange(outputValue, e);
  }

  const renderedWidth = w > 0 ? w : typeof width === "number" ? width : 0;
  const displayLinearValue = isLogarythmic ? toLinearValueFromCurved(value, minValue, maxValue) : value;
  const normalizedValue = clamp((displayLinearValue - minValue) / (maxValue - minValue), 0, 1);
  const x = normalizedValue * renderedWidth;
  const displayNumericValue = value;
  const displayedValue = displayValue
    ? !isFinite(displayNumericValue)
      ? String(displayNumericValue).slice(0, 4)
      : `${minValue < 0 && displayNumericValue >= 0 ? "+" : ""}${Number(displayNumericValue).toFixed(decimals)}${valueType}`
    : "";
  const hasIcon = Boolean(icon);
  const hasLabel = Boolean(label);
  const showValue = Boolean(displayValue);

  const labelClassName = hasIcon && showValue ? "slider__overlay-label slider__overlay-label--bottom-left" : "slider__overlay-label slider__overlay-label--center";
  const valueClassName = hasLabel ? "slider__overlay-value slider__overlay-value--bottom-right" : "slider__overlay-value slider__overlay-value--center";
  const totalSteps = Math.max(0, Math.round(maxValue - minValue));
  const stepLinesCount = showSteps && totalSteps > 1 ? totalSteps - 1 : 0;

  const fillStyle = fillColor
    ? {
        width: x,
        background: `linear-gradient(to bottom, rgba(255, 255, 255, 0.24), rgba(0, 0, 0, 0.22)), ${fillColor}`,
      }
    : { width: x };
  const backgroundStyle = backgroundColor
    ? {
        background: `linear-gradient(to bottom, rgba(255, 255, 255, 0.14), rgba(0, 0, 0, 0.16)), ${backgroundColor}`,
        width,
        height,
      }
    : { width, height };

  return (
    <div
      ref={sliderRef}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleMouseDown(e.nativeEvent);
      }}
      className="slider"
      style={backgroundStyle}
    >
      <div className="slider__fill" style={fillStyle} />
      {stepLinesCount > 0 && (
        <div className="slider__steps" aria-hidden="true">
          {Array.from({ length: stepLinesCount }, (_, idx) => {
            const leftPercent = ((idx + 1) / totalSteps) * 100;
            return <span key={idx} className="slider__step-line" style={{ left: `${leftPercent}%` }} />;
          })}
        </div>
      )}
      {icon && <div className="slider__icon">{typeof icon === "string" ? <img src={icon} alt="icon" /> : icon}</div>}
      {(hasLabel || showValue) && (
        <div className="slider__overlay">
          {hasLabel && <span className={labelClassName}>{label}</span>}
          {showValue && <span className={valueClassName}>{displayedValue}</span>}
        </div>
      )}
    </div>
  );
}

export default Slider;
