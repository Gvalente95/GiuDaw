import { ReactNode, useRef } from "react";

import { useDataContext, useSettingsContext, useGlobalContextMerged } from "contexts/_index";
import { useTrackButtons } from "shared/ui";

import { EditableText, EditableTextHandle, SignalLed, PanSlider, setContextMenu, VolumeSlider, AutoDropdown } from "shared/ui";

import { useHeaderMouseDrag } from "./hooks";
import { buildTrHeadersContainerCtxOpts } from "shared/contextMenuOptions";
import { setTrackLabel } from "models/track/utils/set";

import { hexToRgb } from "utils";

import "./style.css";

interface TrHeaderProps {
  trackData: any;
  index: number;
  children?: ReactNode;
}
function TrHeader({ trackData, index, children }: TrHeaderProps) {
  const allContextMerged = useGlobalContextMerged();
  const { selectedTracksIndexes, setTracks } = useDataContext();
  const { setContextMenuData } = useSettingsContext();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const editableLabelRef = useRef<EditableTextHandle | null>(null);
  const typeClass = trackData?.type === "midi" ? "tr-header--midi" : "tr-header--audio";
  const { handleMouseDown } = useHeaderMouseDrag(index);
  const { soloClassName, muteClassName, recClassName, monitorClassName, handleSoloMouseDown, handleMuteMouseDown, handleRecMouseDown, handleMonitorMouseDown } = useTrackButtons(trackData);

  const isSelected = selectedTracksIndexes.includes(index);

  return (
    <div
      ref={headerRef}
      className={`tr-header ${typeClass}${isSelected ? " tr-header--selected" : ""}${trackData.isHidden ? " tr-header--hidden" : ""}`}
      style={{ "--track-color": hexToRgb(trackData.color) } as React.CSSProperties}
      onContextMenu={(e) => {
        e.stopPropagation();
        setContextMenu(e.nativeEvent, buildTrHeadersContainerCtxOpts(e.nativeEvent, allContextMerged), setContextMenuData);
      }}
    >
      <div onMouseDown={(e) => handleMouseDown(e)} className={"tr-header__sub"} id={isSelected ? "tr-header__sub" : ""}>
        <div className="tr-header__controls-column">
          <div className="tr-header__controls-row">
            <div className={soloClassName} onMouseDown={handleSoloMouseDown}>
              S
            </div>
            <div className={muteClassName} onMouseDown={handleMuteMouseDown}>
              M
            </div>
          </div>
          <div className="tr-header__controls-row">
            <div className={recClassName} onMouseDown={handleRecMouseDown}>
              R
            </div>
            <div className={monitorClassName} style={{ visibility: trackData.type === "audio" ? "visible" : "hidden" }} onMouseDown={handleMonitorMouseDown}>
              I
            </div>
          </div>
        </div>

        <div className="tr-header__meta-column">
          <div className="tr-header__meta-top">
            <VolumeSlider index={index} direction="horizontal" height={"70%"} width={"100%"} />
          </div>
          <div className="tr-header__meta-bottom">
            <div style={{ width: "100%", height: "100%", left: "10%", marginLeft: "5%", marginTop: "2px" }}>
              <PanSlider trackData={trackData} height={"50%"} width={"90%"} />
            </div>
          </div>
        </div>

        <div className="tr-header__mid-column">
          <div className="tr-header__mid-top">
            <AutoDropdown automations={trackData.automations} onChange={(name) => (trackData.editAutoParam.param = name)} editParam={trackData.editAutoParam} style={{ height: "55%" }} />
          </div>
          <div className="tr-header__mid-bottom">
            <EditableText
              ref={editableLabelRef}
              className="tr-header__name-label"
              text={trackData?.label ?? `Track ${index + 1}`}
              style={{ width: "100%", height: "50%", marginTop: "5px" }}
              onRename={(newLabel) => setTrackLabel(trackData, newLabel, setTracks)}
            />
          </div>
        </div>

        <div className="tr-header__meter-column">
          {/* <div className="tr-header__vu-meter">
            <VuMeter trackIndex={index} height={rowHeights[index] * 0.5} />
          </div> */}
          <div className="tr-header__signal-led">
            <SignalLed trackId={trackData.id} />
          </div>
        </div>
        {/* <div className="tr-header__index-label tr-header__index-label--right" style={{ opacity: isSelected ? 1 : 0.5, backgroundColor: trackData.color }}></div> */}
      </div>
      {children}
    </div>
  );
}

export default TrHeader;
