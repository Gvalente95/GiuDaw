import { useVuMeterLevelUpdater } from "./useVuMeterHooks";
import { usePlaybackContext } from "contexts/Playback_Context";

import "./style.css";
import { clamp } from "utils";
import { getTrackPlayer } from "models/track/player/get";

interface VuMeterProps {
  trackId: number;
  height?: number;
}
export function VuMeter({ trackId, height = 40 }: VuMeterProps) {
  const { trackPlayersRef } = usePlaybackContext();

  const trackPlayer = getTrackPlayer(trackId, trackPlayersRef);
  const { levels, resetTruePeak } = useVuMeterLevelUpdater(trackPlayer?.meterNode);
  const minDb = -46;
  const maxDb = 0;
  const marginTopFactor = 0.15;
  const vuHeight = height * (1 - marginTopFactor);
  const vuTop = height * (marginTopFactor / 2);

  const barStyle = (db: number): React.CSSProperties => {
    const factor = clamp((db - minDb) / (maxDb - minDb), 0, 1);
    var percent = 100 - 100 * factor;
    return {
      height: vuHeight,
      background: `linear-gradient(to bottom, #222 0%, #222 ${percent}%, rgba(255, 0, 0, 0) ${percent}%`,
    };
  };

  function getPeakStyle(db: number): React.CSSProperties {
    const factor = clamp((db - minDb) / (maxDb - minDb), 0, 1);
    const top = vuHeight * (1 - factor);
    var percent = 100 * factor;
    const background = percent > 100 ? "red" : percent > 85 ? "orange" : "rgb(82, 195, 82)";
    return { top, background };
  }

  function getTruePeakLabelStyle(): React.CSSProperties {
    if (!levels.truePeak) return {};
    const factor = clamp((levels.truePeak - minDb) / (maxDb - minDb), 0, 1);
    var percent = 100 * factor;
    const color = percent > 100 ? "red" : percent > 85 ? "orange" : "rgb(82, 195, 82)";
    return { color };
  }

  const stepLineAmount = 30;
  const bigEvery = 3;
  const stepGap = vuHeight / stepLineAmount;

  return (
    <div className="ui-vu-meter" style={{ height }}>
      <div onClick={() => resetTruePeak()} style={getTruePeakLabelStyle()} className={`ui-vu-meter__peak-button${levels.truePeak === null ? "--empty" : ""}`}>
        {levels.truePeak && isFinite(levels.truePeak) ? String(levels.truePeak) : null}
      </div>
      <div className="ui-vu-meter__bar" style={{ height: vuHeight, top: vuTop }}>
        <div className="ui-vu-meter__bar--filled-container"></div>
        <div className="ui-vu-meter__bar--filled" style={barStyle(levels.left)} title={`L: ${Number.isFinite(levels.left) ? levels.left.toFixed(1) : "-∞"} dB`}></div>
        <div className="ui-vu-meter__peak-l" style={getPeakStyle(levels.peakL)}></div>
      </div>

      <div className="ui-vu-meter__bar" style={{ height: vuHeight, top: vuTop }}>
        <div className="ui-vu-meter__bar--filled-container"></div>
        <div className="ui-vu-meter__bar--filled" style={barStyle(levels.right)} title={`R: ${Number.isFinite(levels.right) ? levels.right.toFixed(1) : "-∞"} dB`}></div>
        <div className="ui-vu-meter__peak-r" style={getPeakStyle(levels.peakR)}></div>
      </div>
      <div className="ui-vu-meter__step-line--container" style={{ height: vuHeight }}>
        {Array.from({ length: stepLineAmount }, (_, i) => {
          const y = i * stepGap;
          const dbValue = (maxDb - minDb) * (1 - y / vuHeight) + minDb;
          const label = String(dbValue.toFixed(0)).padStart(3, " ");
          return (
            <div className={`ui-vu-meter__step-line${i % bigEvery === 0 ? "--value" : ""}`} style={{ top: y }} key={i}>
              {i % bigEvery === 0 && <div className="ui-vu-meter__step-line--label">{label}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default VuMeter;
