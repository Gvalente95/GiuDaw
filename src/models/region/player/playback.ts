import { GlobalContextMerged } from "contexts/Global_Context";
import type { AudioRegion, MidiRegion, Region } from "models/region/type";
import type { MidiEvent } from "models/MidiEvent/type";
import type { Track } from "models/track/type";

import { getRegionEndMs, getRegionMidiEvents, getRegionStartMs } from "models/region/utils";
import {
    getMidiEventAbsoluteEndMs,
    getMidiEventAbsoluteStartMs,
} from "models/MidiEvent/utils/time";
import { getOrCreateTrackInstrumentRuntime } from "models/instrument/get";
import { ActiveMidiNotePlayer } from "models/instrument/type";
import { updateRegionPlayer } from "models/region/player/update";
import { stopRegionPlayback } from "models/region/player/stop";
import { createRegionPlayer } from "models/region/player/create";
import { canTrackPlay } from "models/track/player/update";
import { TrackPlayer } from "models/track/player/type";

function playheadInSection(startMs: number, endMs: number, ctx: GlobalContextMerged) {
    return ctx.playheadMs >= startMs && ctx.playheadMs <= endMs;
}

function canRegionPlay(r: Region, ctx: GlobalContextMerged) {
    if (r.type === "audio" && !r.audioBuffer) return false;
    if (r.originalId !== undefined) return false;

    const start = getRegionStartMs(r);
    const end = getRegionEndMs(r);
    const shouldBePlaying = playheadInSection(start, end, ctx);
    return shouldBePlaying;
}

function updateAudioRegionPlayback(
    r: AudioRegion,
    t: TrackPlayer | undefined,
    shouldPlay: boolean,
    ctx: GlobalContextMerged,
) {
    const { playheadMs } = ctx;
    if (r.isRecording) {
        r.endMs = playheadMs;
        return;
    }
    const regionPlayer = ctx.regionPlayersRef.current.get(r.id);
    const isPlaying = regionPlayer && !regionPlayer.disposed;
    if (!isPlaying && shouldPlay && t) createRegionPlayer(t, r, r.audioBuffer, ctx);
    else if (shouldPlay && isPlaying) updateRegionPlayer(r, ctx);
    else if (!shouldPlay && isPlaying) stopRegionPlayback(r, ctx);
}

function canMidiEventPlay(mev: MidiEvent, r: MidiRegion, ctx: GlobalContextMerged) {
    const absoluteStart = getMidiEventAbsoluteStartMs(mev, r);
    const absoluteEnd = getMidiEventAbsoluteEndMs(mev, r);
    const shouldBePlaying = playheadInSection(absoluteStart, absoluteEnd, ctx);
    return shouldBePlaying;
}

export function sumNote(note: string, toAdd: number) {
    const allNotes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const match = note.match(/^([A-G]#?)(-?\d+)?$/);

    if (!match) return note;

    const [, noteName, octavePart] = match;
    const noteIndex = allNotes.indexOf(noteName);

    if (noteIndex < 0) return note;

    if (octavePart === undefined) {
        const nextIndex =
            (((noteIndex + toAdd) % allNotes.length) + allNotes.length) % allNotes.length;
        return allNotes[nextIndex];
    }

    const octave = Number(octavePart);
    const absoluteSemitone = octave * allNotes.length + noteIndex + toAdd;
    const nextOctave = Math.floor(absoluteSemitone / allNotes.length);
    const nextIndex = ((absoluteSemitone % allNotes.length) + allNotes.length) % allNotes.length;

    return `${allNotes[nextIndex]}${nextOctave}`;
}

function updateMidiEventPlayback(
    midiEvent: MidiEvent,
    r: MidiRegion,
    track: Track,
    shouldRegionPlay: boolean,
    ctx: GlobalContextMerged,
) {
    const { playingNotesRef } = ctx;

    const shouldBePlaying = shouldRegionPlay && canMidiEventPlay(midiEvent, r, ctx);
    const isPlaying = playingNotesRef.current.has(midiEvent.id);

    const summedNote = sumNote(midiEvent.note, r.depitchSemitones);
    if (shouldBePlaying && !isPlaying) {
        const runtime = getOrCreateTrackInstrumentRuntime(track, ctx);
        if (!runtime) return;
        runtime.triggerAttack(summedNote, midiEvent.velocity);
        const notePlayer: ActiveMidiNotePlayer = {
            note: summedNote,
            release: () => runtime.triggerRelease(summedNote),
        };
        playingNotesRef.current.set(midiEvent.id, notePlayer);
    } else if (!shouldBePlaying && isPlaying) {
        const notePlayer = playingNotesRef.current.get(midiEvent.id);
        notePlayer?.release();
        playingNotesRef.current.delete(midiEvent.id);
    }
}

function updateMidiRegionPlayback(
    r: MidiRegion,
    track: Track,
    shouldPlay: boolean,
    ctx: GlobalContextMerged,
) {
    const { playheadMs } = ctx;
    if (r.isRecording) r.endMs = playheadMs;
    var regionMidiEvents = getRegionMidiEvents(r, ctx);
    for (const me of regionMidiEvents) updateMidiEventPlayback(me, r, track, shouldPlay, ctx);
}

export function updateRegionPlayback(r: Region, ctx: GlobalContextMerged) {
    const { tracks, trackPlayersRef } = ctx;

    const t = tracks[r.trackIndex];
    const trackPlayer = trackPlayersRef.current.get(t.id);

    const shouldRegionPlay = trackPlayer !== null && canTrackPlay(t, ctx) && canRegionPlay(r, ctx);
    if (r.type === "midi") updateMidiRegionPlayback(r, t, shouldRegionPlay, ctx);
    else updateAudioRegionPlayback(r, trackPlayer, shouldRegionPlay, ctx);
}
