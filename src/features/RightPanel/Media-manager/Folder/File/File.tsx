import { useGlobalContextMerged, useMediaContext, useTrackLaneContext } from "contexts/_index";
import { createAudioRegion } from "models/region/factory";
import { placeTimelineLocator, trMouseXToMs } from "utils";

import "./style.css";

interface MmMediaManagerFileProps {
  name: string;
  fullPath: string;
}
function MmMediaManagerFile({ name, fullPath }: MmMediaManagerFileProps) {
  const allContextMerged = useGlobalContextMerged();
  const { filteredSearch, audioBuffers, selectedFilePath, setSelectedFilePath, setDraggedRegion, setDraggedRegionMouse, audioPreviewRef, files, setSelectedFileIndex } = useMediaContext();
  const { setTimelineLocator } = useTrackLaneContext();

  function initDraggedFile(e: MouseEvent) {
    const buffer = audioBuffers[fullPath];
    const newRegion = createAudioRegion(0, 0, name, buffer);
    setDraggedRegion(newRegion);
    setSelectedFilePath(fullPath);
    setDraggedRegionMouse({ x: e.clientX, y: e.clientY });
    const useHandleMove = (ev: MouseEvent) => {
      setDraggedRegionMouse({ x: ev.clientX, y: ev.clientY });
      setTimelineLocator(trMouseXToMs(ev, allContextMerged));
    };
    const handleUp = (e: MouseEvent) => {
      window.removeEventListener("mousemove", useHandleMove);
      window.removeEventListener("mouseup", handleUp);
    };
    window.addEventListener("mousemove", useHandleMove);
    window.addEventListener("mouseup", handleUp);
  }

  function handleMouseDown(e: MouseEvent) {
    // audioPreviewRef.current?.handlePlayPause(true);
    const startX = e.clientX;
    const startY = e.clientY;
    setSelectedFilePath(fullPath);
    if (Array.isArray(files)) {
      const idx = files.indexOf(fullPath);
      if (idx !== -1) setSelectedFileIndex(idx);
    }
    let dragging = false;
    function useHandleMove(ev: MouseEvent) {
      const dx = Math.abs(ev.clientX - startX);
      const dy = Math.abs(ev.clientY - startY);
      if (!dragging && (dx > 4 || dy > 4)) {
        dragging = true;
        setSelectedFilePath(fullPath);
        initDraggedFile(e);
        setDraggedRegionMouse({ x: ev.clientX, y: ev.clientY });
        placeTimelineLocator(e, allContextMerged);
      }
    }
    function handleUp(ev: MouseEvent) {
      if (!dragging) {
        setTimeout(() => {
          audioPreviewRef.current?.handlePlayPause();
        }, 50);
      }

      window.removeEventListener("mousemove", useHandleMove);
      window.removeEventListener("mouseup", handleUp);
    }
    window.addEventListener("mousemove", useHandleMove);
    window.addEventListener("mouseup", handleUp);
  }
  return (
    <div key={fullPath} className={`mm-file${selectedFilePath === fullPath ? " mm-file--selected" : ""}`} onMouseDown={(e) => handleMouseDown(e.nativeEvent)}>
      {(() => {
        if (!filteredSearch || !name) return <span className="mm-file__label">{name}</span>;
        const idx = name.toLowerCase().indexOf(filteredSearch.toLowerCase());
        if (idx === -1) return <span className="mm-file__label">{name}</span>;
        const before = name.slice(0, idx);
        const match = name.slice(idx, idx + filteredSearch.length);
        const after = name.slice(idx + filteredSearch.length);
        return (
          <>
            <span className="mm-file__label">{before}</span>
            <span style={{ color: "green", fontWeight: "bold" }}>{match}</span>
            <span className="mm-file__label">{after}</span>
          </>
        );
      })()}
    </div>
  );
}

export default MmMediaManagerFile;
