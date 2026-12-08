// Small helpers that aren't tied to one feature.

export const pickRandom = <T,>(arr: T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

// Add `item` if it's missing, remove it if it's present. Returns a new array.
export const toggle = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
