import type { ReactElement } from "react";
import type { ModuleControllerProps, PolysynthDataType } from "../type";

import { ADSREnvelopeEditor } from "../_shared/AdsrEnvelopeEditor/AdsrEnvelopeEditor";
import { Knob } from "../_shared/Knob/Knob";
import { WaveformPicker } from "../_shared/Waveform-Picker/WaveformPicker";
import { SegmentedOptionRow } from "../_shared/SegmentedOptions/SegmentedOptions";
import { Controller } from "../Controller";
import { POLYSYNTH_VOICE_OPTIONS } from "../type";

export function PolysynthControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const data = module.data as PolysynthDataType;

  return (
    <Controller name="Polysynth" module={module} onToggleState={onToggleState} track={track} onRemove={onRemove}>
      <>
        <label>
          Voice
          <SegmentedOptionRow value={data.voice.value} options={POLYSYNTH_VOICE_OPTIONS} onChange={(nextValue: any) => onChange({ ...data, voice: { ...data.voice, value: nextValue } })} />
        </label>

        <label>
          Wave
          <WaveformPicker value={data.waveform.value} onChange={(nextWaveform) => onChange({ ...data, waveform: { ...data.waveform, value: nextWaveform } })} />
        </label>

        <ADSREnvelopeEditor data={data.envelope} onChange={(patch) => onChange({ ...data, envelope: patch })} />

        <div className="knob-grid knob-grid--four" role="group" aria-label="PolySynth parameters">
          <Knob label="Voices" knobId="poly-chord-size" property={data.chordSize} onChange={(v) => onChange({ ...data, chordSize: { ...data.chordSize, value: v } })} digits={0} />
          <Knob label="Spread" knobId="poly-spread" property={data.spread} onChange={(v) => onChange({ ...data, spread: { ...data.spread, value: v } })} digits={0} />
          <Knob label="Poly Max" knobId="poly-max-polyphony" property={data.maxPolyphony} onChange={(v) => onChange({ ...data, maxPolyphony: { ...data.maxPolyphony, value: v } })} digits={0} />
          <Knob label="Detune" knobId="poly-detune" property={data.detune} onChange={(v) => onChange({ ...data, detune: { ...data.detune, value: v } })} digits={0} />
          <Knob label="Glide" knobId="poly-portamento" property={data.portamento} onChange={(v) => onChange({ ...data, portamento: { ...data.portamento, value: v } })} digits={3} />
        </div>
      </>
    </Controller>
  );
}
