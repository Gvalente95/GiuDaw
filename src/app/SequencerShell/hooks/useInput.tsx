import { useGlobalContext, useGlobalContextMerged, useSettingsContext } from "contexts/_index";
import { useEffect } from "react";
import { onUserEndInteraction, onUserStartInteraction } from "services/RedoManager";
import { keyActions } from "services/input/default";

function useInput(): {
  handleMouseDown: (e: MouseEvent) => void;
  handleMouseUp: (e: MouseEvent) => void;
  handleKeyDown: (e: KeyboardEvent) => void;
  handleKeyUp: (e: KeyboardEvent) => void;
} {
  const allContext = useGlobalContext();
  const allContextMerged = useGlobalContextMerged();
  const { setContextMenuData, KeyBinding, lastClickedPanel } = useSettingsContext();

  const handleMouseDown = (e: MouseEvent) => {
    if ((e.target as HTMLElement)?.closest("#ui-debugger")) return;
    onUserStartInteraction(allContextMerged);
  };

  const handleMouseUp = (e: MouseEvent) => onUserEndInteraction(allContextMerged);
  const handleKeyDown = (e: KeyboardEvent) => {
    if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || (document.activeElement as HTMLElement).isContentEditable)) {
      return;
    }
    setContextMenuData(null);
    const key = e.key;
    if (key === "Tab") e.preventDefault();

    const keyObj = KeyBinding.find(
      (k) =>
        k.key === e.key &&
        (k.ignSecial ||
          ((k.alt === undefined ? !e.altKey : k.alt === e.altKey) &&
            (k.control === undefined ? !e.ctrlKey : k.control === e.ctrlKey) &&
            (k.shift === undefined ? !e.shiftKey : k.shift === e.shiftKey) &&
            (k.meta === undefined ? !e.metaKey : k.meta === e.metaKey))) &&
        (!k.panel || lastClickedPanel === k.panel),
    );

    if (keyObj && keyObj.fct && keyActions[keyObj.fct]) {
      e.preventDefault();
      keyActions[keyObj.fct](e, allContextMerged, allContext);
    }
    const isRedoCmd = e.metaKey;
    if (!isRedoCmd) onUserStartInteraction(allContextMerged);
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    if (!e.metaKey) onUserEndInteraction(allContextMerged);
  };

  useEffect(() => {
    const handleWindowMouseUp = () => {
      onUserEndInteraction(allContextMerged);
    };
    window.addEventListener("mouseup", handleWindowMouseUp, true);
    return () => window.removeEventListener("mouseup", handleWindowMouseUp, true);
  }, [allContextMerged]);

  return { handleKeyDown, handleKeyUp, handleMouseDown, handleMouseUp };
}

export default useInput;
