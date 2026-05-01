import { LEFT_PANEL_MENUS, useGlobalContextMerged } from "contexts/_index";
import MenuBar from "./MenuBar";
import { togglePanelVisibility } from "utils";
import { ReactElement } from "react";

export function LeftMenuBar({ children }: { children: ReactElement }) {
  const ctx = useGlobalContextMerged();
  const { leftPanelCurrent, setLeftPanelCurrent, leftPanelRef } = ctx;

  return (
    <MenuBar
      orientation="right"
      buttons={LEFT_PANEL_MENUS.map((menu) => ({
        label: menu,
        onClick: () => setLeftPanelCurrent(menu),
        disabled: leftPanelCurrent !== menu,
      }))}
      onExpand={() => leftPanelRef.current?.resize(leftPanelRef?.current.getSize().asPercentage < 80 ? "80%" : "40%")}
      onClose={() => togglePanelVisibility(leftPanelRef, false)}
    >
      {children}
    </MenuBar>
  );
}
