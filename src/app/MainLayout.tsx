import { Group, Panel, Separator, type PanelSize } from "react-resizable-panels";
import { PanelNameType, useSettingsContext, useMixerContext } from "contexts/_index";
import { useState } from "react";

import TrackLanePanel from "features/Track-lane";
import TransportBar from "features/Transport";
import { LeftPanel } from "features/LeftPanel/LeftPanel";
import SettingsPanel from "features/Settings";
import MxModuleSlot from "features/BottomPanel/Mixer/components/TrackColumn/moduleSlot/ModuleSlot";
import { AudioKeyboard } from "features/AudioKeyboard/AudioKeyboard";

import MoveBarPrompt from "shared/ui/Prompt/MoveBar/moveBarPrompt";
import { ContextMenu, Alerter } from "shared/ui";
import Debugger from "features/Debugger/Debugger";

import { isPanelVisible, togglePanelVisibility } from "utils";
import { RightPanel } from "features/RightPanel/RightPanel";
import { BottomPanel } from "features/BottomPanel/BottomPanel";
import { TrackFloatingEq } from "features/FloatingEq/FloatingEq";

function getSelClassName(basePanelName: string, condition: boolean) {
    return `PanelItem ${basePanelName}${condition ? " panel--focused" : " panel--focusable"}`;
}

