import { GlobalContextMerged } from "contexts/Global_Context";
import { scrollToPlayPositionIfOutOfSight } from "./scroll";

function getMsPerBeat(bpm: number) {
  return 60000 / bpm;
}

function getBeatPosition(beat: number, bpm: number) {
  let msPerBeat = getMsPerBeat(bpm);
  return msPerBeat * beat;
}

export function placePlayheadAtMs(context: GlobalContextMerged, pos: number, scrollIfOut: boolean = true, setCycleRead: boolean = true) {
  if (context.isRecording) return;
  const { readFromCycleActive, setPendingPlayheadMs, setPlayheadMs } = context;
  setPlayheadMs(pos);
  if (scrollIfOut) scrollToPlayPositionIfOutOfSight(context, pos, false);
  if (setCycleRead && readFromCycleActive) setPendingPlayheadMs(pos);
}

export function placePlayheadAtBeat(context: GlobalContextMerged, beat: number, scrollIfOut: boolean = true, setCycleRead: boolean = true) {
  if (context.isRecording) return;
  placePlayheadAtMs(context, getBeatPosition(beat, context.bpm), scrollIfOut, setCycleRead);
}

export function placePlayheadAtBar(context: GlobalContextMerged, bar: number, scrollIfOut: boolean = true, setCycleRead: boolean = true) {
  if (context.isRecording) return;
  placePlayheadAtMs(context, getBeatPosition(bar * context.signature[0], context.bpm), scrollIfOut, setCycleRead);
}

export function moveToBar(context: GlobalContextMerged, bar: number) {
  const { setMoveToBar } = context;
  if (context.isRecording) return;
  setMoveToBar(bar);
}
