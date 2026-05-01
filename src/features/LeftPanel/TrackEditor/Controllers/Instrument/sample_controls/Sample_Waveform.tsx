import * as Tone from "tone";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

const WAVEFORM_PREVIEW_POINTS = 72;
const waveformCache = new Map<string, Float32Array>();
const durationCache = new Map<string, number>();

const buildPreviewWaveform = (channelData: Float32Array): Float32Array => {
  if (channelData.length === 0) return new Float32Array(WAVEFORM_PREVIEW_POINTS);

  const blockSize = Math.max(1, Math.floor(channelData.length / WAVEFORM_PREVIEW_POINTS));
  const points = new Float32Array(WAVEFORM_PREVIEW_POINTS);

  for (let pointIndex = 0; pointIndex < WAVEFORM_PREVIEW_POINTS; pointIndex += 1) {
    const start = pointIndex * blockSize;
    const end = Math.min(channelData.length, start + blockSize);
    let peak = 0;

    for (let sampleIndex = start; sampleIndex < end; sampleIndex += 1) {
      const sample = Math.abs(channelData[sampleIndex] ?? 0);
      if (sample > peak) peak = sample;
    }

    points[pointIndex] = peak;
  }

  return points;
};

const formatDuration = (seconds: number): string => {
  if (seconds < 1) return `${Math.round(seconds * 1000)}ms`;

  return `${seconds.toFixed(2)}s`;
};

type WaveformPoints = {
  l: Float32Array;
  r: Float32Array;
};

interface SampleWaveformPreviewProps {
  file: string;
  startOffset: number;
  endOffset: number;
  isPreviewPlaying: boolean;
  gain: number;
  pan: number;
  setIsPreviewPlaying: (value: boolean) => void;
  onStartOffsetChange: (value: number) => void;
  onEndOffsetChange: (value: number) => void;
  onRequestUpload: () => void;
  automatedParameterIds?: Set<string>;
}

