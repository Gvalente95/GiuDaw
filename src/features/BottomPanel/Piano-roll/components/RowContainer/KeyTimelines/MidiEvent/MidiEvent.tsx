import { useRef } from "react";

import { useGlobalContextMerged } from "contexts/_index";
import { useDataContext } from "contexts/_index";

import { MidiEvent } from "models/MidiEvent/type";
import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { getYAtNote } from "features/BottomPanel/Piano-roll/components/utils";
import { setContextMenuOnTimeline } from "shared/ui";
import { useMidiEventHooks } from "./hooks";
import { handleMidiEventMouseSelection } from "./functions";

import "./style.css";
import { getMevCtxOpts } from "shared/contextMenuOptions/midiEventCtx";

function PrMidiEvent({ midiEvent }: { midiEvent: MidiEvent }) {
  const allContextMerged = useGlobalContextMerged();
  const pianoRollContext = usePianoRollContext();
  const { midiDivsRefs, prRowHeight } = pianoRollContext;
  const { selectedMidiEventsIds, regions } = useDataContext();
  const isSelected = selectedMidiEventsIds.includes(midiEvent.id);
  const resizeDirection = useRef(0);

  const region = regions.find((r) => r.id === midiEvent.RegionDataId);
  const isDragging = useRef(false);

  const { mouseDownDragHandler, right, left, bgrColor } = useMidiEventHooks(midiEvent, resizeDirection);
  const w = right - left;
  const h = prRowHeight / 2;
  const y = getYAtNote(midiEvent.note, pianoRollContext);
  const selectedLabel = isSelected ? midiEvent.note : null;
  return (
    <div
      ref={(el) => {
        midiDivsRefs.current[midiEvent.id] = el;
      }}
      className={"pr-midi-event" + (isSelected ? " pr-midi-event--selected" : "")}
      key={`${midiEvent.id}-${region?.startMs ?? 0}`}
      style={{ top: y, left: left, height: h, width: w }}
      onContextMenuCapture={(e) => {
        handleMidiEventMouseSelection(e.nativeEvent, midiEvent, allContextMerged);
        setContextMenuOnTimeline(e.nativeEvent, [getMevCtxOpts(e.nativeEvent, midiEvent, region, allContextMerged)], allContextMerged);
      }}
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        mouseDownDragHandler(e.nativeEvent);
      }}
    >
      {(!isDragging.current || resizeDirection.current === -1) && (
        <div
          onMouseDown={() => (resizeDirection.current = -1)}
          className="pr-midi-event__resizer pr-midi-event__resizer--left"
          style={{ minHeight: "4px", minWidth: "1px", backgroundColor: bgrColor.current }}
        ></div>
      )}
      <div className={`pr-midi-event__body${isSelected ? " pr-midi-event__body--selected" : ""}`} style={{ backgroundColor: bgrColor.current }}>
        {0 ? midiEvent.id : ""}
      </div>
      {(!isDragging.current || resizeDirection.current === 1) && (
        <div
          onMouseDown={() => (resizeDirection.current = 1)}
          className="pr-midi-event__resizer pr-midi-event__resizer--right"
          style={{ minHeight: "4px", minWidth: "1px", backgroundColor: bgrColor.current }}
        ></div>
      )}
      {selectedLabel && <div className="pr-midi-event__selected-label">{selectedLabel}</div>}
    </div>
  );
}

export default PrMidiEvent;
