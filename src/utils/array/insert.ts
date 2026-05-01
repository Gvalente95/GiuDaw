import { Dispatch, SetStateAction } from "react";

export function insertAt<T>(arr: T[], index: number, element: T): T[] {
  const safeIndex = Math.max(0, Math.min(index, arr.length));
  return [...arr.slice(0, safeIndex), element, ...arr.slice(safeIndex)];
}

export function appendItem<T>(arr: T[], element: T): T[] {
  return [...arr, element];
}

export function prependItem<T>(arr: T[], element: T): T[] {
  return [element, ...arr];
}

export function insertInStateArray<TState, TInsert extends TState>(setState: Dispatch<SetStateAction<TState[]>>, element: TInsert, index: number = Number.MAX_SAFE_INTEGER) {
  setState((prev) => insertAt(prev, index, element));
}

export function appendInStateArray<TState, TInsert extends TState>(setState: Dispatch<SetStateAction<TState[]>>, element: TInsert) {
  setState((prev) => appendItem(prev, element));
}

export function prependInStateArray<TState, TInsert extends TState>(setState: Dispatch<SetStateAction<TState[]>>, element: TInsert) {
  setState((prev) => prependItem(prev, element));
}
