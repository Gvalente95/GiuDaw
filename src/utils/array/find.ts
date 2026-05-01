export function findIndexesBy<T>(arr: T[], predicate: (item: T) => boolean): number[] {
  return arr.reduce((acc: number[], item, i) => {
    if (predicate(item)) acc.push(i);
    return acc;
  }, []);
}
export function findBy<T>(arr: T[], predicate: (item: T) => boolean): T | undefined {
  return arr.find(predicate);
}
export function findIndexBy<T>(arr: T[], predicate: (item: T) => boolean): number {
  return arr.findIndex(predicate);
}
