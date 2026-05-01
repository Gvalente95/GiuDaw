import { Dispatch, SetStateAction } from "react";

export type BaseContextMenuData = {
  x: number;
  y: number;
};

export function useContextMenu<T extends BaseContextMenuData>(setContextMenuData: Dispatch<SetStateAction<T | null>>) {
  function openContextMenu(e: MouseEvent | React.MouseEvent, payload: Omit<T, "x" | "y">) {
    e.preventDefault();
    e.stopPropagation();

    const native = "nativeEvent" in e ? e.nativeEvent : e;
    setContextMenuData({
      ...(payload as T),
      x: native.clientX,
      y: native.clientY,
    });
  }

  function closeContextMenu() {
    setContextMenuData(null);
  }

  return { openContextMenu, closeContextMenu };
}
