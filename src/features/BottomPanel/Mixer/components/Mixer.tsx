import { useGlobalContextMerged, useDataContext, useSettingsContext } from "contexts/_index";

import { setContextMenu } from "shared/ui";
import { buildMixerCtxOpts } from "shared/contextMenuOptions/Mixer/mixerCtx";
import MxTrackColumn from "./TrackColumn/TrackColumn";
import { useMixerContext } from "contexts/_index";
import { getMixerTrackIndexes } from "models/track/utils/get";
import { SouthMenuBar } from "shared/ui/Containers/MenuBar/SouthMenuBar";

import "style/Panel.css";
import "./style.css";

function Mixer() {
  const allContextMerged = useGlobalContextMerged();
  const { tracks, masterTrack } = useDataContext();
  const { setContextMenuData } = useSettingsContext();
  const { mixerRef, mxTrackDragPreview } = useMixerContext();

  const dragSet = new Set(mxTrackDragPreview.trackIndexes);
  const containerLeft = mixerRef.current?.getBoundingClientRect().left ?? 0;
  const dragAnchorX = mxTrackDragPreview.mouseX - containerLeft - mxTrackDragPreview.offsetX;
  const baseVisibleTrackIndexes = getMixerTrackIndexes(allContextMerged);
  const columnWidth = 103;
  const columnGap = 2;
  const columnPitch = columnWidth + columnGap;

  const orderedTrackIndexes = (() => {
    if (!mxTrackDragPreview.isActive || mxTrackDragPreview.dropIndex == null) return baseVisibleTrackIndexes;

    const draggedVisible = baseVisibleTrackIndexes.filter((idx) => dragSet.has(idx));
    if (!draggedVisible.length) return baseVisibleTrackIndexes;

    const rest = baseVisibleTrackIndexes.filter((idx) => !dragSet.has(idx));
    const insertionPos = rest.filter((idx) => idx < mxTrackDragPreview.dropIndex!).length;
    return [...rest.slice(0, insertionPos), ...draggedVisible, ...rest.slice(insertionPos)];
  })();

  const draggedBlockLeftInList = (() => {
    if (!mxTrackDragPreview.isActive) return null;
    const firstDraggedPos = orderedTrackIndexes.findIndex((idx) => dragSet.has(idx));
    if (firstDraggedPos < 0) return null;
    return firstDraggedPos * columnPitch;
  })();

  const draggedBlockWidth = Math.max(1, dragSet.size) * columnPitch;
  const totalWidth = orderedTrackIndexes.length * columnPitch;
  const minDraggedLeft = 0;
  const maxDraggedLeft = Math.max(minDraggedLeft, totalWidth - draggedBlockWidth);
  const clampedDraggedLeft = Math.max(minDraggedLeft, Math.min(dragAnchorX, maxDraggedLeft));

  const draggedRowsTranslateX = draggedBlockLeftInList == null ? 0 : clampedDraggedLeft - draggedBlockLeftInList;

  const dropLineLeft = (() => {
    if (!mxTrackDragPreview.isActive) return null;
    const dropIdx = mxTrackDragPreview.dropIndex ?? 0;
    const restVisible = baseVisibleTrackIndexes.filter((idx) => !dragSet.has(idx));
    const restBelowDrop = restVisible.filter((idx) => idx < dropIdx);
    return restBelowDrop.length * columnPitch;
  })();

  return (
    <div id="mixer" className="mx-mixer" ref={mixerRef}>
      <div className="mx-track-container" onContextMenu={(e) => setContextMenu(e.nativeEvent, buildMixerCtxOpts(e.nativeEvent, allContextMerged), setContextMenuData)}>
        <div>
          {orderedTrackIndexes.map((trackIdx) => {
            const trackData = tracks[trackIdx];
            const isDragged = mxTrackDragPreview.isActive && dragSet.has(trackIdx);
            return (
              <div
                key={`track-info-${trackIdx}`}
                className={`tr-header${isDragged ? " mx-track-column--dragging" : ""}`}
                style={{
                  width: columnWidth,
                  transform: isDragged ? `translateX(${draggedRowsTranslateX}px)` : undefined,
                  zIndex: isDragged ? 999999 : undefined,
                }}
              >
                <MxTrackColumn index={trackIdx} trackData={trackData} />
              </div>
            );
          })}
        </div>

        {dropLineLeft != null && <div className="mx-track-column-drag-drop-indicator" style={{ left: dropLineLeft }} />}

        {mxTrackDragPreview.isActive && draggedBlockLeftInList != null && (
          <div className="mx-track-column-drag-preview" style={{ left: draggedBlockLeftInList }}>
            {mxTrackDragPreview.trackIndexes.map((trackIdx) => {
              const dragTrack = tracks[trackIdx];
              if (!dragTrack) return null;
              return <div key={`drag-preview-${trackIdx}`} className="mx-track-column-drag-preview__item" style={{ width: columnWidth }}></div>;
            })}
          </div>
        )}

        <div className="mx-master-track">
          <MxTrackColumn trackData={masterTrack} index={-1} />
        </div>
      </div>
    </div>
  );
}

export default Mixer;
