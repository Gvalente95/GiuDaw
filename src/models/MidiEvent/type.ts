export type MidiEvent = {
  id: number;
  originalId?: number;
  copyId?: number;
  positionMode?: "relative";
  RegionDataId: number;
  startMs: number;
  endMs: number;
  velocity: number;
  note: string;
  isRecording?: boolean;
};