export function MainLayout() {
    const {
        tracksOpenEqIds,
        lastClickedPanel,
        setLastClickedPanel,
        BottomPanelRef,
        transportBarPanelRef,
        leftPanelRef,
        RightPanelRef,
        contextMenuData,
        showDebugger,
        moveToBar,
        alertList,
        setBottomPanelSize,
    } = useSettingsContext();
    const { draggedSlot } = useMixerContext();
    const [isOpeningBottomPanel, setIsOpeningBottomPanel] = useState(false);

    function openBottomPanel() {
        setIsOpeningBottomPanel(true);
        togglePanelVisibility(BottomPanelRef, true, null, 40);
    }

    function openLeftPanel() {
        togglePanelVisibility(leftPanelRef, true, null, 20);
    }

    function handlePanelResize(
        panelName: PanelNameType,
        panelSize: PanelSize,
        prevPanelSize: PanelSize | undefined,
    ) {
        if (!prevPanelSize || panelSize.asPercentage === prevPanelSize.asPercentage) return;
        const isVisible = panelSize.asPercentage > 0;
        if (panelName === "BottomPanel") setIsOpeningBottomPanel(false);
        if (panelName === "BottomPanel" && isVisible) {
            setBottomPanelSize(panelSize.asPercentage);
        }
        if (isVisible) {
            setLastClickedPanel(panelName);
            return;
        }
        if (lastClickedPanel === panelName) setLastClickedPanel("Main");
    }

    return (
        <Group orientation="vertical" style={{ height: "100vh", width: "100%" }}>
            <Panel className="PanelItem SettingsPanel" minSize="5%" maxSize="5%" defaultSize="5%">
                <SettingsPanel />
            </Panel>
            <Separator disabled />
            <Panel
                panelRef={transportBarPanelRef}
                className="PanelItem TransportBarPanel"
                defaultSize="8%"
                collapsible
                minSize="8%"
                maxSize="8%"
            >
                <TransportBar />
            </Panel>
            <Panel className="PanelItem ContentPanel" minSize={10}>
                <Group orientation="horizontal" style={{ height: "100%", width: "100%" }}>
                    {/* LEFT PANEL */}
                    <Panel
                        panelRef={leftPanelRef}
                        onMouseDownCapture={() => setLastClickedPanel("LeftPanel")}
                        onResize={(panelSize, _id, prevPanelSize) =>
                            handlePanelResize("LeftPanel", panelSize, prevPanelSize)
                        }
                        className={getSelClassName("LeftPanel", lastClickedPanel === "LeftPanel")}
                        collapsible
                        defaultSize="0%"
                        minSize="20%"
                        maxSize="80%"
                    >
                        {isPanelVisible(leftPanelRef) ? <LeftPanel /> : null}
                    </Panel>
                    <Panel className="PanelItem ContentPanel">
                        <Group orientation="vertical" style={{ height: "100%", width: "100%" }}>
                            {/* TRACK LANE PANEL */}
                            <Panel
                                onMouseDownCapture={() => setLastClickedPanel("Main")}
                                className={getSelClassName(
                                    "TrackLane",
                                    lastClickedPanel === "Main",
                                )}
                                collapsible
                                minSize="20%"
                            >
                                <TrackLanePanel />
                            </Panel>
                            {/* BOTTOM PANEL */}
                            <Panel
                                onMouseDownCapture={() => setLastClickedPanel("BottomPanel")}
                                onResize={(panelSize, _id, prevPanelSize) =>
                                    handlePanelResize("BottomPanel", panelSize, prevPanelSize)
                                }
                                className={getSelClassName(
                                    "PianoRollPanel",
                                    lastClickedPanel === "BottomPanel",
                                )}
                                collapsible
                                defaultSize="0%"
                                minSize="60%"
                                maxSize="100%"
                                panelRef={BottomPanelRef}
                            >
                                {isPanelVisible(BottomPanelRef) && <BottomPanel />}
                            </Panel>
                        </Group>
                    </Panel>
                    {/* MEDIA MANAGER */}
                    <Panel
                        panelRef={RightPanelRef}
                        collapsible
                        onMouseDownCapture={() => setLastClickedPanel("RightPanel")}
                        onResize={(panelSize, _id, prevPanelSize) =>
                            handlePanelResize("RightPanel", panelSize, prevPanelSize)
                        }
                        className={getSelClassName(
                            "MediaManagerPanel",
                            lastClickedPanel === "RightPanel",
                        )}
                        defaultSize="0%"
                        minSize="20%"
                        maxSize="20%"
                    >
                        {isPanelVisible(RightPanelRef) ? <RightPanel /> : null}
                    </Panel>
                </Group>
            </Panel>

            {/* OVERLAYS & FLOATING ELEMENTS */}
            {!isPanelVisible(BottomPanelRef) && !isOpeningBottomPanel && (
                <div onClick={openBottomPanel} className="bottom-panel-opener--vertical">
                    <span style={{ position: "absolute", top: 0 }}>▲</span>
                </div>
            )}

            {!isPanelVisible(leftPanelRef) && (
                <div
                    onClick={() => togglePanelVisibility(leftPanelRef, true, null, 20)}
                    className="bottom-panel-opener--left"
                >
                    <span style={{ position: "absolute" }}>▶</span>
                </div>
            )}

            {!isPanelVisible(RightPanelRef) && (
                <div
                    onClick={() => togglePanelVisibility(RightPanelRef, true)}
                    className="bottom-panel-opener--right"
                >
                    <span style={{ position: "absolute" }}>◀</span>
                </div>
            )}

            {tracksOpenEqIds.map((id) => (
                <TrackFloatingEq trackId={id} />
            ))}
            <AudioKeyboard />
            {contextMenuData && <ContextMenu data={contextMenuData} />}
            {showDebugger && <Debugger />}
            {moveToBar !== null && <MoveBarPrompt />}
            {alertList.length > 0 &&
                alertList.map((a, i) => <Alerter key={i} alert={a} index={i} />)}
            {draggedSlot && draggedSlot.shown && (
                <div
                    style={{
                        zIndex: 999,
                        left: draggedSlot.x - 40,
                        top: draggedSlot.y - 10,
                        position: "fixed",
                        pointerEvents: "none",
                    }}
                >
                    <MxModuleSlot
                        track={draggedSlot.track}
                        slot={draggedSlot.slot}
                        isDraggedSlot={true}
                    />
                </div>
            )}
        </Group>
    );
}
