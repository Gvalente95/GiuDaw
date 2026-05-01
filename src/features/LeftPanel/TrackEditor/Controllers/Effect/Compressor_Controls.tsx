import { ReactElement } from "react";

import type { CompressorDataType, ModuleControllerProps } from "../type";

import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";

export function CompressorControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as CompressorDataType;

  return (
    <Controller name="Compressor" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Compressor parameters">
        <Knob label="Threshold" knobId="effect-compressor-threshold" property={data.threshold} onChange={(v) => onChange({ ...data, threshold: { ...data.threshold, value: v } })} digits={0} />
        <Knob label="Ratio" knobId="effect-compressor-ratio" property={data.ratio} onChange={(v) => onChange({ ...data, ratio: { ...data.ratio, value: v } })} digits={1} />
      </div>
    </Controller>
  );
}
