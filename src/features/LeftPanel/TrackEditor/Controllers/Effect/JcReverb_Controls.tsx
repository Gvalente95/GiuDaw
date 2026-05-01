import { ReactElement } from "react";

import type { JCReverbDataType, ModuleControllerProps } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function JcReverbControls({ track, module, onChange, onRemove, onToggleState }: ModuleControllerProps): ReactElement {
  const data = module.data as JCReverbDataType;
  return (
    <Controller name="JcReverb" module={module} track={track} onToggleState={() => onToggleState} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Reverb parameters">
        <Knob label="Size" knobId="effect-reverb-room-size" property={data.roomSize} onChange={(v) => onChange({ ...data, roomSize: { ...data.roomSize, value: v } })} />
        <Knob label="Wet" knobId="effect-reverb-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
