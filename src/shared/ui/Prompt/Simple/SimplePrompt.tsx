import { useState, useEffect } from "react";
import FocusOverlay from "../../Containers/FocusOverlay/FocusOverlay";

interface SimplePromptArgs {
  prompt: string;
  value: string;
  onClose: () => void;
  onChange?: ((v: string) => void) | null;
  onConfirm: (v: string) => void;
  onStart?: (() => void) | null;
  onValidate?: ((v: string) => boolean) | null;
}
export function SimplePrompt({ prompt, value, onChange = null, onClose, onConfirm, onStart = null, onValidate = null }: SimplePromptArgs) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    setDraft(value);
  }, [value]);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    // Allow empty string always, otherwise validate if onValidate exists
    if (onValidate && newValue !== "" && !onValidate(newValue)) {
      return;
    }
    setDraft(newValue);
    if (onChange) onChange(newValue);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      onConfirm(draft);
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  return (
    <FocusOverlay onStart={onStart} onClose={onClose}>
      <div>
        <label>
          <span style={{ marginRight: 20, color: "white" }}>{prompt}</span>
          <input type="text" value={draft} onChange={handleInputChange} onKeyDown={handleKeyDown} style={{ marginLeft: 8 }} autoFocus />
        </label>
      </div>
    </FocusOverlay>
  );
}
export default SimplePrompt;
