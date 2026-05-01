import { useState, ReactNode, useRef } from "react";
import ReactDOM from "react-dom";

import "./style.css";

export interface InfoBoxProps {
  info: string;
  className?: string;
  children: ReactNode;
}

export function InfoBox({ info, children }: InfoBoxProps) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const getPosition = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      return { top: rect.bottom + window.scrollY + 5, left: rect.left + 5 + window.scrollX };
    }
    return { top: 0, left: 0 };
  };

  const pos = getPosition();

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }} onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
      {children}
      {visible &&
        ReactDOM.createPortal(
          <div
            className="ui-info-box"
            style={{
              top: pos.top,
              left: pos.left,
            }}
          >
            {info}
          </div>,
          document.body,
        )}
    </div>
  );
}

export default InfoBox;
