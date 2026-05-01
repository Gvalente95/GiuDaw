import { useSettingsContext } from "contexts/Settings_Context";
import { usePianoRollContext } from "contexts/PianoRoll_Context";
import { DropDownMenuButton, InfoBox, ToggleButton } from "shared/ui";
import { updateSnapValue } from "utils/time";

import magnetIcon from "assets/img/icons/magnet.svg";

import { useGlobalContextMerged } from "contexts/_index";
import { getSnapCtxOptions, getSnapCtxOptionsLabel } from "shared/contextMenuOptions/Parameters/snapCtx";

import "./style.css";

function toCssSize(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value;
}

interface SnapDropdownProps {
  isTrackPanel?: boolean;
  width?: number | string;
  height?: number | string;
  withToggle?: boolean;
}

export function SnapDropdown({ isTrackPanel = true, width = "100%", height = "100%", withToggle = true }: SnapDropdownProps) {
  const allContextMerged = useGlobalContextMerged();
  const { snapBeatFactor, setSnapValue, snapValue, bpm } = useSettingsContext();
  const { prSnapBeatFactor, setPrSnapValue, prSnapValue } = usePianoRollContext();

  var ctxSnapBeatFactor = isTrackPanel ? snapBeatFactor : prSnapBeatFactor;
  var ctxSetSnapValue = isTrackPanel ? setSnapValue : setPrSnapValue;
  var ctxSnapValue = isTrackPanel ? snapValue : prSnapValue;
  const isSnapEnabled = ctxSnapValue > 0;

  var options = getSnapCtxOptions(allContextMerged, isTrackPanel);

  function toggleSnap() {
    if (isSnapEnabled) {
      ctxSetSnapValue(0);
      return;
    }
    updateSnapValue(ctxSetSnapValue, bpm, ctxSnapBeatFactor);
  }

  const rootStyle: React.CSSProperties = {
    width: toCssSize(width),
    height: toCssSize(height),
  };

  const label = getSnapCtxOptionsLabel(allContextMerged, isTrackPanel);

  if (!withToggle) {
    return <DropDownMenuButton label={label} options={options} style={{ width: "100%", height: "100%" }} fitLabelToHeight={true} />;
  }

  return (
    <div className="ui-snap-dropdown" style={rootStyle}>
      <div className="ui-snap-dropdown__toggle">
        <InfoBox info={`Snap Magnetism - ${isSnapEnabled ? "enabled" : "disabled"}`}>
          <ToggleButton onBgrColor={"rgb(250, 158, 0)"} icon={magnetIcon} onClick={toggleSnap} state={isSnapEnabled} style={{ width: "100%", height: "100%" }} />
        </InfoBox>
      </div>

      <div className={`ui-snap-dropdown__main${!isSnapEnabled ? " ui-snap-dropdown__main--off" : ""}`}>
        <DropDownMenuButton label={label} options={options} style={{ width: "100%", height: "100%" }} fitLabelToHeight={true} />
      </div>
    </div>
  );
}

export default SnapDropdown;
