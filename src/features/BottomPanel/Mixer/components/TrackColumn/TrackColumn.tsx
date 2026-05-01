import type { Track } from "models/track/type";

import { useGlobalContextMerged, useDataContext } from "contexts/_index";
import { useTrackColumnDrag } from "./useTrackColumnDrag";

import { setContextMenu, PanSlider } from "shared/ui";
import { buildTrHeadersContainerCtxOpts } from "shared/ui/Containers/ContextMenu/utils";
import { hexToRgb } from "utils";

import { TrackColumnInstrumentSection } from "./sections/TrackColumn_instrument";
import { TrackColumnEffects } from "./sections/TrackColumn_effects";
import { TrackColumnInput } from "./sections/TrackColumn_Input_Section";
import { TrackColumnSends } from "./sections/TrackColumn_Sends";
import { TrackColumnFader } from "./sections/TrackColumn_Fader";
import { TrackColumnOut } from "./sections/TrackColumn_out";
import { TrackColumnName } from "./sections/TrackColumn_Name";

import { TrackColumnButtons } from "./sections/TrackColumn_Buttons";

import { TrackColumnMidiTransformers } from "./sections/TrackColumn_midiTransformers";
import { TrackColumnEq } from "./sections/TrackColumn_Eq";

import "./style.css";

function MxTrackColumn({ trackData, index }: { trackData: Track; index: number }) {
  const allContextMerged = useGlobalContextMerged();
  const { setContextMenuData } = allContextMerged;
  const { selectedTracksIndexes, setSelectedTracksIndexes } = useDataContext();
  const isSelected = selectedTracksIndexes.includes(index);

  const { handleMouseDown } = useTrackColumnDrag(index);

  return (
    <div
      className={`mx-track-column${isSelected ? " mx-track-column--selected" : ""}`}
      style={{ "--track-color": hexToRgb(trackData.color) } as React.CSSProperties}
      id={trackData.type}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu(e.nativeEvent, buildTrHeadersContainerCtxOpts(e.nativeEvent, allContextMerged), setContextMenuData);
      }}
      onMouseDown={(e) => {
        if (trackData.type === "master") setSelectedTracksIndexes([-1]);
        else handleMouseDown(e);
      }}
    >
      <TrackColumnInput track={trackData} />
      <TrackColumnEq track={trackData} />
      <TrackColumnMidiTransformers track={trackData} />
      <TrackColumnInstrumentSection track={trackData} />
      <TrackColumnEffects track={trackData} />
      <TrackColumnSends track={trackData} />
      <div className="mx-track-column__section mx-track-column__section--pan">{<PanSlider trackData={trackData} />}</div>
      <TrackColumnFader track={trackData} index={index} />
      <TrackColumnButtons track={trackData} />

      <TrackColumnOut track={trackData} />
      <TrackColumnName track={trackData} />
    </div>
  );
}

export default MxTrackColumn;
