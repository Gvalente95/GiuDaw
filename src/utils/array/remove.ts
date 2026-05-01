import { Dispatch, SetStateAction } from "react";

export function removeAt<T>(arr: T[], index: number): T[] {
  if (index < 0 || index >= arr.length) return [...arr];
  return [...arr.slice(0, index), ...arr.slice(index + 1)];
}

export function removeByPredicate<T>(arr: T[], predicate: (item: T) => boolean): T[] {
  return arr.filter((item) => !predicate(item));
}

export function removeAtInStateArray<T>(setState: Dispatch<SetStateAction<T[]>>, index: number) {
  setState((prev) => removeAt(prev, index));
}

export function removeByPredicateInStateArray<T>(setState: Dispatch<SetStateAction<T[]>>, predicate: (item: T) => boolean) {
  setState((prev) => removeByPredicate(prev, predicate));
}
