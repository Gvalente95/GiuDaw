import FocusOverlay from "../../Containers/FocusOverlay/FocusOverlay";

interface AlertBoxOption {
  label: string;
  onUse: () => void;
}
interface AlertBoxProps {
  message: string;
  options: AlertBoxOption[];
  onQuit: () => void;
}
export function ActionPrompt({ message, options, onQuit }: AlertBoxProps) {
  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <FocusOverlay onClose={onQuit}>
        <div style={{ background: "#fff", borderRadius: 8, boxShadow: "0 2px 16px rgba(0,0,0,0.2)", padding: 24, minWidth: 320, maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
          <div style={{ marginBottom: 16, fontSize: 18, textAlign: "center" }}>{message}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {Array.isArray(options)
              ? options.map((opt, i) => (
                  <button key={i} onClick={opt.onUse} style={{ padding: "8px 16px", borderRadius: 4, border: "1px solid #ccc", background: "#f5f5f5", cursor: "pointer" }}>
                    {opt.label}
                  </button>
                ))
              : null}
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <button onClick={onQuit} style={{ marginTop: 16, background: "none", border: "none", color: "#888", cursor: "pointer" }}>
              Close
            </button>
          </div>
        </div>
      </FocusOverlay>
    </div>
  );
}

export default ActionPrompt;
