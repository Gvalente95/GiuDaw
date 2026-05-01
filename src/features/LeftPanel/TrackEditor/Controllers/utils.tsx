import type { GlobalContextMerged } from "contexts/_index";
import type { ReactElement } from "react";
import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleFx } from "models/track/module/type";
import type { controlLabelType, fxLabelType, instrumentLabelType, midiTransformerLabelType } from "./type";

import { ChorusControls } from "./Effect/Chorus_Controls";
import { TremoloControls } from "./Effect/Tremolo_Controls";
import { RepeaterControls } from "./Midi/Repeater_Controls";
import { ModulatorControls } from "./Midi/Modulator/Modulator_Controls";
import { TransposerControls } from "./Midi/Transposer_Controls";
import { ArpeggiatorControls } from "./Midi/Arpeggiator_Controls";
import { MonosynthControls } from "./Instrument/MonoSynth_Controls";
import { PolysynthControls } from "./Instrument/Polysynth_Controls";
import { CompressorControls } from "./Effect/Compressor_Controls";
import { DistortionControls } from "./Effect/Distortion_Controls";
import { DelayControls } from "./Effect/Delay_Controls";
import { FilterControls } from "./Effect/Filter_Controls/Filter_Controls";
import { ControllerCategory, PackageSlotUnionType } from "./type";

import { clearTrackModuleAtId, updateModule } from "models/track/module/utils/_index";

import { ReverbControls } from "./Effect/Reverb_Controls";
import { GainControls } from "./Effect/Gain_Controls";
import { SampleControls } from "./Instrument/sample_controls/Sample_Controls";
import { onToggleFxModuleState, reroutePlayerFxChain, updatePlayerFxModule } from "models/track/player/effect/update_fx";
import { getTrackPlayer } from "models/track/player/get";
import { removeToneFxFromChain } from "models/track/player/effect/remove_fx";
import { NoiseControls } from "./Effect/Noise_Controls";
import { PhaserControls } from "./Effect/Phaser_Controls";
import { JcReverbControls } from "./Effect/JcReverb_Controls";
import { FreeVerbControls } from "./Effect/FreeVerb_Controls copy";

const BUGGED_NODES = ["noise", "freeverb"];

const fxMap: Record<fxLabelType, React.ComponentType<any>> = {
  chorus: ChorusControls,
  tremolo: TremoloControls,
  filter: FilterControls,
  distortion: DistortionControls,
  compressor: CompressorControls,
  noise: NoiseControls,
  phaser: PhaserControls,
  delay: DelayControls,
  reverb: ReverbControls,
  jcreverb: JcReverbControls,
  freeverb: FreeVerbControls,
  gain: GainControls,
};

const midiTransformerMap: Record<midiTransformerLabelType, React.ComponentType<any>> = {
  repeater: RepeaterControls,
  modulator: ModulatorControls,
  transposer: TransposerControls,
  arpeggiator: ArpeggiatorControls,
};
const instrumentTransformerMap: Record<instrumentLabelType, React.ComponentType<any>> = {
  "mono-synth": MonosynthControls,
  sampler: SampleControls,
  "poly-synth": PolysynthControls,
};

const controlsMap: Record<string, React.ComponentType<any>> = {
  ...midiTransformerMap,
  ...instrumentTransformerMap,
  ...fxMap,
};

export const ControllerTypeToControllerCategory: Record<controlLabelType, ControllerCategory> = {
  repeater: "midi-transformer",
  modulator: "midi-transformer",
  transposer: "midi-transformer",
  arpeggiator: "midi-transformer",
  "mono-synth": "instrument",
  "poly-synth": "instrument",
  sampler: "instrument",
  chorus: "fx",
  tremolo: "fx",
  noise: "fx",
  filter: "fx",
  distortion: "fx",
  compressor: "fx",
  phaser: "fx",
  delay: "fx",
  reverb: "fx",
  jcreverb: "fx",
  freeverb: "fx",
  gain: "fx",
};

const debounceTimers: Record<string, number> = {};

const updateRuntimeEffect = (track: Track, module: TrackModule, slot: any, ctx: GlobalContextMerged, newData: any) => {
  const player = getTrackPlayer(track.id, ctx.trackPlayersRef);
  const newModule = { ...module, data: newData };
  const key = `${track.id}-${slot.idx}`;
  if (debounceTimers[key]) clearTimeout(debounceTimers[key]);
  debounceTimers[key] = setTimeout(() => {
    if (player) updatePlayerFxModule(track, newModule as TrackModuleFx, player, ctx);
  }, 50) as unknown as number;
};

const updateRuntime = (track: Track, module: TrackModule, slot: any, ctx: GlobalContextMerged, newData: any) => {
  updateModule({ type: slot.type as any, slotIdx: slot.idx, id: module.id, label: module.label, data: newData }, track, slot, ctx);
  if (ctx.isPaused) return;
  if (slot.type === "fx") updateRuntimeEffect(track, module, slot, ctx, newData);
};

export const GetControllersComponents = (track: Track, packages: PackageSlotUnionType[], ctx: GlobalContextMerged): (ReactElement | null)[] => {
  return packages.map((data) => {
    let module = data.module;
    let label = module.label;
    let slot = data.slot;
    const ControlComponent = controlsMap[label];
    return ControlComponent ? (
      <div style={{ marginTop: "20px", zIndex: 2 }}>
        <ControlComponent
          track={track}
          module={module}
          onRemove={() => {
            clearTrackModuleAtId(track, module.id, ctx);
            removeToneFxFromChain(module.id, track, ctx);
          }}
          onToggleState={(newState: boolean) => {
            module.disabled = newState;
            if (module.type === "fx") onToggleFxModuleState(track, module, ctx);
          }}
          onChange={(d: any) => updateRuntime(track, module, slot, ctx, d)}
        />
      </div>
    ) : null;
  });
};
