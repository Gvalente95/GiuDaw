import { useEffect } from "react";

import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { useSettingsContext } from "contexts/_index";
import { useTrackLaneContext } from "features/Track-lane/context";
import { useDataContext } from "contexts/_index";
import { useGlobalContextMerged } from "contexts/_index";

import { SelBox } from "shared/ui";
import { setContextMenuOnTimeline } from "shared/ui/Containers/ContextMenu/ContextMenu";
import { buildPrTimelineCtxOpts } from "shared/contextMenuOptions/PlayRoll/prKeyTimelineCtx";
import { useDragAutoScroll } from "hooks/useDragAutoScroll";
import { setPlayPositionAtMouse } from "utils";

import PrRegion from "./Region/Region";
import PrMidiEvent from "./MidiEvent/MidiEvent";
import { getPianoRollRegions } from "models/region/utils";
import PrGrid from "features/BottomPanel/Piano-roll/components/TimelineBar/Grid/PianoRollGrid";
import PrTimelineLoopBar from "features/BottomPanel/Piano-roll/components/LoopBar/Loopbar";

import PrTimelineBar from "features/BottomPanel/Piano-roll/components/TimelineBar/TimelineBar";

import "./style.css";
import { isTrackSelected } from "models/track/utils/bool";

function PrKeyTimeline() {
  const allContextMerged = useGlobalContextMerged();
  const { lastClickedPanel } = useSettingsContext();
  const pianoRollContext = usePianoRollContext();
  const { allKeyNames, regionLockId, rowRatios, prRowHeight, octavesAmount, prTimelineRef, prRowContainer, selectedNotes, prPixelsPerMs } = pianoRollContext;
  const { setSelBoxStart, selBoxStart, timelineMaxScrollMs } = useTrackLaneContext();
  const { midiEvents, setSelectedRegionIds, regions } = useDataContext();
  const { mouseDownDragHandler } = useDragAutoScroll({
    panelRef: prTimelineRef,
    onMouseDown: (e) => {
      if (e.metaKey) setPlayPositionAtMouse(e, allContextMerged);
      else if (e.button === 0) {
        if (!e.shiftKey) setSelectedRegionIds([]);
        setSelBoxStart(e);
      }
    },
  });

  useEffect(() => {
    if (prRowContainer && prRowContainer.current) prRowContainer.current.scrollTop = 700;
  }, [prRowContainer]);

  const allKeyNamesReversed = [...allKeyNames].reverse();
  const blackIndexes = [1, 3, 5, 8, 10];
  const width = timelineMaxScrollMs * prPixelsPerMs;
  const octaveHeightRatio = rowRatios.reduce((sum, ratio) => sum + ratio, 0);
  const notesAreaHeight = (prRowHeight / 2) * octaveHeightRatio * octavesAmount;
  const scrollContentHeight = 40 + notesAreaHeight;
  const rows = [];
  var j = 0;
  for (let octave = octavesAmount - 1; octave >= 0; octave--) {
    for (let i = 0; i < allKeyNamesReversed.length; i++) {
      rows.push(getKeyDiv(octave, j++));
    }
  }

  const visibleRegions = regions.filter((r) => r.type === "midi" && (allContextMerged.selectedRegionIds.includes(r.id) || allContextMerged.selectedTracksIndexes.includes(r.trackIndex)));
  const visibleRegionIds = new Set(visibleRegions.map((r) => r.id));
  const visibleMidiEvents = midiEvents.filter((me) => visibleRegionIds.has(me.RegionDataId));

  function getKeyDiv(octave: number, j: number) {
    var name = allKeyNamesReversed[j % 12] + octave;
    // Fix: use j % 12 for blackIndexes, not j % 11
    var isBlackKey = blackIndexes.includes(j % 12);
    var isSelected = selectedNotes.includes(name);
    const rowHeight = (prRowHeight / 2) * rowRatios[j % 12];
    return (
      <div
        key={`${j}_KeyRow`}
        className={
          (isBlackKey ? "pr-key-timeline__row pr-key-timeline__row--black" : "pr-key-timeline__row--white") +
          (isSelected ? (isBlackKey ? " pr-key-timeline__row--black-selected" : " pr-key-timeline__row--selected") : "")
        }
        style={{ width: width, height: rowHeight }}
      >
        <div className="pr-key-timeline__row-note-label"> {name}</div>
      </div>
    );
  }

  return (
    <div
      className="pr-key-timeline"
      ref={prTimelineRef}
      onMouseDown={(e) => mouseDownDragHandler(e.nativeEvent)}
      onContextMenu={(e) => setContextMenuOnTimeline(e.nativeEvent, buildPrTimelineCtxOpts(e.nativeEvent, null, allContextMerged), allContextMerged)}
      style={{
        overflowX: regionLockId !== null ? "hidden" : "scroll",
        width: width,
        height: scrollContentHeight,
      }}
    >
      {
        <div>
          <PrTimelineLoopBar />
          <PrTimelineBar />
        </div>
      }

      <div className="pr-key-timeline__content" style={{ width, height: notesAreaHeight }}>
        <PrGrid />
        <div className="pr-key-timeline__background" style={{ width }}>
          <div className="pr-key-timeline__rows-layer">{rows}</div>
          <div className="pr-key-timeline__regions-layer">
            {visibleRegions.map((r, _) => (
              <PrRegion key={r.id + "prRegion" + _} region={r} />
            ))}
          </div>
          {visibleMidiEvents.map((me, _) => (
            <PrMidiEvent key={me.id + "midi" + _} midiEvent={me} />
          ))}
        </div>
      </div>
      {selBoxStart && lastClickedPanel === "BottomPanel" && <SelBox e={selBoxStart} onUp={() => setSelBoxStart(null)} />}
    </div>
  );
}

export default PrKeyTimeline;
