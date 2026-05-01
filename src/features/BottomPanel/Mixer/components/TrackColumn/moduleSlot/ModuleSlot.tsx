import { useRef } from "react";

import type { Track } from "models/track/type";
import type { TrackModule } from "models/track/module/type";
import type { TrackModuleSlot } from "models/track/module/type";

import { useGlobalContextMerged, useMixerContext } from "contexts/_index";

import { setContextMenu } from "shared/ui/Containers/ContextMenu";
import { DropDownMenuButton } from "shared/ui";
import { clearTrackModuleAtId } from "models/track/module/utils/_index";
import { getTrackModuleAtSlot } from "models/track/module/utils/get";
import { getMixerSlot_Options } from "shared/contextMenuOptions/moduleCtx";
import { useModuleMouseHandlers } from "./useModuleMouse";
import { isEmptyModule } from "models/track/module/utils/bool";

import "./style.css";

export function MxModuleSlot({ track, slot, isDraggedSlot = false }: { track: Track; slot: TrackModuleSlot; isDraggedSlot?: boolean }) {
  const allContextMerged = useGlobalContextMerged();
  const { draggedSlot, draggedTarget } = useMixerContext();
  const { setContextMenuData } = allContextMerged;

  const slotRef = useRef(null);
  const module: TrackModule | null = getTrackModuleAtSlot(track, slot);
  const isEmptySlot = isEmptyModule(module);

  const { handleMouseDown, isDisabled } = useModuleMouseHandlers(module, track, slot, isDraggedSlot, allContextMerged);

  function getDisplayedLabel() {
    let displayLabel = module?.label || "";

    if (!isDraggedSlot && draggedSlot && draggedTarget && draggedTarget.trackId === track.id && draggedTarget.slotIdx === slot.idx && draggedTarget.type === slot.type) {
      const module = getTrackModuleAtSlot(draggedSlot.track, draggedSlot.slot);
      if (module) displayLabel = module.label;
      else displayLabel = "DRAGGED?";
    }
    return displayLabel;
  }

  const style = isDraggedSlot ? { fontSize: "10px", width: "90px", height: "20px" } : { width: isEmptySlot ? "100%" : "85%" };
  const className = "mx-track-column__slot" + (isDisabled ? " mx-track-column__slot--disabled" : isEmptySlot ? " mx-track-column__slot--empty" : "");
  return (
    <div
      tabIndex={0}
      onMouseEnter={(e) => e.currentTarget.focus()}
      onKeyDownCapture={(e) => {
        if (e.key === "Backspace" && module) clearTrackModuleAtId(track, module.id, allContextMerged);
      }}
      style={{ outline: "none", display: "flex", flexDirection: "row" }}
      onContextMenuCapture={(e) => setContextMenu(e.nativeEvent, getMixerSlot_Options(module, track, slot, allContextMerged), setContextMenuData)}
    >
      <div
        data-mx-slot-type={slot.type}
        data-mx-track-id={track.id}
        data-mx-slot-idx={slot.idx}
        data-mx-has-track={Boolean(track)}
        style={style as any}
        ref={slotRef}
        onMouseDown={handleMouseDown}
        className={className}
      >
        {getDisplayedLabel()}
      </div>
      {!isDraggedSlot && !isEmptySlot && (
        <DropDownMenuButton
          icon={null}
          label={"▾"}
          subOptionsWidth={100}
          style={{
            borderRadius: "0",
            boxShadow: "none",
            backgroundColor: "rgb(41, 46, 56)",
            border: "none",
            height: "18px",
          }}
          options={getMixerSlot_Options(module, track, slot, allContextMerged, true)}
        />
      )}
    </div>
  );
}

export default MxModuleSlot;
