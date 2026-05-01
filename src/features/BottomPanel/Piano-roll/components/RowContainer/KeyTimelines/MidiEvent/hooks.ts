import { useEffect, useRef, useState } from "react";
import { MidiEvent } from "models/MidiEvent/type";
import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { getNewNote, getNoteAtMouse } from "features/BottomPanel/Piano-roll/components/utils";
import { useDataContext } from "contexts/_index";
import { useGlobalContextMerged } from "contexts/_index";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { clamp, prMouseXToMs, calculateVelocityColor } from "utils";

import { calculateInterval } from "features/BottomPanel/Piano-roll/components/utils";
import { placeMidiEvent } from "models/MidiEvent/utils/place";
import { updateVisuDisplay, createMidiEventPlayers, stopMidiEventPlayers, setMidiPos, updateMidiEventPlayers, handleMidiEventMouseSelection, updateMidiEventPlayerVelocities } from "./functions";
import { cloneMidiEvent } from "models/MidiEvent/utils/clone";
import { selectSelectedMidiEventsNotes } from "models/MidiEvent/utils/index";

export function useMidiEventHooks(midiEvent: MidiEvent, resizeDirection: React.RefObject<number>) {
  const allContextMerged = useGlobalContextMerged();
  const pianoRollContext = usePianoRollContext();
  const { setprTimelineLocatorMs, prMidiEventPlayers, setSelectedNotes, prTimelineRef, prPixelsPerMs, prSnapValue, regionLockId } = pianoRollContext;
  const { midiEvents, selectedMidiEventsIds, setMidiEvents, regions } = useDataContext();
  const region = regions.find((r) => r.id === midiEvent.RegionDataId);
  const regionStartForDisplayMs = regionLockId === region?.id ? -((region?.truncStart ?? 0) as number) : (region?.startMs ?? 0);

  const mouseStartDragX = useRef(0);
  const [left, setLeft] = useState(prPixelsPerMs * (regionStartForDisplayMs + midiEvent.startMs));
  const [right, setRight] = useState(prPixelsPerMs * (regionStartForDisplayMs + midiEvent.endMs));
  const selectedMidiEventsRef = useRef(selectedMidiEventsIds);
  const isDragging = useRef(false);
  const bgrColor = useRef<string>(calculateVelocityColor(midiEvent.velocity));
  const curNote = useRef(midiEvent.note);
  const curStart = useRef(midiEvent.startMs);
  const curEnd = useRef(midiEvent.endMs);
  const isVelDrag = useRef(false);
  const w = right - left;

  useEffect(() => {
    return () => {
      if (prMidiEventPlayers.current.has(midiEvent.id)) {
        const player = prMidiEventPlayers.current.get(midiEvent.id);
        if (player) {
          player.release();
          player.dispose();
        }
        prMidiEventPlayers.current.delete(midiEvent.id);
      }
    };
  }, [midiEvent.id, prMidiEventPlayers]);

  useEffect(() => {
    bgrColor.current = calculateVelocityColor(midiEvent.velocity);
  }, [midiEvent.velocity]);

  useEffect(() => {
    updateVisuDisplay(midiEvent, setLeft, setRight, prPixelsPerMs, regionStartForDisplayMs);
    curStart.current = midiEvent.startMs;
    curEnd.current = midiEvent.endMs;
  }, [midiEvent, prPixelsPerMs, regionStartForDisplayMs, midiEvent.startMs, midiEvent.endMs, midiEvent.id]);

  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: prTimelineRef,

    onMouseDown: (e) => {
      isVelDrag.current = e.metaKey === true;
      createMidiEventPlayers(e, midiEvent, allContextMerged);
      isDragging.current = true;
      const currentlySelected = selectedMidiEventsIds;
      const dragSelection = currentlySelected.includes(midiEvent.id) ? currentlySelected : e.shiftKey ? [...currentlySelected, midiEvent.id] : [midiEvent.id];
      selectedMidiEventsRef.current = Array.from(new Set(dragSelection));
      if (e.altKey) {
        var copy = cloneMidiEvent(midiEvent);
        setMidiEvents((prev) => [...prev, copy]);
        var selectedMidiEventsRegions = midiEvents.filter((me) => me !== midiEvent && selectedMidiEventsRef.current.includes(me.id));
        const newCopies = selectedMidiEventsRegions.map((me) => cloneMidiEvent(me));
        if (newCopies.length > 0) setMidiEvents((prev) => [...prev, ...newCopies]);
      } else handleMidiEventMouseSelection(e, midiEvent, allContextMerged);
      var mouseX = prMouseXToMs(e, allContextMerged);
      const regionStartMs = regionStartForDisplayMs;
      const absoluteStart = regionStartMs + midiEvent.startMs;
      const absoluteEnd = regionStartMs + midiEvent.endMs;
      mouseStartDragX.current = mouseX - absoluteStart;
      setprTimelineLocatorMs(resizeDirection.current === 1 ? absoluteEnd : absoluteStart);
      if (e.shiftKey) selectSelectedMidiEventsNotes(allContextMerged);
      else setSelectedNotes([midiEvent.note]);
    },
    onMouseMove: (e) => {
      var mouseX = prMouseXToMs(e, allContextMerged);
      const regionStartMs = regionStartForDisplayMs;
      var otherSelected = midiEvents.filter((r) => r !== midiEvent && selectedMidiEventsRef.current.includes(r.id));

      if (resizeDirection.current < 0) {
        const oldStartAbs = regionStartMs + midiEvent.startMs;
        const newStartAbs = mouseX;
        const delta = newStartAbs - oldStartAbs;
        setMidiPos(midiEvent, midiEvent.startMs + delta, midiEvent.endMs, midiEvent.note, allContextMerged);
        setprTimelineLocatorMs(newStartAbs);
        for (const me of otherSelected) setMidiPos(me, me.startMs + delta, me.endMs, midiEvent.note, allContextMerged);
      } else if (resizeDirection.current === 0) {
        if (isVelDrag.current) {
          var deltaVel = e.movementY * 0.01;
          updateMidiEventPlayerVelocities(deltaVel, e.shiftKey === true, midiEvent.id, prMidiEventPlayers);

          setMidiEvents((prev) =>
            prev.map((mev) => {
              if (selectedMidiEventsIds.includes(mev.id)) return { ...mev, velocity: clamp(mev.velocity - deltaVel, 0, 1) };
              return mev;
            }),
          );
          return;
        }
        let dragOffset = mouseStartDragX.current;
        let snappedStartAbs = mouseX - dragOffset;
        if (prSnapValue && !e.shiftKey && !resizeDirection.current) {
          snappedStartAbs = Math.round(snappedStartAbs / prSnapValue) * prSnapValue;
        }
        const notesIds: Record<number, string> = {};
        var newNote = getNoteAtMouse(e, allContextMerged);
        if (!newNote) newNote = midiEvent.note;
        const snappedStartRel = snappedStartAbs - regionStartMs;
        setMidiPos(midiEvent, snappedStartRel, snappedStartRel + w / prPixelsPerMs, newNote, allContextMerged);
        const prevNote = midiEvent.note;
        const mainOldStartAbs = regionStartMs + midiEvent.startMs;
        const delta = snappedStartAbs - mainOldStartAbs;
        setprTimelineLocatorMs(snappedStartAbs);
        const interval = calculateInterval(prevNote, newNote, pianoRollContext);
        for (const me of otherSelected) {
          const mewNewNote = newNote !== prevNote ? getNewNote(me.note, interval, pianoRollContext) : me.note;
          setMidiPos(me, me.startMs + delta, me.endMs + delta, mewNewNote, allContextMerged);
          notesIds[me.id] = mewNewNote;
        }
        notesIds[midiEvent.id] = newNote;
        if (newNote !== curNote.current) {
          if (e.shiftKey) setSelectedNotes(Object.values(notesIds));
          else setSelectedNotes([newNote]);
          updateMidiEventPlayers(notesIds, e.shiftKey === true, midiEvent.id, prMidiEventPlayers);
        }
        curNote.current = newNote;
      } else if (resizeDirection.current > 0) {
        const oldEndAbs = regionStartMs + midiEvent.endMs;
        const newEndAbs = mouseX;
        const delta = newEndAbs - oldEndAbs;
        setMidiPos(midiEvent, midiEvent.startMs, midiEvent.endMs + delta, midiEvent.note, allContextMerged);
        setprTimelineLocatorMs(newEndAbs);
        for (const me of otherSelected) setMidiPos(me, me.startMs, me.endMs + delta, me.note, allContextMerged);
      }
    },
    onMouseUp: () => {
      stopMidiEventPlayers(prMidiEventPlayers, allContextMerged);
      isDragging.current = false;
      resizeDirection.current = 0;
      setprTimelineLocatorMs(null);
      setSelectedNotes([]);
      if (!isVelDrag.current) placeMidiEvent(midiEvent, allContextMerged, curStart.current, curEnd.current, curNote.current);
    },
  });

  return { mouseDownDragHandler, left, right, bgrColor };
}
