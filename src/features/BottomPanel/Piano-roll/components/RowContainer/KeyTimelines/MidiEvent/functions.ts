import * as Tone from "tone";
import { RefObject } from "react";
import { MidiEvent } from "models/MidiEvent/type";
import { GlobalContextMerged } from "contexts/_index";
import { cloneMidiEvent } from "models/MidiEvent/utils/clone";
import { disposeTrackInstrumentRuntimes } from "models/instrument/dispose";
import { getOrCreateTrackInstrumentRuntime } from "models/instrument/get";
import { MidiTrackInstrumentRuntime } from "models/instrument/type";
import { clamp } from "utils";

export type MidiEventPreviewPlayer = {
  note: string;
  velocity: number;
  runtime: MidiTrackInstrumentRuntime;
  triggerAttack: (nextNote: string) => void;
  triggerAttackRelease: (nextNote: string, duration: number) => void;
  release: () => void;
  dispose: () => void;
};

function getTrackRuntimeForMidiEvent(midiEvent: MidiEvent, allContextMerged: GlobalContextMerged): MidiTrackInstrumentRuntime | null {
  const { regions, tracks } = allContextMerged;
  const region = regions.find((r) => r.id === midiEvent.RegionDataId);
  if (!region || region.type !== "midi") return null;

  const track = tracks[region.trackIndex];
  if (!track || track.type !== "midi") return null;

  return getOrCreateTrackInstrumentRuntime(track, allContextMerged);
}

function createPreviewPlayer(midiEvent: MidiEvent, allContextMerged: GlobalContextMerged): MidiEventPreviewPlayer | undefined {
  const runtime = getTrackRuntimeForMidiEvent(midiEvent, allContextMerged);
  if (!runtime) return undefined;

  let activeNote = midiEvent.note;
  const player: MidiEventPreviewPlayer = {
    note: activeNote,
    velocity: midiEvent.velocity,
    runtime,
    triggerAttack: function (nextNote: string) {
      if (activeNote) runtime.triggerRelease(activeNote);
      activeNote = nextNote;
      runtime.triggerAttack(nextNote, player.velocity); // Use latest velocity
    },
    triggerAttackRelease: function (nextNote: string, duration: number) {
      runtime.triggerAttack(nextNote, player.velocity); // Use latest velocity
      window.setTimeout(() => runtime.triggerRelease(nextNote), Math.max(10, duration * 1000));
    },
    release: function () {
      if (activeNote) runtime.triggerRelease(activeNote);
    },
    dispose: () => {},
  };
  return player;
}

export function setMidiPos(midiEv: MidiEvent, newStart: number = midiEv.endMs, newEnd: number = midiEv.startMs, newNote: string = midiEv.note, allContextMerged: GlobalContextMerged) {
  const { setMidiEvents } = allContextMerged;
  const width = midiEv.endMs - midiEv.startMs;
  let op = "move";
  if (Math.abs(newStart - midiEv.startMs) > 0.1 && newEnd === midiEv.endMs) op = "resizeLeft";
  else if (Math.abs(newEnd - midiEv.endMs) > 0.1 && newStart === midiEv.startMs) op = "resizeRight";
  if (op === "move") newEnd = newStart + width;
  else if (op === "resizeLeft") newEnd = midiEv.endMs;
  else if (op === "resizeRight") newStart = midiEv.startMs;
  setMidiEvents((prev) =>
    prev.map((ev) =>
      ev.id === midiEv.id
        ? (() => {
            const copy = cloneMidiEvent(ev);
            copy.note = newNote;
            copy.id = midiEv.id;
            copy.startMs = newStart;
            copy.endMs = newEnd;
            return copy;
          })()
        : ev,
    ),
  );
}

