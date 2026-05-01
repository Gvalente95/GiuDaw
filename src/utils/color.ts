export function hexToRgb(hex: string) {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3)
    hex = hex
      .split("")
      .map((x) => x + x)
      .join("");
  const num = parseInt(hex, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export function calculateVelocityColor(velocity: number) {
  const minColor: any = "rgb(114, 129, 196)";
  const maxColor: any = "rgb(200, 141, 110)";
  const minColorArr = minColor.match(/\d+/g).map(Number);
  const maxColorArr = maxColor.match(/\d+/g).map(Number);
  const stepNormalized = velocity;
  const result = minColorArr.map((v: number, i: number) => Math.round(v + (maxColorArr[i] - v) * stepNormalized));
  const resultString = `rgb(${result[0]},${result[1]},${result[2]})`;
  return resultString;
}
