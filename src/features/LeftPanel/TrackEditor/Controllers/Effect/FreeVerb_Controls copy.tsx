import { ReactElement } from "react";

import type { FreeverbDataType, ModuleControllerProps } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function FreeVerbControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as FreeverbDataType;
  return (
    <Controller name="FreeVerb" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Reverb parameters">
        <Knob label="Size" knobId="effect-reverb-room-size" property={data.roomSize} onChange={(v) => onChange({ ...data, roomSize: { ...data.roomSize, value: v } })} />
        <Knob label="Damp" knobId="effect-reverb-dampening" property={data.dampening} onChange={(v) => onChange({ ...data, dampening: { ...data.dampening, value: v } })} />
        <Knob label="Wet" knobId="effect-reverb-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
