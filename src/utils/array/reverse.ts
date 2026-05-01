import { Dispatch, SetStateAction } from "react";

export function getReversedArraySelection<T>(arr: T[], selectedIndexes: number[]): T[] {
  const selected = new Set(selectedIndexes);
  return arr.filter((_, index) => !selected.has(index));
}

export function reverseStateArrayByIndexes<T>(setState: Dispatch<SetStateAction<T[]>>, selectedIndexes: number[]) {
  const selected = new Set(selectedIndexes);
  setState((prev) => prev.filter((_, index) => !selected.has(index)));
}

export function reverseStateArrayByIds<T extends { id: number }>(setIdSelectionState: Dispatch<SetStateAction<number[]>>, arr: T[], selectedIds: number[]) {
  const selectedSet = new Set(selectedIds);
  const filteredArr = arr.filter((item) => !selectedSet.has(item.id));
  const ids = filteredArr.map((t) => t.id);
  setIdSelectionState(ids);
}

export function reverseStateArray<T>(setState: Dispatch<SetStateAction<T[]>>, arr: T[], selected: T[]) {
  const selectedSet = new Set(selected);
  setState(arr.filter((item) => !selectedSet.has(item)));
}
