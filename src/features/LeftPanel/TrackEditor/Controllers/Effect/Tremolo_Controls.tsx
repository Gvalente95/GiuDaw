import { ReactElement } from "react";

import type { ModuleControllerProps, TremoloDataType } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function TremoloControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as TremoloDataType;

  return (
    <Controller name="Tremolo" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Tremolo parameters">
        <Knob label="Depth" knobId="effect-tremolo-depth" property={data.depth} onChange={(v) => onChange({ ...data, depth: { ...data.depth, value: v } })} />
        <Knob label="Frequency" knobId="effect-tremolo-frequency" property={data.frequency} onChange={(v) => onChange({ ...data, frequency: { ...data.frequency, value: v } })} />
        <Knob label="Wet" knobId="effect-tremolo-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
