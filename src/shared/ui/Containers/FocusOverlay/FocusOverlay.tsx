import React, { ReactNode, useEffect } from "react";
import { useSettingsContext } from "contexts/Settings_Context";

import "./style.css";

interface FocusOverlayProps {
  children: ReactNode;
  panelRef?: React.RefObject<HTMLElement> | null;
  onClose: () => void;
  onStart?: (() => void) | null;
  onConfirm?: (() => void) | null;
  color?: string;
}
export function FocusOverlay({ children, panelRef = null, onConfirm = null, onStart = null, onClose, color = "rgba(0,0,0,0.35)" }: FocusOverlayProps) {
  const { ref } = useSettingsContext();

  useEffect(() => {
    if (onStart) onStart();
    return () => {
      if (ref.current) ref.current.tabIndex = 0;
    };
  }, []);

  const style: React.CSSProperties =
    panelRef && panelRef.current
      ? {
          position: "absolute",
          top: 0,
          left: 0,
          width: panelRef.current.offsetWidth,
          height: panelRef.current.offsetHeight,
          background: color,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "auto",
        }
      : {
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: color,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "auto",
        };

  if (panelRef && panelRef.current) {
    const rect = panelRef.current.getBoundingClientRect();
    style.top = rect.top + window.scrollY;
    style.left = rect.left + window.scrollX;
  }

  return (
    <div style={style} className={`ui-focus-overlay ${panelRef && panelRef.current ? "ui-focus-overlay--with-panel" : "ui-focus-overlay--without-panel"}`} onClick={onClose}>
      {children}
    </div>
  );
}

export default FocusOverlay;
