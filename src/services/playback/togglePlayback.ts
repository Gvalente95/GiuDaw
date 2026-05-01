import { GlobalContextMerged } from "contexts/_index";
import { scrollToBothPlayPositions } from "utils";

export function toggleRecording(context: GlobalContextMerged) {
  const { isPunchRec, loopData, loopState, isPaused, readFromCycleActive, pendingPlayheadMs, setRecStart, playheadMs, isRecording, setIsRecording, bpm, playAheadBars } = context;
  const newState = !isRecording;
  const isStoppingRec = isRecording;
  const isInlineRec = !isPaused && newState;

  if (!isStoppingRec) setRecStart(playheadMs);
  if (isPaused === newState) {
    var playOffset = 0;
    if (!isInlineRec && playAheadBars && !isStoppingRec) {
      const start = loopData && loopState ? loopData.start : readFromCycleActive ? pendingPlayheadMs : playheadMs;
      setRecStart(start);
      const msPerBeat = 60000 / bpm;
      playOffset = -(msPerBeat * playAheadBars);
    }
    if (!(isStoppingRec && isPunchRec.current)) togglePlayback(context, playOffset);
  }
  if (newState) isPunchRec.current = isInlineRec;
  setIsRecording(newState);
}
export function togglePlayback(context: GlobalContextMerged, playOffset: number = 0) {
  const { readFromCycleActive, isRecording, setIsRecording, setPrPlayheadMs, setPlayheadMs, isPaused, setIsPaused, loopData, loopState, playheadMs, pendingPlayheadMs, setPendingPlayheadMs } = context;
  var newPlayPosition: number = playheadMs;
  const isPausing = !isPaused;

  if (!isPausing) {
    if (loopData && loopState) {
      newPlayPosition = loopData.start;
      if (readFromCycleActive) setPendingPlayheadMs(loopData.start);
    } else if (readFromCycleActive) newPlayPosition = pendingPlayheadMs;
  }

  if (readFromCycleActive) {
    newPlayPosition += playOffset;
    setPlayheadMs(newPlayPosition);
    setPrPlayheadMs(newPlayPosition);
  }
  scrollToBothPlayPositions(context, true);

  if (isRecording && isPausing) setIsRecording(false);
  setIsPaused(isPausing);
}
