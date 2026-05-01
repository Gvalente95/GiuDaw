import { GlobalContextMerged } from "contexts/Global_Context";
import { togglePanelVisibility } from "utils/toggle/panel";
import { isPanelVisible } from "utils/toggle/panel";
import { ContextMenuOption, ctxOption } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";
import { openEditor } from "features/BottomPanel/Piano-roll/components/utils";

export function handleCtxHeaderClick(e: MouseEvent | null, trackIndex: number | null, allContextMerged: GlobalContextMerged) {
  const { selectedTracksIndexes, setSelectedTracksIndexes } = allContextMerged;

  if (trackIndex !== null) {
    if (e && e.shiftKey) {
      if (!selectedTracksIndexes.includes(trackIndex)) {
        setSelectedTracksIndexes((prev) => [...prev, trackIndex]);
      }
    } else if (!selectedTracksIndexes.includes(trackIndex)) {
      setSelectedTracksIndexes([trackIndex]);
    }
  }
}

export function getLayoutCtxOpts(e: MouseEvent | null, trackIndex: number | null, allContextMerged: GlobalContextMerged): ContextMenuOption {
  const { setBottomPanelCurrent, BottomPanelCurrent, BottomPanelRef, RightPanelRef, leftPanelRef, BottomPanelSize } = allContextMerged;

  handleCtxHeaderClick(e, trackIndex, allContextMerged);

  const data = [
    { ref: BottomPanelRef, label: "PianoRoll", payload: () => openEditor(null, allContextMerged), state: isPanelVisible(BottomPanelRef) && BottomPanelCurrent === "midi-editor" },
    { ref: BottomPanelRef, label: "Mixer", payload: () => setBottomPanelCurrent("mixer"), state: isPanelVisible(BottomPanelRef) && BottomPanelCurrent === "mixer" },
    { ref: RightPanelRef, label: "Media Manager" },
    { ref: leftPanelRef, label: "Project Panel" },
  ];
  var layoutOptions = data.map((d) => {
    const isVisible = d.state !== undefined ? d.state : isPanelVisible(d.ref);
    const label = `${isVisible ? "Close" : "Open"} ${d.label}`;
    return ctxOption(label, () => {
      if (!isVisible && d.payload) d.payload();
      const openSize = d.ref === BottomPanelRef ? BottomPanelSize : 100;
      togglePanelVisibility(d.ref, !isVisible, null, openSize);
    });
  });

  var layoutMaster = ctxOption("Layout", () => {}, false, "bottom", layoutOptions);

  return layoutMaster;
}
