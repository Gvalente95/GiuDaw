import { useDataContext } from "contexts/_index";
import "./style.css";

const threeCords = {
  maj: [4, 3],
  min: [3, 4],
  aug: [4, 4],
  dim: [3, 3],
  sus2: [2, 5],
  sus4: [5, 2],
};

const fourCords = {
  "7": [4, 3, 3],
  maj7: [4, 3, 4],
  min7: [3, 4, 3],
  min6: [3, 4, 2],
  maj6: [4, 3, 2],
  dim7: [3, 3, 3],
  m7b5: [3, 3, 4],
};

const NOTE_ORDER = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function noteToPitch(note: string): number {
  const match = note.match(/^(C#?|D#?|E|F#?|G#?|A#?|B)(\d+)?$/);
  let noteName: string;
  let octave: number;
  if (match) {
    noteName = match[1];
    octave = match[2] ? parseInt(match[2], 10) : 0;
  } else {
    noteName = note.replace(/\d+$/, "");
    octave = 0;
  }
  const idx = NOTE_ORDER.indexOf(noteName);
  return octave * 12 + (idx === -1 ? 0 : idx);
}

function getIntervals(notes: string[]): number[] {
  const pitches = notes.map(noteToPitch);
  const intervals = [];
  for (let i = 1; i < pitches.length; i++) {
    intervals.push(pitches[i] - pitches[i - 1]);
  }
  return intervals;
}

function getChordName(notes: string[]) {
  if (notes.length < 3) return null;
  const sortedNotes = [...notes].sort((a, b) => noteToPitch(a) - noteToPitch(b));
  const intervals = getIntervals(sortedNotes);
  if (intervals.length === 3) {
    for (const [name, pattern] of Object.entries(fourCords)) {
      if (pattern.every((v, i) => v === intervals[i])) {
        const root = sortedNotes[0].replace(/\d+$/, "");
        return root + name;
      }
    }
  }
  if (intervals.length === 2) {
    for (const [name, pattern] of Object.entries(threeCords)) {
      if (pattern.every((v, i) => v === intervals[i])) {
        const root = sortedNotes[0].replace(/\d+$/, "");
        return root + name;
      }
    }
  }
  return null;
}

function NoteDisplayer() {
  const { midiEvents, selectedMidiEventsIds } = useDataContext();
  const selected = midiEvents.filter((ev) => selectedMidiEventsIds.includes(ev.id));

  const notes = selected.map((ev) => ev.note).sort((a, b) => noteToPitch(a) - noteToPitch(b));
  const chord = getChordName(notes);

  return (
    <div className="pr-note-displayer">
      <div className="pr-note-displayer__label" style={{ fontWeight: 600, letterSpacing: 1 }}>
        Notes: {notes.length ? notes.join(", ") : <span style={{ color: "#aaa" }}>None</span>}
      </div>
      {chord && <div style={{ marginTop: 2, color: "#ffd700", fontWeight: 700 }}>{chord}</div>}
    </div>
  );
}

export default NoteDisplayer;
