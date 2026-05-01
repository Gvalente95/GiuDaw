import { ReactElement } from "react";

import type { ModuleControllerProps, ReverbDataType } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function ReverbControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as ReverbDataType;
  return (
    <Controller name="Reverb" module={module} track={track} onToggleState={onToggleState} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Reverb parameters">
        <Knob label="Decay" knobId="effect-reverb-decay" property={data.decay} onChange={(v) => onChange({ ...data, decay: { ...data.decay, value: v } })} />
        <Knob label="Pre-delay" knobId="effect-reverb-predelay" property={data.preDelay} onChange={(v) => onChange({ ...data, preDelay: { ...data.preDelay, value: v } })} />
        <Knob label="Wet" knobId="effect-reverb-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
