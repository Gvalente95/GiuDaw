import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { SegmentedOptionRow } from "../_shared/SegmentedOptions/SegmentedOptions";
import { Controller } from "../Controller";
import { GetRateIconImage } from "./rate";
import { ModuleControllerProps, RATE_OPTIONS, RateOption } from "../type";
import { RepeaterDataType } from "../type";

export function RepeaterControls({ track, onToggleState, module, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const [signatureBeatCount, setSignatureBeatCount] = useState(4);
  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [isRepeatPulse, setIsRepeatPulse] = useState(false);

  const data = module.data as RepeaterDataType;

  useEffect(() => {
    return () => {
      setSignatureBeatCount(4);
      setCurrentBeatIndex(0);
      setIsRepeatPulse(false);
    };
  }, []);
  return (
    <Controller name="Repeater" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <>
        <label>
          Rate
          <SegmentedOptionRow
            value={String(data.rate)}
            options={RATE_OPTIONS}
            onChange={(nextValue) => onChange({ ...data, rate: { ...data.rate, value: nextValue } })}
            renderOption={(option) => GetRateIconImage(option as RateOption)}
          />
        </label>

        <label>
          Beat
          <div className="repeater-beat-indicator" role="group" aria-label="Repeater beat indicator">
            {Array.from({ length: signatureBeatCount }, (_, index) => (
              <span
                key={`repeater-beat-${index}`}
                className={`repeater-beat-dot ${index === currentBeatIndex ? "is-current" : ""} ${index === currentBeatIndex && isRepeatPulse ? "is-pulse" : ""}`}
                aria-hidden="true"
              />
            ))}
          </div>
        </label>
      </>
    </Controller>
  );
}
