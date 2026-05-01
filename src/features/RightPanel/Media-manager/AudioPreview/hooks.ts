import * as Tone from "tone";

import { useEffect, useState } from "react";
import { useMediaContext } from "contexts/Media_Context";
import { useMouseHandlers } from "hooks/useMouseHandler";

export function useAudioPreviewLogic() {
  const { previewCanvasRef, playerRef, setIsPlaying, setStartTime, selectedFilePath, isPlaying, playhead, setPlayhead, previewAudioBuffer, setPreviewAudioBuffer, startTime, audioBuffers } =
    useMediaContext();
  const [pauseOffset, setPauseOffset] = useState(0);
  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (e) => updatePlayheadDown(e),
    onDrag: (e) => updatePlayheadDrag(e),
  });

  useEffect(() => {
    if (previewAudioBuffer) {
      drawWaveform(previewAudioBuffer);
    } // eslint-disable-next-line
  }, [playhead, previewAudioBuffer]);

  useEffect(() => {
    if (!selectedFilePath) return;
    const buffer = audioBuffers && audioBuffers[selectedFilePath];
    if (buffer) {
      setPreviewAudioBuffer(buffer);
      drawWaveform(buffer);
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
      playerRef.current = new Tone.Player(buffer).toDestination();
    } else {
      setPreviewAudioBuffer(null);
    } // eslint-disable-next-line
  }, [selectedFilePath, audioBuffers, playerRef, setPreviewAudioBuffer]);

  useEffect(() => {
    let animationFrame = -1;
    if (isPlaying && previewAudioBuffer && startTime !== null) {
      const updatePlayhead = () => {
        const duration = previewAudioBuffer.duration;
        const currentTime = Tone.getContext().rawContext.currentTime;
        const elapsed = currentTime - startTime;
        setPlayhead(Math.min(elapsed / duration, 1));
        animationFrame = requestAnimationFrame(updatePlayhead);
      };
      updatePlayhead();
    }
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying, previewAudioBuffer, startTime, setPlayhead]);

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.stop();
    }
    setIsPlaying(false);
    setStartTime(null);
    setPauseOffset(0);
    setPlayhead(0);
  }, [selectedFilePath, playerRef, setIsPlaying, setPlayhead, setStartTime]);

  function handlePlayPause(newState = isPlaying) {
    if (!previewAudioBuffer || previewAudioBuffer.length === 0 || !playerRef.current) return;

    if (!newState) {
      playerRef.current.start(undefined, pauseOffset);
      setIsPlaying(true);
      setStartTime(Tone.getContext().rawContext.currentTime - pauseOffset);
      playerRef.current.onstop = () => {
        setIsPlaying(false);
        setStartTime(null);
        if (playhead >= playerRef.current.duration) {
          setPauseOffset(0);
          setPlayhead(0);
        }
      };
    } else {
      if (playerRef.current && startTime) {
        const elapsed = Tone.getContext().rawContext.currentTime - startTime;
        setPauseOffset(elapsed);
        playerRef.current.stop();
        if (elapsed >= previewAudioBuffer.duration) {
          setPauseOffset(0);
          setPlayhead(0);
        }
      }
      setIsPlaying(false);
      setStartTime(null);
    }
  }

  function getFraction(e: MouseEvent) {
    const canvas = previewCanvasRef.current;
    if (!canvas || !previewAudioBuffer) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(1, e.clientX - rect.left);
    return x / rect.width;
  }

  function updatePlayheadDown(e: MouseEvent) {
    const fraction = getFraction(e);
    if (!fraction) return;
    const duration = previewAudioBuffer.duration;
    setPauseOffset(fraction * duration);
    setPlayhead(fraction);
    if (isPlaying && playerRef.current) {
      playerRef.current.stop();
      setIsPlaying(false);
    }
  }

  function updatePlayheadDrag(e: MouseEvent) {
    const fraction = getFraction(e);
    if (!fraction) return;
    const duration = previewAudioBuffer.duration;
    setPauseOffset(fraction * duration);
    setPlayhead(fraction);
  }

  function drawWaveform(buffer: Tone.ToneAudioBuffer) {
    const canvas = previewCanvasRef.current;
    if (!canvas || !buffer) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    ctx.beginPath();
    for (let i = 0; i < width; i++) {
      const min = Math.min(...data.slice(i * step, (i + 1) * step));
      const max = Math.max(...data.slice(i * step, (i + 1) * step));
      ctx.moveTo(i, ((1 + min) * height) / 2);
      ctx.lineTo(i, ((1 + max) * height) / 2);
    }
    ctx.strokeStyle = "#2196f3";
    ctx.stroke();
    if (previewAudioBuffer) {
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      const x = playhead * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
      ctx.restore();
    }
  }
  return { handleMouseDown, handlePlayPause, drawWaveform };
}
