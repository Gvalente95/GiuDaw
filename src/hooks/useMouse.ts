import { useState, useEffect } from "react";

export const mouse: { x: number; y: number; dx: number; dy: number; button: any; detail: number } = { x: 0, y: 0, dx: 0, dy: 0, button: null, detail: 0 };
window.addEventListener("mousedown", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.dx = e.movementX;
  mouse.dy = e.movementY;
  mouse.button = e.button;
  mouse.detail = e.detail;
});

window.addEventListener("mouseup", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.dx = e.movementX;
  mouse.dy = e.movementY;
  mouse.button = e.button;
  mouse.detail = e.detail;
});

export function useMouse() {
  const [currentMouse, setCurrentMouse] = useState(mouse);

  useEffect(() => {
    function updateMouse() {
      setCurrentMouse(mouse);
    }
    window.addEventListener("mousedown", updateMouse);
    window.addEventListener("mouseup", updateMouse);
    return () => {
      window.removeEventListener("mousedown", updateMouse);
      window.removeEventListener("mouseup", updateMouse);
    };
  }, []);
  return currentMouse;
}
