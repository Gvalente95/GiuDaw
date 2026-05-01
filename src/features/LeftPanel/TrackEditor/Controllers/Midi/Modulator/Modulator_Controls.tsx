import type { ReactElement } from "react";
import { WaveformPicker } from "../../_shared/Waveform-Picker/WaveformPicker";
import { Controller } from "../../Controller";
import { ModulatorDataType, ModuleControllerProps } from "../../type";
import { ModulatorWaveScreen } from "./Modulator_WaveScreen";

import "./style.css";

export function ModulatorControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as ModulatorDataType;

  return (
    <Controller name="Modulator" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <>
        <label>
          Wave
          <WaveformPicker value={data.waveform.value} onChange={(nextWaveform) => onChange({ ...data, waveform: { ...data.waveform, value: nextWaveform } })} />
        </label>

        <ModulatorWaveScreen
          wave={data.waveform.value}
          rate={data.rate.value}
          depth={data.depth.value}
          onRateChange={(nextRate) => onChange({ ...data, rate: { ...data.rate, value: nextRate } })}
          onDepthChange={(nextDepth) => onChange({ ...data, depth: { ...data.depth, value: { ...data.depth, value: nextDepth } } })}
        />
      </>
    </Controller>
  );
}
