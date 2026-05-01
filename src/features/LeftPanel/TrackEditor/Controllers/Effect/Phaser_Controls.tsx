import { ReactElement } from "react";

import type { ModuleControllerProps, PhaserDataType } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function PhaserControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as PhaserDataType;

  return (
    <Controller name="Phaser" module={module} track={track} onToggleState={onToggleState} onRemove={onRemove}>
      <div className="knob-grid knob-grid--four" role="group" aria-label="Phaser parameters">
        <Knob label="Rate" knobId="effect-phaser-frequency" property={data.frequency} onChange={(v) => onChange({ ...data, frequency: { ...data.frequency, value: v } })} />
        <Knob label="Octaves" knobId="effect-phaser-octaves" property={data.octaves} onChange={(v) => onChange({ ...data, octaves: { ...data.octaves, value: v } })} digits={1} />
        <Knob label="Base Freq" knobId="effect-phaser-base" property={data.rate} onChange={(v) => onChange({ ...data, rate: { ...data.rate, value: v } })} digits={0} />
        <Knob label="Wet" knobId="effect-phaser-wet" property={data.wet} onChange={(v) => onChange({ ...data, wet: { ...data.wet, value: v } })} />
      </div>
    </Controller>
  );
}
