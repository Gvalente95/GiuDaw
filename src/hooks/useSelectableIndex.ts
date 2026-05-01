import { Dispatch, SetStateAction } from "react";

type SelectableMouseLike = Pick<MouseEvent, "shiftKey" | "metaKey" | "ctrlKey">;

export function useSelectableIndex(selected: number[], setSelected: Dispatch<SetStateAction<number[]>>) {
  function selectIndex(index: number, e?: SelectableMouseLike) {
    const withShift = Boolean(e?.shiftKey);
    const withToggle = Boolean(e?.metaKey || e?.ctrlKey);

    if (withShift) {
      setSelected((prev) => (prev.includes(index) ? prev : [...prev, index]));
      return;
    }

    if (withToggle) {
      setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));
      return;
    }

    setSelected([index]);
  }

  return {
    isSelected: (index: number) => selected.includes(index),
    selectIndex,
  };
}
