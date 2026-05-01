export function filterBy<T>(arr: T[], predicate: (item: T) => boolean): T[] {
  return arr.filter(predicate);
}

// Returns two arrays, first contains elements that aggree with predicate, second all others
export function splitArray<T>(arr: T[], predicate: (item: T) => boolean): [T[], T[]] {
  const [arrA, arrB] = arr.reduce<[T[], T[]]>(
    ([a, b], item) => {
      if (predicate(item)) a.push(item);
      else b.push(item);
      return [a, b];
    },
    [[], []],
  );
  return [arrA, arrB];
}

export function partitionArray<T>(arr: T[], predicate: (item: T) => boolean): T[] {
  const [a, b] = splitArray(arr, predicate);
  return [...a, ...b];
}