export function updateMidiEventPlayers(newNotesById: Record<number, string>, playAll: boolean, mainId: number, prMidiEventPlayers: RefObject<Map<number, MidiEventPreviewPlayer>>) {
  prMidiEventPlayers.current.forEach((player, id) => {
    if (playAll || id === mainId) {
      const newNote = newNotesById[id];
      if (newNote) {
        player.note = newNote;
        player.triggerAttack(newNote);
      }
    }
  });
}

export function updateMidiEventPlayerVelocities(deltaVel: number, playAll: boolean, mainId: number, prMidiEventPlayers: RefObject<Map<number, MidiEventPreviewPlayer>>) {
  prMidiEventPlayers.current.forEach((player, id) => {
    if (playAll || id === mainId) {
      const newVelocity = clamp(player.velocity - deltaVel, 0, 1);
      if (!(newVelocity === 1 && player.velocity === 1)) {
        console.warn(newVelocity);
        player.velocity = newVelocity;
        setTimeout(() => {
          if (player.velocity === newVelocity) {
            player.release();
            player.triggerAttack(player.note);
          }
        }, 100);
      }
    }
  });
}

export function stopMidiEventPlayers(prMidiEventPlayers: RefObject<Map<number, MidiEventPreviewPlayer>>, allContextMerged?: GlobalContextMerged) {
  prMidiEventPlayers.current.forEach((player, id) => {
    player.release();
    player.dispose();
  });
  prMidiEventPlayers.current.clear();
  if (allContextMerged) disposeTrackInstrumentRuntimes(allContextMerged.trackMidiInstrumentRef.current);
}

export function createMidiEventPlayers(e: MouseEvent, midiEvent: MidiEvent, allContextMerged: GlobalContextMerged) {
  const { selectedMidiEventsIds, prMidiEventPlayers, midiEvents } = allContextMerged;
  if (e.shiftKey) {
    selectedMidiEventsIds.forEach((id) => {
      if (!prMidiEventPlayers.current.has(id)) {
        const midiEv = midiEvents.find((ev) => ev.id === id);
        if (midiEv) {
          const player = createPreviewPlayer(midiEv, allContextMerged);
          if (!player) return;
          player.triggerAttack(midiEv.note);
          prMidiEventPlayers.current.set(id, player);
        }
      }
    });
  } else {
    if (!prMidiEventPlayers.current.has(midiEvent.id)) {
      const player = createPreviewPlayer(midiEvent, allContextMerged);
      if (!player) return;
      player.triggerAttack(midiEvent.note);
      prMidiEventPlayers.current.set(midiEvent.id, player);
    }
  }
}

export function previewMidiEventNote(midiEvent: MidiEvent, prMidiEventPlayers: RefObject<Map<number, MidiEventPreviewPlayer>>, allContextMerged: GlobalContextMerged, duration: number = 0.08) {
  void Tone.start().catch(() => {});
  let player = prMidiEventPlayers.current.get(midiEvent.id);
  if (!player) {
    player = createPreviewPlayer(midiEvent, allContextMerged);
    if (!player) return;
    prMidiEventPlayers.current.set(midiEvent.id, player);
  }
  player.note = midiEvent.note;
  player.triggerAttackRelease(midiEvent.note, duration);
}

export function updateVisuDisplay(midiEvent: MidiEvent, setLeft: React.Dispatch<number>, setRight: React.Dispatch<number>, prPixelsPerMs: number, regionStartMs: number = 0) {
  setLeft(prPixelsPerMs * (regionStartMs + midiEvent.startMs));
  setRight(prPixelsPerMs * (regionStartMs + midiEvent.endMs));
}

export function handleMidiEventMouseSelection(e: MouseEvent, midiEvent: MidiEvent, allContextMerged: GlobalContextMerged) {
  const { selectedMidiEventsIds, setSelectedMidiEventsIds } = allContextMerged;
  if (!selectedMidiEventsIds.includes(midiEvent.id)) {
    if (e.shiftKey) setSelectedMidiEventsIds((prev) => [...prev, midiEvent.id]);
    else setSelectedMidiEventsIds([midiEvent.id]);
  }
}
