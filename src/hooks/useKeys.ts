import { useEffect, useState } from "react";

export const keys: { [key: string]: boolean | null | string } = { keyClicked: null, alt: false, shift: false, ctrl: false, meta: false };

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  keys.keyClicked = e.key;
  keys.alt = e.altKey;
  keys.shift = e.shiftKey;
  keys.ctrl = e.ctrlKey;
});
window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
  keys.keyClicked = e.key;
  keys.alt = e.altKey;
  keys.shift = e.shiftKey;
  keys.ctrl = e.ctrlKey;
});

export function useKeys() {
  const [currentKeys, setCurrentKeys] = useState({ ...keys });

  useEffect(() => {
    function updateKeys() {
      setCurrentKeys({ ...keys });
    }
    window.addEventListener("keydown", updateKeys);
    window.addEventListener("keyup", updateKeys);
    return () => {
      window.removeEventListener("keydown", updateKeys);
      window.removeEventListener("keyup", updateKeys);
    };
  }, []);

  return currentKeys;
}
