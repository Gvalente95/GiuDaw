import { forwardRef, useImperativeHandle } from "react";
import { useMediaContext } from "contexts/Media_Context";
import { useAudioPreviewLogic } from "./hooks";

import { IconButton } from "shared/ui";

import playIcon from "assets/img/icons/audioPlayer/play.svg";
import pauseIcon from "assets/img/icons/audioPlayer/pause.svg";

import "./style.css";

const MmAudioPreviewPanel = forwardRef((props, ref) => {
  const context = useMediaContext();
  const { previewCanvasRef, selectedFilePath, isPlaying, previewAudioBuffer } = context;
  const { handleMouseDown, handlePlayPause } = useAudioPreviewLogic();
  useImperativeHandle(ref, () => ({
    handlePlayPause,
  }));

  return (
    <div className="mm-audio-preview__canvas_container">
      <div className="mm-audio-preview__infobar">
        {selectedFilePath && <div className="mm-audio-preview__file-path">{selectedFilePath.split("/").pop()}</div>}
        <IconButton
          iconColor={`${isPlaying ? "rgb(255, 132, 25)" : "rgb(127, 127, 127)"}`}
          style={{ background: "rgba(0, 0, 0, 0.21)", borderTopRightRadius: 5, padding: 3, borderRadius: 0, border: "none", height: "20px", width: "30px" }}
          iconUrl={isPlaying ? pauseIcon : playIcon}
          onClick={() => handlePlayPause()}
        ></IconButton>
      </div>
      {previewAudioBuffer && <div className="mm-audio-preview__duration">{previewAudioBuffer.duration.toFixed(2)}s</div>}
      <canvas onMouseDown={(e) => handleMouseDown(e.nativeEvent)} ref={previewCanvasRef} width={800} height={200} className="mm-audio-preview__canvas" />
    </div>
  );
});

export default MmAudioPreviewPanel;
