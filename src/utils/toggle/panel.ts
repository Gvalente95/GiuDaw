import { GlobalContextMerged } from "contexts/Global_Context";
import { PanelImperativeHandle } from "react-resizable-panels";
import { RefObject } from "react";

export function isPanelVisible(panelRef: RefObject<PanelImperativeHandle | null>, minSize = 0): boolean {
  if (!panelRef || !panelRef.current) return false;
  const curSize = panelRef.current.getSize().asPercentage;
  return curSize > minSize;
}

export function getVisiblePanels(context: GlobalContextMerged): RefObject<PanelImperativeHandle | null>[] {
  const { leftPanelRef, BottomPanelRef, RightPanelRef } = context;
  const panels = [leftPanelRef, BottomPanelRef, RightPanelRef];
  return panels.filter((p) => isPanelVisible(p));
}

export function closeAllPanels(allContextMerged: GlobalContextMerged) {
  const { leftPanelRef, BottomPanelRef, RightPanelRef } = allContextMerged;
  togglePanelVisibility(leftPanelRef, false);
  togglePanelVisibility(BottomPanelRef, false);
  togglePanelVisibility(RightPanelRef, false);
}
export function togglePanelVisibility(panelRef: any, showState: boolean | null = null, setShowState: React.Dispatch<React.SetStateAction<boolean>> | null = null, openSizePct: number = 100) {
  if (!panelRef?.current) return;
  const targetOpenSize = `${Math.max(0, Math.min(openSizePct, 100))}%`;
  if (typeof showState === "boolean") {
    panelRef.current.resize(showState ? targetOpenSize : "0%");
    if (setShowState) setShowState(showState);
  } else {
    const curSize = panelRef.current.getSize().asPercentage;
    const willShow = !(curSize && curSize > 0);
    panelRef.current.resize(willShow ? targetOpenSize : "0%");
    if (setShowState) setShowState(willShow);
  }
}
export function togglePanelRotation(context: GlobalContextMerged) {
  const { leftPanelRef, BottomPanelRef, RightPanelRef, lastClickedPanel, setLastClickedPanel, BottomPanelSize } = context;
  togglePanelVisibility(BottomPanelRef, false);
  togglePanelVisibility(leftPanelRef, false);
  togglePanelVisibility(RightPanelRef, false);

  if (lastClickedPanel === "BottomPanel") {
    togglePanelVisibility(leftPanelRef, true, null, 40);
    setLastClickedPanel("BottomPanel");
  } else if (lastClickedPanel === "LeftPanel") {
    togglePanelVisibility(RightPanelRef, true);
    setLastClickedPanel("RightPanel");
  } else if (lastClickedPanel === "RightPanel") {
    togglePanelVisibility(BottomPanelRef, true, null, BottomPanelSize);
    setLastClickedPanel("BottomPanel");
  } else {
    togglePanelVisibility(RightPanelRef, true);
    setLastClickedPanel("RightPanel");
  }
}
