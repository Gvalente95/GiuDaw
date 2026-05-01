import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";

export function setTrackOrSelectionProperty<T extends keyof Track>(track: Track, key: T, value: Track[T], ctx: GlobalContextMerged) {
  const { tracks, setMasterTrack, masterTrack, setTracks, selectedTracksIndexes } = ctx;
  const idx = tracks.indexOf(track);

  if (track.type === "master") {
    masterTrack[key] = value;
    setMasterTrack(masterTrack);
    setTracks((prev) => prev.map((t) => t));
    return;
  }
  if (selectedTracksIndexes.includes(idx)) {
    setTracksProperty(key, value, false, ctx);
    return;
  }
  setTracks((prev) => prev.map((t) => (t.id === track.id ? { ...t, [key]: value } : t)));
}

export function setTrackProperty<T extends keyof Track>(track: Track, key: T, value: Track[T], ctx: GlobalContextMerged) {
  const { setTracks } = ctx;
  setTracks((prev) => prev.map((t) => (t.id === track.id ? { ...t, [key]: value } : t)));
}

export function setTracksProperty<T extends keyof Track>(key: T, value: Track[T] | undefined, keepOffset: boolean = false, ctx: GlobalContextMerged) {
  const { selectedTracksIndexes, setTracks, tracks } = ctx;
  const selectedTracks = tracks.filter((t, _) => selectedTracksIndexes.includes(_));
  const baseValue = selectedTracks.length ? selectedTracks[0][key] : value;
  setTracks((prev) =>
    prev.map((t) => {
      const selected = selectedTracks.find((st) => st.id === t.id);
      if (!selected) return t;
      let newValue: Track[T];
      if (value === undefined) {
        const current = selected[key];
        if (typeof current === "boolean") {
          newValue = !current as Track[T];
        } else if (typeof current === "number" && (current === 0 || current === 1)) {
          newValue = (current === 0 ? 1 : 0) as unknown as Track[T];
        } else {
          newValue = current;
        }
      } else {
        newValue = value;
        if (keepOffset && typeof value === "number" && typeof baseValue === "number") {
          const offset = (selected[key] as number) - (baseValue as number);
          newValue = ((value as number) + offset) as Track[T];
        }
      }
      return { ...t, [key]: newValue };
    }),
  );
}

export function setTrackLabel(track: Track, newLabel = track.label, setTracks: React.Dispatch<React.SetStateAction<Track[]>>) {
  setTracks((prev: Track[]) =>
    prev.map((t) => {
      if (t.id === track.id) t.label = newLabel;
      return t;
    }),
  );
}
