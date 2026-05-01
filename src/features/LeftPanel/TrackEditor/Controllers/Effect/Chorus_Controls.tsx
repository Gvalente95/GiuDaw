import { ReactElement } from "react";

import type { ChorusDataType, ModuleControllerProps } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

import "../style/_index.css";

export function ChorusControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as ChorusDataType;

  return (
    <Controller name="chorus" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Chorus parameters">
        <Knob label="Rate" knobId="effect-chorus-frequency" property={data.frequency} onChange={(v) => onChange({ ...data, frequency: { ...data.frequency, value: v } })} />
        <Knob label="Depth" knobId="effect-chorus-depth" property={data.depth} onChange={(v) => onChange({ ...data, depth: { ...data.depth, value: v } })} />
        <Knob label="Wet" knobId="effect-chorus-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
