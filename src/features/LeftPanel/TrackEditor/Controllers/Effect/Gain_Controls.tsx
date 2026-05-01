import { ReactElement } from "react";

import type { GainDataType, ModuleControllerProps } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function GainControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as GainDataType;

  return (
    <Controller name="Gain" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Gain parameters">
        <Knob label="Level" knobId="effect-gain" property={data.gain} onChange={(v) => onChange({ ...data, gain: { ...data.gain, value: v } })} digits={1} />
      </div>
    </Controller>
  );
}
