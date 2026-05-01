interface useMouseHandlersProp {
  onMouseDown?: ((e: MouseEvent) => void) | null;
  onDrag?: ((e: MouseEvent) => void) | null;
  onMouseUp?: ((e: MouseEvent) => void) | null;
  preventDefault?: boolean;
}
export function useMouseHandlers({ onMouseDown = null, onDrag = null, onMouseUp = null, preventDefault = true }: useMouseHandlersProp) {
  function handleMouseDown(e: MouseEvent | React.MouseEvent) {
    if (preventDefault) {
      if ("preventDefault" in e) e.preventDefault();
      if ("stopPropagation" in e) e.stopPropagation();
    }

    const nativeEvent = "nativeEvent" in e ? (e.nativeEvent as MouseEvent) : e;

    if (preventDefault) {
      nativeEvent.preventDefault();
      nativeEvent.stopPropagation();
    }

    if (onMouseDown) onMouseDown(nativeEvent);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }
  function handleMouseUp(e: MouseEvent) {
    if (onMouseUp) onMouseUp(e);
    window.removeEventListener("mouseup", handleMouseUp);
    window.removeEventListener("mousemove", handleMouseMove);
  }
  function handleMouseMove(e: MouseEvent) {
    if (onDrag) onDrag(e);
  }
  return { handleMouseDown };
}
