import { ReactElement } from "react";

import type { DistortionDataType, ModuleControllerProps } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function DistortionControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as DistortionDataType;

  return (
    <Controller name="distortion" module={module}onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Distortion parameters">
        <Knob label="Distortion" knobId="effect-drive-distortion" property={data.distortion} onChange={(v) => onChange({ ...data, distortion: { ...data.distortion, value: v } })} />
        <Knob label="Wet" knobId="effect-drive-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
