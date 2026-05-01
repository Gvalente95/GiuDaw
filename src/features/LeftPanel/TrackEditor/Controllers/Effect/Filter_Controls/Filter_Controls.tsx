import { ReactElement } from "react";

import type { FilterDataType, ModuleControllerProps } from "../../type";

import { Knob } from "../../_shared/Knob/Knob";
import { Controller } from "../../Controller";
import { FilterControlsDisplay } from "./Filter_Screen";

export function indexToRoloffValue(index: number): number {
  return index === 0 ? -12 : index === 1 ? -24 : index === 2 ? -48 : -96;
}
function indexToRoloffLabel(index: number): string {
  return String(indexToRoloffValue(index)) + "db";
}

export function FilterControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as FilterDataType;

  return (
    <Controller name="Filter" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <div className="knob-grid" role="group" aria-label="Filter parameters">
        <FilterControlsDisplay module={module} onChange={onChange} />

        <Knob label="Frequency" knobId="effect-filter-frequency" property={data.frequency} onChange={(v) => onChange({ ...data, frequency: { ...data.frequency, value: v } })} digits={0} />
        <Knob
          label="Roloff"
          knobId="effect-filter-roloff"
          renderOption={(option) => indexToRoloffLabel(option)}
          property={data.roloff}
          onChange={(v) => onChange({ ...data, roloff: { ...data.roloff, value: v } })}
          digits={1}
        />
      </div>
    </Controller>
  );
}
