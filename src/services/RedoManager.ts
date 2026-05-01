import { GlobalContext, GlobalContextMerged, PartialGlobalContextMerged } from "../contexts/Global_Context";
import { getContextsSaveData } from "./project/save";
import { reloadAllContexts } from "./project/load";
import { diff } from "deep-diff";

const debugInConsole = true;

type NormalizedRedoStateResult = {
  state: PartialGlobalContextMerged;
  hasTransientRegionCopies: boolean;
};

function formatDiffs(differences: any[] | undefined) {
  if (!differences?.length) return false;

  return differences.map((diff) => {
    const path = Array.isArray(diff.path) ? diff.path.join(".") : "(root)";

    if (diff.kind === "E") {
      return `[EDIT] ${path}: ${JSON.stringify(diff.lhs)} -> ${JSON.stringify(diff.rhs)}`;
    }

    if (diff.kind === "N") {
      return `[ADD] ${path}: ${JSON.stringify(diff.rhs)}`;
    }

    if (diff.kind === "D") {
      return `[DELETE] ${path}: ${JSON.stringify(diff.lhs)}`;
    }

    if (diff.kind === "A") {
      const itemKind = diff.item?.kind ?? "?";
      return `[ARRAY:${itemKind}] ${path}[${diff.index}]`;
    }

    return `[${diff.kind}] ${path}`;
  });
}
function hasRelevantDiffs(diffs: any[] | undefined, ignoredKeys: string[]): boolean {
  if (!diffs?.length) return false;

  return diffs.some((diff) => {
    if (!diff.path?.length) return false;
    const lastKey = diff.path[diff.path.length - 1];
    return !ignoredKeys.includes(lastKey);
  });
}

export function onSaveAction(allContextMerged: GlobalContextMerged, newState: PartialGlobalContextMerged) {
  const { setHasSaved, setRedoIndex, redoStack, setRedoStack, MaxRedoStackSize, redoIndex } = allContextMerged;
  const { state: normalizedState } = normalizeRedoState(newState);
  const serializedNewState = serializeState(normalizedState);

  let newStack = redoStack.slice(0, redoIndex + 1);
  const previousState = newStack.length ? newStack[newStack.length - 1] : null;
  const differences = diff(previousState, serializedNewState);
  const hasNoDiff = previousState ? !differences?.length : false;
  if (hasNoDiff) return;

  if (newStack.length >= MaxRedoStackSize) {
    newStack = newStack.slice(1);
  }
  newStack.push(serializedNewState as any);
  setRedoStack(newStack);
  setRedoIndex(newStack.length - 1);
  const shouldTriggerHasSaved = hasRelevantDiffs(differences, ["selectedTracksIndexes.0", "selectedRegionIds", "selectedMidiEventsIds", "playheadMs", "prPlayheadPosition"]);
  if (debugInConsole) console.log(formatDiffs(differences), shouldTriggerHasSaved ? "TRIGGERED" : "UNTRIGGERED");
  if (shouldTriggerHasSaved) setHasSaved(false);
}

export function goToPreviousAction(allContextMerged: GlobalContextMerged, allContext: GlobalContext) {
  const { setRedoIndex, redoIndex, redoStack } = allContextMerged;
  if (redoIndex <= 0) return;
  const newIndex = redoIndex - 1;
  reloadAllContexts(redoStack[newIndex], allContext);
  setRedoIndex(newIndex);
}

export function goToNextAction(allContextMerged: GlobalContextMerged, allContext: GlobalContext) {
  const { setRedoIndex, redoStack, redoIndex } = allContextMerged;
  if (redoIndex >= redoStack.length - 1) return;
  const newIndex = redoIndex + 1;
  reloadAllContexts(redoStack[newIndex], allContext);
  setRedoIndex(newIndex);
}

function deepCloneState<T>(value: T, seen: WeakMap<object, any> = new WeakMap()): T {
  if (value === null || typeof value !== "object") return value;

  if (typeof AudioBuffer !== "undefined" && value instanceof AudioBuffer) {
    return value;
  }

  const objectValue = value as unknown as object;
  if (seen.has(objectValue)) return seen.get(objectValue);

  if (Array.isArray(value)) {
    const arr: any[] = [];
    seen.set(objectValue, arr);
    for (const item of value) arr.push(deepCloneState(item, seen));
    return arr as T;
  }

  if (value instanceof Date) {
    return new Date(value.getTime()) as T;
  }

  const clone: any = {};
  seen.set(objectValue, clone);

  for (const [key, childValue] of Object.entries(value as any)) {
    if (typeof childValue === "function" || typeof childValue === "symbol") continue;
    clone[key] = deepCloneState(childValue, seen);
  }

  return clone as T;
}

