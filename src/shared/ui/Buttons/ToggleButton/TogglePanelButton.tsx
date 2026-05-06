import { useEffect } from "react";
import { togglePanelVisibility } from "utils";

import IconButton from "../IconButton/IconButton";
import ToggleButton from "./ToggleButton";

interface TogglePanelButtonProps {
  panelIcon?: string | null;
  panelLabel?: string | null;
  panelRef: any;
  key?: string | null;
}

function isPanelOpen(panelRef: any) {
  const curSize = panelRef.current.getSize().asPercentage;
  const panelIsOpen = !(curSize && curSize > 0);
  return panelIsOpen;
}

export function TogglePanelButton({ panelIcon, panelLabel, panelRef, key = null }: TogglePanelButtonProps) {
  function togglePanel() {
    togglePanelVisibility(panelRef);
  }

  useEffect(() => {
    if (!key) return;
    function handleKeyDown(e: KeyboardEvent) {
      // Accept both string and KeyboardEvent.key
      if (e.key === key) {
        e.preventDefault();
        togglePanel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [key, togglePanel]);

  return (
    <div>
      {panelIcon ? (
        <IconButton label={panelLabel} iconUrl={panelIcon} iconColor="rgb(170, 147, 210)" onClick={togglePanel} />
      ) : (
        <ToggleButton label={panelLabel} onClick={togglePanel} state={isPanelOpen(panelRef)} />
      )}
    </div>
  );
}

export default TogglePanelButton;
