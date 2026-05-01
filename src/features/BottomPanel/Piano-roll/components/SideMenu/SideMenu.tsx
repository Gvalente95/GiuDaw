import { useGlobalContextMerged } from "contexts/_index";
import { useDataContext } from "contexts/_index";
import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import { useSettingsContext } from "contexts/_index";

import { QuantizeSelectedMidiEvents } from "models/MidiEvent/utils/quantize";

import { Slider, ToggleButton, SimpleButton } from "shared/ui";
import SnapDropdown from "shared/ui/Buttons/SnapDropdown/SnapDropdown";

import lock from "assets/img/icons/toggle/lock.svg";

import NoteDisplayer from "./NoteDisplayer/NoteDisplayer";

import { clamp } from "utils";

import "./style.css";

function PrSideMenu() {
  const allContextMerged = useGlobalContextMerged();
  const { selectedMidiEventsIds, midiEvents, setMidiEvents, regions, selectedRegionIds } = useDataContext();
  const { regionLockId, setRegionLockId } = usePianoRollContext();
  const { setLastClickedPanel } = useSettingsContext();
  var selMidiEvent = midiEvents.find((r) => selectedMidiEventsIds.includes(r.id));

  function handleLockClick() {
    setLastClickedPanel("BottomPanel");
    setRegionLockId((prev: number | null) => {
      if (prev !== null) return null;
      const region = regions.find((r) => r.id === selectedRegionIds[0]);
      return region ? region.id : -1;
    });
  }

  return (
    <div className="pr-side-menu">
      <div className="pr-side-menu--row-container">
        <div className="pr-side-menu--row pr-side-menu--row--0">
          <SnapDropdown isTrackPanel={false} />
          <ToggleButton icon={lock} onClick={() => handleLockClick()} state={regionLockId != null} style={{ width: "100%", height: "100%" }} />
        </div>
        <div className="pr-side-menu--row pr-side-menu--row--1"></div>
        {selMidiEvent && (
          <>
            <div className="pr-side-menu--row pr-side-menu--row--2">
              <Slider
                minValue={0}
                maxValue={1}
                value={selMidiEvent.velocity}
                sensitivity={1}
                decimals={2}
                onChange={(v) => {
                  const delta = v - selMidiEvent!.velocity;
                  setMidiEvents((prev) =>
                    prev.map((mev) => {
                      if (mev === selMidiEvent) mev.velocity = v;
                      else if (selectedMidiEventsIds.includes(mev.id)) return { ...mev, velocity: clamp(mev.velocity + delta, 0, 1) };
                      return mev;
                    }),
                  );
                }}
                label={"Velocity"}
              />
            </div>
            <div className="pr-side-menu--row pr-side-menu--row--3">
              <SimpleButton style={{ width: 10, height: 10 }} label="Q" onClick={() => QuantizeSelectedMidiEvents(allContextMerged)} />
            </div>
            <div className="pr-side-menu--row pr-side-menu--row--4">
              <NoteDisplayer />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PrSideMenu;
