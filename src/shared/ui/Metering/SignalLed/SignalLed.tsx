import { useState, useRef, useEffect } from "react";
import { usePlaybackContext } from "contexts/Playback_Context";

import "./SignalLed.css";
import { getTrackPlayer } from "models/track/player/get";

interface SignalLedProps {
  trackId: number;
}

export function SignalLed({ trackId }: SignalLedProps) {
  const { trackPlayersRef } = usePlaybackContext();
  const [signalState, setSignalState] = useState({ isActive: false, level: 0 });
  const rafRef = useRef<number>(0);
  const trackPlayer = getTrackPlayer(trackId, trackPlayersRef);

  const meter = trackPlayer?.meterNode;
  useEffect(() => {
    function updateSignalState() {
      let peakDb = -Infinity;

      const value = meter?.getValue();
      if (Array.isArray(value)) {
        for (const channelValue of value) {
          if (typeof channelValue === "number") peakDb = Math.max(peakDb, channelValue);
        }
      } else if (typeof value === "number") {
        peakDb = Math.max(peakDb, value);
      }

      const nextIsActive = Number.isFinite(peakDb) && peakDb > -80;
      const minDb = -60;
      const maxDb = 0;
      const normalized = Number.isFinite(peakDb) ? Math.min(1, Math.max(0, (peakDb - minDb) / (maxDb - minDb))) : 0;

      setSignalState((prev) => {
        if (prev.isActive === nextIsActive && Math.abs(prev.level - normalized) < 0.02) return prev;
        return { isActive: nextIsActive, level: normalized };
      });
      rafRef.current = requestAnimationFrame(updateSignalState);
    }

    rafRef.current = requestAnimationFrame(updateSignalState);
    return () => cancelAnimationFrame(rafRef.current);
  }, [meter]);

  const hue = 120 - signalState.level * 120;
  const glow = 0.2 + signalState.level * 0.6;

  return (
    <div
      className={`signal-led ${signalState.isActive ? "signal-led--active" : "signal-led--inactive"}`}
      style={{
        ["--signal-led-hue" as any]: `${hue}`,
        ["--signal-led-glow" as any]: `${glow}`,
      }}
    />
  );
}

export default SignalLed;
