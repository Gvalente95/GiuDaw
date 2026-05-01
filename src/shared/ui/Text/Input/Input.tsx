import { ChangeEvent, useState } from "react";

interface InputProps {
  placeHolder?: string;
  onInputChange?: (value: string) => void;
  onEndInput?: (value: string) => void;
  inputType?: string;
  validation?: ((value: string) => boolean) | null;
  style?: {};
}
export function Input({ placeHolder, onEndInput, onInputChange, inputType = "all", validation = null, style = {}, ...props }: InputProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function filterInput(val: string) {
    if (inputType === "char") return val.replace(/[^a-zA-Z]/g, "");
    if (inputType === "number") return val.replace(/[^0-9.-]/g, "");
    return val;
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const filtered = filterInput(e.target.value);
    setValue(filtered);
    if (onInputChange) onInputChange(filtered);
    setError(null);
  }

  function handleEndInput() {
    if (validation && !validation(value)) {
      setError("Invalid input");
      return;
    }
    setError(null);
    if (onEndInput) onEndInput(value);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    e.stopPropagation();
    if (e.key === "Enter") {
      handleEndInput();
      (e.target as HTMLInputElement).blur();
    }
  }

  return (
    <div className="ui-input-container" style={{ display: "inline-block", ...style }}>
      <input
        className={`ui-input${error ? " ui-input--error" : ""}`}
        type="text"
        placeholder={placeHolder}
        value={value}
        onChange={handleChange}
        onBlur={handleEndInput}
        onKeyDown={handleKeyDown}
        {...props}
      />
      {error && (
        <span className="ui-input-error" style={{ color: "#e55", fontSize: "0.8em", marginLeft: 4 }}>
          {error}
        </span>
      )}
    </div>
  );
}

export default Input;
