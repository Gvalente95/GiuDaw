import { Numeric_ControllerProperty } from "../../type";
import "./style.css";

const toSliderText = (value: number, digits = 2): string => {
  if (digits <= 0) return `${Math.round(value)}`;
  return value.toFixed(digits);
};

interface KnobProps {
  label: string;
  knobId: string;
  property: Numeric_ControllerProperty;
  onChange: (nextValue: number) => void;
  digits?: number;
  className?: string;
  showLimits?: boolean;
  renderOption?: (value: number) => string;
}

export function Knob({ label, property, onChange, digits, showLimits, className, renderOption }: KnobProps) {
  const { min, max, value, step } = property;
  const clampedRange = Math.max(max - min, 0.0001);
  const normalized = Math.max(0, Math.min(1, (value - min) / clampedRange));
  const toSteppedValue = (rawValue: number): number => {
    const quantized = Math.round(rawValue / step) * step;
    return Math.max(min, Math.min(max, quantized));
  };

  const renderValue = (value: number, digit?: number): string => {
    if (renderOption) return renderOption(value);
    else return toSliderText(value, digit);
  };

  return (
    <span className={className ? `knob-item ${className}` : "knob-item"}>
      <span className="knob-label">{label}</span>
      <span className="knob-value">{renderValue(property.value, digits)}</span>
      {/* <span className="knob-value-min">{toSliderText(property.min, digits)}</span> */}

      <span className={`knob-field`.trim()}>
        <span
          className={`knob-input nodrag`.trim()}
          style={{ "--knob-ratio": normalized } as React.CSSProperties}
          onPointerDown={(event) => {
            if (event.button !== 0) {
              event.preventDefault();
              event.stopPropagation();
              return;
            }

            event.preventDefault();

            if (event.altKey) {
              onChange(property.default);
              return;
            }

            const pointerId = event.pointerId;
            const startY = event.clientY;
            const startValue = value;

            const applyFromClientY = (clientY: number, fineMode: boolean, randomMode: boolean) => {
              const deltaY = startY - clientY;

              const precisionDivisor = fineMode ? 520 : 140;
              const raw = startValue + (deltaY / precisionDivisor) * clampedRange;
              onChange(toSteppedValue(raw));
            };

            const handlePointerMove = (moveEvent: PointerEvent) => {
              if (moveEvent.pointerId !== pointerId) return;
              applyFromClientY(moveEvent.clientY, !!moveEvent.shiftKey, !!moveEvent.metaKey);
            };

            const clearPointer = (upEvent: PointerEvent) => {
              if (upEvent.pointerId !== pointerId) return;
              document.body.classList.remove("knob-dragging");
              window.removeEventListener("pointermove", handlePointerMove);
              window.removeEventListener("pointerup", clearPointer);
              window.removeEventListener("pointercancel", clearPointer);
            };
            window.addEventListener("pointermove", handlePointerMove);
            window.addEventListener("pointerup", clearPointer);
            window.addEventListener("pointercancel", clearPointer);
          }}
          // eslint-disable-next-line
          role="slider"
          tabIndex={0}
        >
          <span className="knob-random-cone" aria-hidden="true" />
          <span className="knob-indicator" />
        </span>
        {showLimits && (
          <>
            <span className="knob-value-min">{renderValue(property.min, 0)}</span>
            <span className="knob-value-max">{renderValue(property.max, 0)}</span>
          </>
        )}
      </span>
    </span>
  );
}
