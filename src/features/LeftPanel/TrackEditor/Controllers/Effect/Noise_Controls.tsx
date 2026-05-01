import { ReactElement } from "react";

import type { ModuleControllerProps, NoiseDataType } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

import "../style/_index.css";

export function NoiseControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as NoiseDataType;

  return (
    <Controller name="Noise" module={module} track={track} onToggleState={onToggleState} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Noise parameters">
        <Knob label="Rate" knobId="effect-noise-rate" property={data.rate} onChange={(v) => onChange({ ...data, rate: { ...data.rate, value: v } })} />
        <Knob label="Fade In" knobId="effect-noise-fade-in" property={data.fadeIn} onChange={(v) => onChange({ ...data, depth: { ...data.fadeIn, value: v } })} />
        <Knob label="Fade Out" knobId="effect-noise-fade-out" property={data.fadeOut} onChange={(v) => onChange({ ...data, wet: { ...data.fadeOut, value: v } })} />
      </div>
    </Controller>
  );
}
