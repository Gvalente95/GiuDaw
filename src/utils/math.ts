export function clamp(val: number, min: number, max: number) {
  return val < min ? min : val > max ? max : val;
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
