import { useState, useEffect } from "react";
import { clamp } from "utils/math";

interface DraggableValueInputProps {
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (nextValue: number) => void;
  onControlPointerDown: (event: React.PointerEvent) => void;
}

export const DraggableValueInput = ({ value, min, max, step, disabled = false, onChange, onControlPointerDown }: DraggableValueInputProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(() => value.toFixed(2));

  useEffect(() => {
    if (!isEditing) setDraft(value.toFixed(2));
  }, [isEditing, value]);

  const clampValue = (nextValue: number): number => clamp(nextValue, min, max);

  const commitDraft = () => {
    const parsed = Number(draft.trim());
    if (Number.isFinite(parsed)) onChange(clampValue(parsed));
    else setDraft(value.toFixed(2));
    setIsEditing(false);
  };

  const beginDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (isEditing || disabled) return;

    onControlPointerDown(event);
    event.preventDefault();
    const startX = event.clientX;
    const startValue = value;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const delta = moveEvent.clientX - startX;
      const nextRaw = startValue + delta * step;
      const quantized = Math.round(nextRaw / step) * step;
      onChange(clampValue(quantized));
    };

    const stopDrag = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
  };

  if (isEditing) {
    return (
      <input
        type="text"
        inputMode="decimal"
        className="math-value-input nodrag"
        value={draft}
        onPointerDown={onControlPointerDown}
        onChange={(event) => {
          if (disabled) return;
          setDraft(event.target.value);
        }}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter") commitDraft();
          else if (event.key === "Escape") {
            setDraft(value.toFixed(2));
            setIsEditing(false);
          }
        }}
        autoFocus
      />
    );
  }

  return (
    <button
      type="button"
      className="math-value-drag-display nodrag"
      onPointerDown={beginDrag}
      onDoubleClick={() => {
        if (disabled) return;
        setIsEditing(true);
      }}
      title={disabled ? "Disabled" : "Drag horizontally to adjust, double click to type"}
      disabled={disabled}
    >
      {value.toFixed(2)}
    </button>
  );
};
