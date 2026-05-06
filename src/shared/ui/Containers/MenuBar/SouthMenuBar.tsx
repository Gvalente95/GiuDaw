import {
    BOTTOM_PANEL_MENUS,
    BottomPanelCurrentType,
    useGlobalContextMerged,
} from "contexts/_index";
import MenuBar from "./MenuBar";
import { closeEditor } from "features/BottomPanel/Piano-roll/components/utils";
import { ReactElement } from "react";
import { isPanelVisible } from "utils";

export function SouthMenuBar({ children }: { children: ReactElement }) {
    const ctx = useGlobalContextMerged();
    const { BottomPanelCurrent, setBottomPanelCurrent, BottomPanelRef, setLastClickedPanel } = ctx;

    const isOpen = isPanelVisible(BottomPanelRef, 10);
    return (
        <MenuBar
            orientation="top"
            buttons={BOTTOM_PANEL_MENUS.map((menu) => ({
                label: menu,
                onClick: () => setBottomPanelCurrent(menu),
                disabled: !isOpen || BottomPanelCurrent !== menu,
            }))}
            onExpand={() =>
                BottomPanelRef.current?.resize(
                    BottomPanelRef?.current.getSize().asPercentage < 80 ? "80%" : "40%",
                )
            }
            onClose={() => closeEditor(BottomPanelRef, setLastClickedPanel)}
        >
            {children}
        </MenuBar>
    );
}