export const SampleWaveformPreview = ({ file, startOffset, endOffset, gain, pan }: SampleWaveformPreviewProps): ReactElement => {
  const [waveformPoints, setWaveformPoints] = useState<WaveformPoints | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState<"start" | "end" | "region" | "playhead" | null>(null);
  const regionDragOriginRef = useRef<{ x: number; startOffset: number; endOffset: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  //   const animFrameRef = useRef<number>(0);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  useEffect(() => {
    const trimmed = file.trim();
    setPlaybackProgress((prev) => prev);
    if (!trimmed) {
      setWaveformPoints(null);
      setDuration(null);
      return;
    }

    const cached = waveformCache.get(trimmed);
    const cachedDuration = durationCache.get(trimmed);
    if (cached) {
      setWaveformPoints({ l: cached, r: cached });
      setDuration(cachedDuration ?? null);
      return;
    }

    let isDisposed = false;

    const loadWaveform = async () => {
      try {
        const response = await fetch(trimmed);
        if (!response.ok) {
          throw new Error(`Failed to load sample waveform: ${response.status}`);
        }

        const buffer = await response.arrayBuffer();
        const context = Tone.getContext().rawContext;
        const decoded = await context.decodeAudioData(buffer.slice(0));
        const channelData_left = decoded.numberOfChannels > 0 ? decoded.getChannelData(0) : new Float32Array(0);
        const channelData_Right = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : new Float32Array(0);

        const pointsLeft = buildPreviewWaveform(channelData_left);
        const pointsRight = buildPreviewWaveform(channelData_Right);

        waveformCache.set(trimmed, pointsLeft);
        durationCache.set(trimmed, decoded.duration);
        if (!isDisposed) {
          setWaveformPoints({ l: pointsLeft, r: pointsRight });
          setDuration(decoded.duration);
        }
      } catch {
        if (!isDisposed) {
          setWaveformPoints(null);
          setDuration(null);
        }
      }
    };

    void loadWaveform();

    return () => {
      isDisposed = true;
    };
  }, [file]);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent) => {
      if (!containerRef.current) return;

      //   onControlPointerDown(event);
      event.stopPropagation();
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const markerThreshold = 0.03;
      const distToStart = Math.abs(x - startOffset);
      const distToEnd = Math.abs(x - endOffset);

      if (distToStart > markerThreshold && distToEnd > markerThreshold && x > startOffset && x < endOffset) {
        setDragging("region");
        regionDragOriginRef.current = { x, startOffset, endOffset };
      } else {
        const target = distToStart <= distToEnd ? "start" : "end";
        setDragging(target);

        // if (target === "start") onStartOffsetChange(Math.min(x, endOffset - 0.01));
        // else onEndOffsetChange(Math.max(x, startOffset + 0.01));
      }

      (event.target as Element).setPointerCapture?.(event.pointerId);
    },
    [startOffset, endOffset],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent) => {
      if (!dragging || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));

      if (dragging === "region" && regionDragOriginRef.current) {
        const delta = x - regionDragOriginRef.current.x;
        const regionSize = regionDragOriginRef.current.endOffset - regionDragOriginRef.current.startOffset;
        let newStart = regionDragOriginRef.current.startOffset + delta;
        let newEnd = regionDragOriginRef.current.endOffset + delta;
        if (newStart < 0) {
          newStart = 0;
          newEnd = regionSize;
        }
        if (newEnd > 1) {
          newEnd = 1;
          newStart = 1 - regionSize;
        }
      } else if (dragging === "start") {
      } else {
      }
    },
    [dragging],
  );

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  const getCursorForPosition = useCallback(
    (event: React.PointerEvent): string => {
      if (dragging === "region") return "grabbing";
      if (dragging === "start" || dragging === "end") return "ew-resize";
      if (!containerRef.current) return "default";
      const rect = containerRef.current.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const markerThreshold = 0.03;
      const distToStart = Math.abs(x - startOffset);
      const distToEnd = Math.abs(x - endOffset);
      if (distToStart <= markerThreshold || distToEnd <= markerThreshold) return "ew-resize";
      if (x > startOffset && x < endOffset) return "grab";
      return "ew-resize";
    },
    [dragging, startOffset, endOffset],
  );

  if (!file.trim()) {
    return (
      <div className="sample-waveform sample-waveform--empty" onClick={() => {}} style={{ cursor: "pointer" }}>
        No sample selected
      </div>
    );
  }

  if (!waveformPoints || !waveformPoints.l || waveformPoints.l.length === 0) {
    return <div className="sample-waveform sample-waveform--empty">Loading waveform...</div>;
  }

  const polyline_leftChannel = Array.from(waveformPoints.l)
    .map((value, index) => {
      const x = (index / Math.max(1, waveformPoints.l.length - 1)) * 100;
      const y = 50 - Math.min(1, Math.max(0, value * gain * 2 * (waveformPoints.r.length ? -pan + 1 : 1))) * 44;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  const polyline_rightChannel = Array.from(waveformPoints.r)
    .map((value, index, arr) => {
      const revIndex = arr.length - 1 - index;
      const x = (revIndex / Math.max(1, arr.length - 1)) * 100;
      const y = 50 + Math.min(1, Math.max(0, arr[revIndex] * gain * 2 * (pan + 1))) * 44;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  const startX = startOffset * 100;
  const endX = endOffset * 100;

  let playheadX: number | null = null;
  if (playbackProgress !== null) playheadX = startX + playbackProgress * (endX - startX);

  return (
    <div
      ref={containerRef}
      className={`sample-waveform sample-waveform--interactive nodrag${dragging ? " sample-waveform--dragging" : ""}`}
      aria-label="Sample waveform preview"
      data-param-id="sampleUrl"
      onPointerDown={handlePointerDown}
      onPointerMove={(event) => {
        handlePointerMove(event);
        if (containerRef.current) {
          containerRef.current.style.cursor = getCursorForPosition(event);
        }
      }}
      onPointerUp={handlePointerUp}
    >
      <button
        type="button"
        className={`sample-waveform--play-button${isPreviewPlaying ? " is-playing" : ""}`}
        onPointerDown={() => {}}
        onMouseDown={() => {
          //   audioEngine.triggerSamplePreview(id);
          setIsPreviewPlaying(!isPreviewPlaying);
        }}
      >
        {isPreviewPlaying ? "█" : "▶"}
      </button>

      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {startX > 0 && <rect x="0" y="0" width={startX} height="100" className="sample-waveform-dim" />}
        {endX < 100 && <rect x={endX} y="0" width={100 - endX} height="100" className="sample-waveform-dim" />}

        <polygon className="sample-waveform-fill" points={waveformPoints.r ? `${polyline_leftChannel} ${polyline_rightChannel}` : polyline_leftChannel} />
        <polyline className="sample-waveform-line" points={waveformPoints.r ? `${polyline_leftChannel} ${polyline_rightChannel}` : polyline_leftChannel} />

        <line x1={startX} y1="0" x2={startX} y2="100" className="sample-waveform-marker sample-waveform-marker--start" />
        <line x1={endX} y1="0" x2={endX} y2="100" className="sample-waveform-marker sample-waveform-marker--end" />

        {playheadX !== null && <line x1={playheadX} y1="0" x2={playheadX} y2="100" className="sample-waveform-playhead" />}
      </svg>
      {duration !== null && <span className="sample-waveform-duration">{formatDuration(duration)}</span>}
    </div>
  );
};
