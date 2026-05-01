import { useRef, useState, useEffect } from "react";

import "./SlideButton.css";

export function SlideButton({ options, curIdx, label, onChangeIndex }: { options: string[] | number[]; curIdx: number; label?: string; onChangeIndex: (idx: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const handleUp = () => setExpanded(false);
    window.addEventListener("mouseup", handleUp);
    return () => window.removeEventListener("mouseup", handleUp);
  }, [expanded]);

  const handleOptionMouseDown = (idx: number) => {
    onChangeIndex(idx);
    setExpanded(false);
  };

  const handleMainMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setExpanded(true);
    setHoverIdx(curIdx);
  };

  return (
    <div className="ui-slide-button__container" ref={containerRef} style={{ display: "inline-block", position: "relative" }}>
      <div className="ui-slide-button" onMouseDown={handleMainMouseDown} style={{ zIndex: expanded ? 2 : 1 }}>
        {options[curIdx]}
      </div>
      {expanded && (
        <div
          className="ui-slide-button__options-floating"
          style={{
            display: "flex",
            position: "fixed",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            background: "var(--button-bg, #3a3a3a)",
            borderRadius: 4,
            boxShadow: "0 2px 16px #000a",
            zIndex: 10000,
            padding: "6px 12px",
          }}
        >
          {options.map((opt, idx) => (
            <div
              key={idx}
              className={"ui-slide-button" + (idx === curIdx ? " ui-slide-button--active" : " ui-slide-button--lateral-option") + (hoverIdx === idx ? " ui-slide-button--hover" : "")}
              style={{
                margin: "0 6px",
                opacity: idx === curIdx ? 1 : 0.5,
                border: hoverIdx === idx ? "2px solid #fff" : undefined,
                cursor: "pointer",
                minWidth: 24,
                textAlign: "center",
                fontSize: 15,
              }}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              onMouseDown={() => handleOptionMouseDown(idx)}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
      {label && (
        <div className="ui-slide-button__label-bar" style={{ marginTop: 6, textAlign: "center", fontSize: 11, color: "#aaa", width: "100%" }}>
          {label}
        </div>
      )}
    </div>
  );
}

export default SlideButton;
