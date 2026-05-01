import { RightPanelCurrentType, RIGHT_PANEL_MENUS, useGlobalContextMerged } from "contexts/_index";
import MenuBar from "./MenuBar";
import { togglePanelVisibility } from "utils";
import { ReactElement } from "react";

export function RightMenuBar({ children }: { children: ReactElement }) {
  const ctx = useGlobalContextMerged();
  const { rightPanelCurrent, setRightPanelCurrent, RightPanelRef } = ctx;

  return (
    <MenuBar
      orientation="left"
      buttons={RIGHT_PANEL_MENUS.map((menu) => ({
        label: menu,
        onClick: () => setRightPanelCurrent(menu),
        disabled: rightPanelCurrent !== menu,
      }))}
      onExpand={() => RightPanelRef.current?.resize(RightPanelRef?.current.getSize().asPercentage < 80 ? "80%" : "40%")}
      onClose={() => togglePanelVisibility(RightPanelRef, false)}
    >
      {children}
    </MenuBar>
  );
}
