import { useEffect, useState } from "react";
import FocusOverlay from "../../Containers/FocusOverlay/FocusOverlay";

interface InputPromptOption {
  label: string;
  value: string;
}
interface InputPromptProps {
  message: string;
  options: InputPromptOption[];
  onConfirm: (answers: Record<string, string>) => void;
  onQuit: () => void;
  onStart?: (() => void) | null;
}
export function InputPrompt({ message, options, onConfirm, onQuit, onStart = null }: InputPromptProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    options.forEach((opt) => {
      initial[opt.label] = "";
    });
    return initial;
  });

  useEffect(() => {
    onStart && onStart();
    // eslint-disable-next-line
  }, []);

  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <FocusOverlay onClose={onQuit}>
        <div style={{ background: "#fff", borderRadius: 8, boxShadow: "0 2px 16px rgba(0,0,0,0.2)", padding: 24, minWidth: 320, maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
          <div style={{ marginBottom: 16, fontSize: 18, textAlign: "center" }}>{message}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
            {Array.isArray(options)
              ? options.map((opt, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "8px 0" }}>
                    <span style={{ marginBottom: 4 }}>{opt.label}</span>
                    <input placeholder={opt.value} style={{ textAlign: "center" }} value={answers[opt.label]} onChange={(e) => setAnswers((prev) => ({ ...prev, [opt.label]: e.target.value }))} />{" "}
                  </div>
                ))
              : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: 16 }}>
            <button onClick={() => onConfirm(answers)} style={{ background: "none", border: "none", color: "#888", cursor: "pointer", width: 100 }}>
              Confirm
            </button>
            <button onClick={onQuit} style={{ background: "none", border: "none", color: "#888", cursor: "pointer", width: 100 }}>
              Close
            </button>
          </div>
        </div>
      </FocusOverlay>
    </div>
  );
}

export default InputPrompt;
