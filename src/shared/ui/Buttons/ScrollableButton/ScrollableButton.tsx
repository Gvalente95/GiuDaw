import { useRef, useState } from "react";
import { useMouseHandlers } from "hooks/useMouseHandler";

import "./ScrollableButton.css";

interface ScrollableButtonProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: any;
  style?: any;
  label: string;
}
export function ScrollableButton({ value, min = 0, max = 100, step = 1, onChange, style = {}, label, ...props }: ScrollableButtonProps) {
  const inputRef = useRef<any>(null);
  const [editing, setEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  function clamp(val: number) {
    return Math.max(min, Math.min(max, val));
  }

  const mouseHandler = useMouseHandlers({
    onDrag: (e: MouseEvent) => {
      setInputValue((prev) => {
        const newValue = clamp(prev + e.movementX);
        onChange(newValue);
        return newValue;
      });
    },
  });

  function handleClick() {
    setEditing(true);
    setInputValue(value);
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 0);
  }

  function handleInputChange(e: any) {
    setInputValue(e.target.value);
  }

  function handleInputBlur() {
    const num = Number(inputValue);
    if (!isNaN(num)) onChange(clamp(num));
    setEditing(false);
  }

  function handleInputKeyDown(e: any) {
    e.stopPropagation();
    if (e.key === "Enter") {
      handleInputBlur();
    } else if (e.key === "Escape") {
      setEditing(false);
    } else if (e.key === "Backspace") {
      // Remove last digit from inputValue
      const str = inputValue.toString();
      const updated = str.slice(0, -1);
      const validUpdated = clamp(Number(updated));
      setInputValue(validUpdated);
      if (updated !== "") {
        const num = validUpdated;
        if (!isNaN(num)) onChange(clamp(num));
      }
    }
  }

  return (
    <button className="button ui-scrollable-button" style={{ minWidth: 48, minHeight: 32, ...style }} onMouseDown={(e) => mouseHandler.handleMouseDown(e.nativeEvent)} onClick={handleClick} {...props}>
      {editing ? (
        <input
          ref={inputRef}
          type="number"
          value={inputValue}
          min={min}
          max={max}
          step={step}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleInputKeyDown}
          style={{ width: 48, fontSize: 14, textAlign: "center" }}
        />
      ) : (
        <span>
          {label ? label + ": " : ""}
          {value}
        </span>
      )}
    </button>
  );
}

export default ScrollableButton;
