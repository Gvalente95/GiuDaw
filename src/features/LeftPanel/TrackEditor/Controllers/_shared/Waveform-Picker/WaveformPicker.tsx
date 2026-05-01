import type { ReactElement } from "react";
import "./style.css";
import { WAVEFORM_OPTIONS, WaveformOption } from "../../type";

const renderWaveformIcon = (waveform: WaveformOption): ReactElement => {
  if (waveform === "sine") {
    return (
      <svg className="wave-picker-icon" viewBox="0 0 36 16" aria-hidden="true" focusable="false">
        <path d="M2 8 C7 2, 13 2, 18 8 S29 14, 34 8" />
      </svg>
    );
  }

  if (waveform === "triangle") {
    return (
      <svg className="wave-picker-icon" viewBox="0 0 36 16" aria-hidden="true" focusable="false">
        <path d="M2 8 L10 3 L18 8 L26 13 L34 8" />
      </svg>
    );
  }

  if (waveform === "sawtooth") {
    return (
      <svg className="wave-picker-icon" viewBox="0 0 36 16" aria-hidden="true" focusable="false">
        <path d="M2 13 L18 3 L18 13 L34 3" />
      </svg>
    );
  }

  if (waveform === "pulse") {
    return (
      <svg className="wave-picker-icon" viewBox="0 0 36 16" aria-hidden="true" focusable="false">
        <path d="M2 13 L2 3 L10 3 L10 13 L34 13" />
      </svg>
    );
  }

  return (
    <svg className="wave-picker-icon" viewBox="0 0 36 16" aria-hidden="true" focusable="false">
      <path d="M2 13 L2 3 L18 3 L18 13 L34 13 L34 3" />
    </svg>
  );
};

export const WaveformPicker = ({ value, onChange }: { value: WaveformOption; onChange: (waveform: WaveformOption) => void }): ReactElement => {
  const isAnimated = true;
  return (
    <div className={`wave-picker`} role="group" aria-label="Waveform selector">
		  {WAVEFORM_OPTIONS.map((waveform) => {
        const isActive = value === waveform;
        return (
          <button
            key={waveform}
            type="button"
            className={`wave-picker-button wave-picker-button--${waveform} nodrag ${isActive ? "is-active" : ""} ${isActive && isAnimated ? "is-animating" : ""}`.trim()}
            onClick={() => onChange(waveform )}
            title={waveform}
            aria-label={`${waveform} waveform`}
            aria-pressed={isActive}
          >
            {renderWaveformIcon(waveform)}
          </button>
        );
      })}
    </div>
  );
};
