import { useGlobalContextMerged, useSettingsContext, useTrackLaneContext } from "contexts/_index";
import { AutoDropdown, DropDownMenuButton, ToggleButton } from "shared/ui";
import SnapDropdown from "shared/ui/Buttons/SnapDropdown/SnapDropdown";

import { addTrack } from "models/track/factory";
import { getTracks } from "models/track/utils/get";
import { TrackType } from "models/track/type";

import showIcon from "assets/img/icons/visibility/show.svg";
import hideIcon from "assets/img/icons/visibility/hide.svg";

import "./style.css";

function TrHeaderToolBarMain() {
  const { toolbarExpandData, setToolbarExpandData, soloTogState, setSoloTogState, setShowHiddenTracks, showHiddenTracks } = useTrackLaneContext();
  const allContextMerged = useGlobalContextMerged();
  const { globalAutomations } = useSettingsContext();
  const hiddenTracks = getTracks(allContextMerged.tracks, (t) => t.isHidden).length;
  const tracksTypes: TrackType[] = ["audio", "midi", "stack"];

  return (
    <div className="tr-tool-bar__main">
      <div className="tr-tool-bar__item tr-tool-bar__item--solo">
        <ToggleButton onBgrColor={"green"} label="S" onClick={() => setSoloTogState(!soloTogState)} state={soloTogState} style={{ width: "100%", height: "100%" }} />
      </div>

      <div className="tr-tool-bar__item tr-tool-bar__item--hide">
        <ToggleButton
          iconColor={showHiddenTracks ? "var(--contrast)" : "blue"}
          onBgrColor={"rgb(39, 95, 165)"}
          icon={showHiddenTracks ? showIcon : hideIcon}
          label={`${hiddenTracks}`}
          onClick={() => setShowHiddenTracks(!showHiddenTracks)}
          state={!showHiddenTracks}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      {/* <div className="tr-tool-bar__item tr-tool-bar__item--solo">
        <ToggleButton onBgrColor={"rgb(138, 39, 165)"} label={`Autom`} onClick={() => setEnableAutomation(!enableAutomation)} state={enableAutomation} style={{ width: "100%", height: "100%" }} />
      </div> */}

      <div className="tr-tool-bar__item tr-tool-bar__item--snap">
        <SnapDropdown width="100%" height="100%" />
      </div>
      <div className="tr-tool-bar__item tr-tool-bar__item--add">
        <DropDownMenuButton
          label="+"
          style={{ width: "80px", height: "100%" }}
          options={tracksTypes.map((type) => ({
            label: type,
            onUse: (e: any) => {
              e.preventDefault();
              addTrack(allContextMerged, type);
            },
          }))}
        />
      </div>

      <div className="tr-tool-bar__item tr-tool-bar__item--expand">
        <AutoDropdown
          automations={globalAutomations}
          onChange={(param) => setToolbarExpandData({ ...toolbarExpandData, param: param, shown: param !== "none" })}
          editParam={toolbarExpandData}
          isGlobal={true}
        />
      </div>
    </div>
  );
}
function TrHeaderPanelToolBar() {
  const { toolbarExpandData } = useTrackLaneContext();

  return (
    <div className="tr-tool-bar" style={{ height: "auto", width: "100%" }}>
      <TrHeaderToolBarMain />
      {toolbarExpandData.shown && <div className="tr-tool-bar__expanded"></div>}
    </div>
  );
}

export default TrHeaderPanelToolBar;
