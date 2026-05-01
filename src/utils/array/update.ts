import { Dispatch, SetStateAction } from "react";

export function updateByPredicate<T>(arr: T[], predicate: (item: T) => boolean, updater: (item: T) => T): T[] {
  return arr.map((item) => (predicate(item) ? updater(item) : item));
}

export function updateByPredicateInStateArray<T>(setState: Dispatch<SetStateAction<T[]>>, predicate: (item: T) => boolean, updater: (item: T) => T) {
  setState((prev) => updateByPredicate(prev, predicate, updater));
}
