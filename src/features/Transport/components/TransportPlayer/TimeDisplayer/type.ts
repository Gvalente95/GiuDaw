export const signatureOptions: [number, number][] = [
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
  [5, 4],
  [6, 4],
  [7, 4],
  [13, 4],
  [12, 8],
  [8, 4],
  [9, 8],
  [7, 6],
];

export const scaleOptionsBase = ["C Maj", "C# Maj", "D Maj", "D# Maj", "E Maj", "F Maj", "F# Maj", "G Maj", "G# Maj", "A Maj", "A# Maj", "B Maj", "C min", "C# min", "D min", "D# min", "E min", "F min", "F# min", "G min", "G# min", "A min", "A# min", "B min"];
export type TimeDisplayerMode = "classic" | "compact";

export type MusicalPosition = {
  bar: number;
  beat: number;
  subBeat: number;
  subSubBeat: number;
};