function serializeState(state: any) {
  return deepCloneState(state);
}

function normalizeRedoState(state: PartialGlobalContextMerged): NormalizedRedoStateResult {
  const normalized = deepCloneState(state) as PartialGlobalContextMerged;
  let hasTransientRegionCopies = false;

  const regionIds = new Set<number>();
  if (Array.isArray(normalized.regions)) {
    normalized.regions = normalized.regions
      .filter((region: any) => {
        const isTransientCopy = region?.originalId !== undefined;
        if (isTransientCopy) hasTransientRegionCopies = true;
        return !isTransientCopy;
      })
      .map((region: any) => {
        const nextRegion = { ...region };
        delete nextRegion.copyId;
        delete nextRegion.originalId;
        delete nextRegion.isRecording;
        delete nextRegion.displayImg;
        if (typeof nextRegion.id === "number") regionIds.add(nextRegion.id);
        return nextRegion;
      });
  }

  if (Array.isArray(normalized.midiEvents)) {
    normalized.midiEvents = normalized.midiEvents
      .filter((event: any) => typeof event?.RegionDataId === "number" && regionIds.has(event.RegionDataId))
      .map((event: any) => {
        const nextEvent = { ...event };
        delete nextEvent.copyId;
        delete nextEvent.originalId;
        return nextEvent;
      });
  }

  //   if (Array.isArray(normalized.selectedRegionIds)) {
  //     normalized.selectedRegionIds = normalized.selectedRegionIds.filter((id: number) => regionIds.has(id));
  //   }

  //   if (Array.isArray(normalized.selectedMidiEventsIds) && Array.isArray(normalized.midiEvents)) {
  //     const midiEventIds = new Set<number>(normalized.midiEvents.map((event: any) => event.id).filter((id): id is number => typeof id === "number"));
  //     normalized.selectedMidiEventsIds = normalized.selectedMidiEventsIds.filter((id: number) => midiEventIds.has(id));
  //   }

  return { state: normalized, hasTransientRegionCopies };
}

function getDiffLastKey(d: any): string | null {
  if (d?.kind === "A") {
    const itemPath = d?.item?.path;
    if (Array.isArray(itemPath) && itemPath.length) return itemPath[itemPath.length - 1];
  }
  if (Array.isArray(d?.path) && d.path.length) return d.path[d.path.length - 1];
  return null;
}

export function onUserStartInteraction(allContextMerged: GlobalContextMerged) {
  const { tmpGlobalState, setTmpGlobalState } = allContextMerged;
  if (tmpGlobalState !== null) return;
  const saveData = getContextsSaveData(allContextMerged);
  const { state: normalizedState } = normalizeRedoState(saveData);
  const serializedState = serializeState(normalizedState);
  if (debugInConsole) console.log("User Started Interacting");
  setTmpGlobalState(serializedState);
}

export function onUserEndInteraction(allContextMerged: GlobalContextMerged) {
  const { tmpGlobalState, setTmpGlobalState } = allContextMerged;

  if (debugInConsole) console.log("User Stopped Interacting");

  if (tmpGlobalState === null) return;
  setTmpGlobalState(null);

  const initialState = tmpGlobalState;
  const importantRegionKeys = ["startMs", "endMs", "truncStart", "truncEnd", "trackIndex"];
  const importantMidiEventKeys = ["velocity", "startMs", "endMs", "note", "RegionDataId"];
  function isRegionPath(path: any[]) {
    return path && path[0] === "regions";
  }
  function isMidiEventPath(path: any[]) {
    return path && path[0] === "midiEvents";
  }

  const captureStableEndState = (retriesLeft: number) => {
    const saveData = getContextsSaveData(allContextMerged);
    const { state: normalizedState, hasTransientRegionCopies } = normalizeRedoState(saveData);
    if (hasTransientRegionCopies && retriesLeft > 0) {
      requestAnimationFrame(() => captureStableEndState(retriesLeft - 1));
      return;
    }

    const serializedState = serializeState(normalizedState);
    const differences = diff(initialState, serializedState);
    const filteredDiffs = differences
      ? differences.filter((d) => {
          if (!d.path) return true;
          const lastKey = getDiffLastKey(d);
          if (isRegionPath(d.path)) return lastKey ? importantRegionKeys.includes(lastKey) : true;
          if (isMidiEventPath(d.path)) return lastKey ? importantMidiEventKeys.includes(lastKey) : true;
          return true;
        })
      : [];

    if (filteredDiffs !== undefined && filteredDiffs.length) {
      onSaveAction(allContextMerged, serializedState);
    } else {
      if (debugInConsole) console.log("Action was filtered out");
    }
  };

  requestAnimationFrame(() => captureStableEndState(12));
}
