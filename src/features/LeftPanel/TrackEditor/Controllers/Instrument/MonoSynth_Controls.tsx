import type { ReactElement } from "react";
import type { ModuleControllerProps, MonoSynthDataType } from "../type";

import { ADSREnvelopeEditor } from "../_shared/AdsrEnvelopeEditor/AdsrEnvelopeEditor";
import { Knob } from "../_shared/Knob/Knob";
import { SegmentedOptionRow } from "../_shared/SegmentedOptions/SegmentedOptions";
import { WaveformPicker } from "../_shared/Waveform-Picker/WaveformPicker";
import { Controller } from "../Controller";
import { MONOSYNTH_VOICE_OPTIONS } from "../type";

export function MonosynthControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as MonoSynthDataType;

  return (
    <Controller name="MonoSynth" module={module} onToggleState={onToggleState} track={track} onRemove={() => onRemove()}>
      <>
        <label>
          Voice
          <SegmentedOptionRow value={data.voice.value} options={MONOSYNTH_VOICE_OPTIONS} onChange={(nextValue: any) => onChange({ ...data, voice: { ...data.voice, value: nextValue } })} />
        </label>

        <label>
          Wave
          <WaveformPicker value={data.waveform.value} onChange={(nextWaveform) => onChange({ ...data, waveform: { ...data.waveform, value: nextWaveform } })} />
        </label>

        <label>
          Envelope
          <ADSREnvelopeEditor data={data.envelope} onChange={(patch) => onChange({ ...data, envelope: patch })} />
        </label>

        <div className="knob-grid" role="group" aria-label="MonoSynth parameters">
          <Knob label="Detune" knobId="mono-detune" property={data.detune} onChange={(v) => onChange({ ...data, detune: { ...data.detune, value: v } })} digits={0} />
          <Knob label="Glide" knobId="mono-portamento" property={data.portamento} onChange={(v) => onChange({ ...data, portamento: { ...data.portamento, value: v } })} digits={3} />
        </div>
      </>
    </Controller>
  );
}
