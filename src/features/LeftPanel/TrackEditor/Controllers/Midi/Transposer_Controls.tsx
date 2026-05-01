import type { ReactElement } from "react";
import { Knob } from "../_shared/Knob/Knob";
import { Controller } from "../Controller";
import { ModuleControllerProps, TransposerDataType } from "../type";

export function TransposerControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as TransposerDataType;

  return (
    <Controller name="Transposer" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Transposer parameters">
        <Knob label="Semitones" knobId="transposer-semitones" property={data.semitones} onChange={(v) => onChange({ ...data, semitones: { ...data.semitones, value: v } })} digits={0} />
      </div>
    </Controller>
  );
}
