import { ReactElement } from "react";

import type { DelayDataType, ModuleControllerProps, RateOption } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";
import { SegmentedOptionRow } from "../_shared/SegmentedOptions/SegmentedOptions";
import { GetRateIconImage } from "../Midi/rate";

export function DelayControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as DelayDataType;

  return (
    <Controller name="delay" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <>
        <label>
          Rate
          <SegmentedOptionRow
            value={data.delayTime.value}
            options={data.delayTime.alternatives}
            onChange={(nextValue) => onChange({ ...data, delayTime: { ...data.delayTime, value: nextValue } })}
            renderOption={(option) => GetRateIconImage(option as RateOption)}
          />
        </label>
        <div className="knob-grid" role="group" aria-label="Delay parameters">
          <Knob label="Feedback" knobId="effect-feedback" property={data.feedback} onChange={(v) => onChange({ ...data, feedback: { ...data.feedback, value: v } })} />
          <Knob label="Wet" knobId="effect-delay-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
        </div>
      </>
    </Controller>
  );
}
