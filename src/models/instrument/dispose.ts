import { MidiTrackInstrumentRuntime } from "./type";

export function disposeTrackInstrumentRuntimes(runtimes: Map<number, MidiTrackInstrumentRuntime>) {
  runtimes.forEach((runtime) => runtime.dispose());
  runtimes.clear();
}
