import {
    useGlobalContextMerged,
    useTrackLaneContext,
    useSettingsContext,
    useDataContext,
} from "contexts/_index";

import { setContextMenu } from "shared/ui";
import { buildTrHeadersContainerCtxOpts } from "shared/contextMenuOptions/TrackLane/trHeaderContainerCtx";

import TrHeaderPanelToolBar from "./ToolBar/ToolBar";
import { getVisibleTrackIndexes } from "models/track/utils/get";
import { useHeaderPanelHooks } from "./hooks";

import TrHeader from "./Header/Header";

import "./style.css";

function TrHeaders() {
    const allContextMerged = useGlobalContextMerged();
    const { tracks } = useDataContext();
    const {
        rowHeights,
        defaultRowHeight,
        TrHeadersContainerRef,
        headersContainerRef,
        TrHeadersRef,
        trackDragPreview,
    } = useTrackLaneContext();
    const { setContextMenuData } = useSettingsContext();
    const { handleResizeStart, setRowHeightsOnWheel, handleHeadersContentDoubleClick } =
        useHeaderPanelHooks();

    const dragSet = new Set(trackDragPreview.trackIndexes);
    const containerTop = TrHeadersContainerRef.current?.getBoundingClientRect().top ?? 0;
    const dragAnchorY = trackDragPreview.mouseY - containerTop - trackDragPreview.offsetY;
    const baseVisibleTrackIndexes = getVisibleTrackIndexes(allContextMerged, false);

    const orderedTrackIndexes = (() => {
        if (!trackDragPreview.isActive || trackDragPreview.dropIndex == null)
            return baseVisibleTrackIndexes;

        const draggedVisible = baseVisibleTrackIndexes.filter((idx) => dragSet.has(idx));
        if (!draggedVisible.length) return baseVisibleTrackIndexes;

        const rest = baseVisibleTrackIndexes.filter((idx) => !dragSet.has(idx));
        const insertionPos = rest.filter((idx) => idx < trackDragPreview.dropIndex!).length;
        return [...rest.slice(0, insertionPos), ...draggedVisible, ...rest.slice(insertionPos)];
    })();

    const draggedBlockTopInList = (() => {
        if (!trackDragPreview.isActive) return null;
        const firstDraggedPos = orderedTrackIndexes.findIndex((idx) => dragSet.has(idx));
        if (firstDraggedPos < 0) return null;
        return orderedTrackIndexes
            .slice(0, firstDraggedPos)
            .reduce((sum, idx) => sum + (rowHeights[idx] ?? defaultRowHeight), 0);
    })();

    const draggedBlockHeight = trackDragPreview.trackIndexes.reduce(
        (sum, idx) => sum + (rowHeights[idx] ?? defaultRowHeight),
        0,
    );
    const totalRowsHeight = orderedTrackIndexes.reduce(
        (sum, idx) => sum + (rowHeights[idx] ?? defaultRowHeight),
        0,
    );
    const minDraggedTop = 0;
    const maxDraggedTop = Math.max(minDraggedTop, totalRowsHeight - draggedBlockHeight);
    const clampedDraggedTop = Math.max(minDraggedTop, Math.min(dragAnchorY, maxDraggedTop));

    const draggedRowsTranslateY =
        draggedBlockTopInList == null ? 0 : clampedDraggedTop - draggedBlockTopInList;

    const dropLineTop = (() => {
        if (!trackDragPreview.isActive) return null;
        const dropIdx = trackDragPreview.dropIndex ?? 0;
        const restVisible = baseVisibleTrackIndexes.filter((idx) => !dragSet.has(idx));
        return restVisible
            .filter((idx) => idx < dropIdx)
            .reduce((sum, idx) => sum + (rowHeights[idx] ?? defaultRowHeight), 0);
    })();

    return (
        <div
            ref={TrHeadersRef}
            className="tr-headers-panel"
            onWheel={setRowHeightsOnWheel}
            onContextMenu={(e) =>
                setContextMenu(
                    e.nativeEvent,
                    buildTrHeadersContainerCtxOpts(e.nativeEvent, allContextMerged),
                    setContextMenuData,
                )
            }
        >
            <div className="tr-headers-panel__container" ref={headersContainerRef}>
                <TrHeaderPanelToolBar />
                <div
                    className="tr-headers-content-container"
                    onDoubleClick={handleHeadersContentDoubleClick}
                >
                    <div ref={TrHeadersContainerRef} className="tr-headers-headers-container">
                        {orderedTrackIndexes.map((trackIdx) => {
                            const trackData = tracks[trackIdx];
                            const isDragged = trackDragPreview.isActive && dragSet.has(trackIdx);
                            return (
                                <div
                                    key={`track-info-${trackIdx}`}
                                    className={`tr-header${isDragged ? " tr-header--dragging" : ""}`}
                                    style={{
                                        height: rowHeights[trackIdx] ?? defaultRowHeight,
                                        transform: isDragged
                                            ? `translateY(${draggedRowsTranslateY}px)`
                                            : undefined,
                                        zIndex: isDragged ? 9999999 : undefined,
                                    }}
                                >
                                    <TrHeader index={trackIdx} trackData={trackData} />
                                    <div
                                        className="tr-header__resize"
                                        onMouseDown={(event) => handleResizeStart(trackIdx, event)}
                                    />
                                </div>
                            );
                        })}

                        {dropLineTop != null && (
                            <div
                                className="tr-headers-drag-drop-indicator"
                                style={{ top: dropLineTop }}
                            />
                        )}

                        {trackDragPreview.isActive && draggedBlockTopInList != null && (
                            <div
                                className="tr-headers-drag-preview"
                                style={{ top: draggedBlockTopInList }}
                            >
                                {trackDragPreview.trackIndexes.map((trackIdx) => {
                                    const dragTrack = tracks[trackIdx];
                                    if (!dragTrack) return null;
                                    return (
                                        <div
                                            key={`drag-preview-${trackIdx}`}
                                            className="tr-headers-drag-preview__item"
                                            style={{
                                                height: rowHeights[trackIdx] ?? defaultRowHeight,
                                            }}
                                        ></div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TrHeaders;
