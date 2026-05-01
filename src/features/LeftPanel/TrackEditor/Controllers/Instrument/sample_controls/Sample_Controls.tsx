import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { SampleWaveformPreview } from "./Sample_Waveform";
import { Knob } from "../../_shared/Knob/Knob";
import { SegmentedOptionRow } from "../../_shared/SegmentedOptions/SegmentedOptions";

import noteDoubleIcon from "assets/img/notes/double.svg";
import noteHalfIcon from "assets/img/notes/half.svg";
import noteSingleIcon from "assets/img/notes/note.svg";
import noteQuarterIcon from "assets/img/notes/quarter.svg";
import noteRondeIcon from "assets/img/notes/ronde.svg";
import noteTripleIcon from "assets/img/notes/triple.svg";
import noteWholeIcon from "assets/img/notes/white.svg";
import noteEighthIcon from "assets/img/notes/eigth.svg";

import { ModuleControllerProps, RATE_OPTIONS, SamplerDataType } from "../../type";
import { useGlobalContextMerged } from "contexts/_index";
import { Controller } from "../../Controller";

const SAMPLE_RATE_OPTIONS: readonly string[] = ["off", ...RATE_OPTIONS];

const getSampleRateIconSrc = (rate: string): string => {
  if (rate === "1n") return noteRondeIcon;
  if (rate === "2n") return noteWholeIcon;
  if (rate === "4n") return noteSingleIcon;
  if (rate === "8n") return noteHalfIcon;
  if (rate === "4t") return noteTripleIcon;
  if (rate === "16n") return noteQuarterIcon;
  if (rate === "32n") return noteEighthIcon;
  return noteDoubleIcon;
};

const toSampleRateLabel = (rate: string): string => {
  if (rate === "off") return "Off";
  if (rate === "1n") return "Ronde (1 repeat per period)";
  if (rate === "2n") return "Blanche (2 repeats per period)";
  if (rate === "4n") return "Noire (1 repeat per beat)";
  if (rate === "8n") return "Half (2 repeats per beat)";
  if (rate === "4t") return "Triple (3 repeats per beat)";
  if (rate === "16n") return "Quarter (4 repeats per beat)";
  if (rate === "32n") return "Eighth (8 repeats per beat)";
  return rate;
};

const STEPS_PER_BEAT: Record<string, number> = {
  ronde: 0.25,
  blanche: 0.5,
  noire: 1,
  half: 2,
  triple: 3,
  quarter: 4,
  eight: 8,
};

const normalizeTriggerPattern = (rawPattern: unknown, fallbackLength = 4): Array<{ active: boolean }> => {
  if (Array.isArray(rawPattern)) {
    const normalized = rawPattern
      .map((entry) => {
        if (!entry || typeof entry !== "object") {
          return null;
        }
        return { active: "active" in entry ? Boolean((entry as { active?: unknown }).active) : true };
      })
      .filter((entry): entry is { active: boolean } => entry !== null)
      .slice(0, 16);
    if (normalized.length > 0) {
      return normalized;
    }
  }
  return Array.from({ length: Math.max(1, Math.min(16, fallbackLength)) }, () => ({ active: true }));
};

const UPLOAD_SENTINEL = "__upload__";

export function SampleControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const ctx = useGlobalContextMerged();
  const files = ctx.files;
  const data = module.data as SamplerDataType;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loopMode = data.loopMode ?? "off";
  const isLooping = loopMode.value !== "off";
  const triggerPattern = normalizeTriggerPattern((data as unknown as { triggerPattern?: unknown }).triggerPattern, 4);
  const spb = STEPS_PER_BEAT[loopMode.value] ?? 1;
  const stepsPerBar = spb >= 1 ? spb * 4 : 0;
  const stepsPerBeat = spb >= 1 ? spb : 0;
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  useEffect(() => {
    setCurrentStepIndex(0);
  }, []);

  return (
    <Controller module={module} track={track} onToggleState={onToggleState} name="Sampler" onRemove={() => onRemove()}>
      <>
        <input ref={fileInputRef} type="file" accept=".wav,.mp3,.ogg,.flac,.m4a" style={{ display: "none" }} onChange={() => {}} />
        <select
          className="nodrag sample-library-select"
          value={files.some((file) => file === data.file) ? data.file : ""}
          onChange={(event) => {
            if (event.target.value === UPLOAD_SENTINEL) {
              return;
            }
          }}
        >
          {(files.length === 0 || !data.file) && (
            <option value="" disabled>
              Select sample...
            </option>
          )}

          <option value={UPLOAD_SENTINEL}>Upload...</option>
        </select>

        {data.file && (
          <>
            <SampleWaveformPreview
              file={data.file}
              startOffset={data.startOffset.value ?? 0}
              endOffset={data.endOffset.value ?? 1}
              isPreviewPlaying={isPreviewPlaying}
              setIsPreviewPlaying={setIsPreviewPlaying}
              onStartOffsetChange={() => {}}
              onEndOffsetChange={() => {}}
              gain={track.gain}
              pan={track.pan}
              onRequestUpload={() => {}}
            />
            <div className="sample-knobs-row">
              <Knob label="Gain" knobId="sample-gain" property={data.gain} onChange={(v) => onChange({ ...data, gain: { ...data.gain, value: v } })} />
              <Knob label="Pitch" knobId="sample-pitch" property={data.pitch} onChange={(v) => onChange({ ...data, pitch: { ...data.pitch, value: v } })} digits={0} />
            </div>
            <label>
              Loop
              <SegmentedOptionRow
                value={loopMode.value}
                options={SAMPLE_RATE_OPTIONS}
                onChange={(nextValue) => onChange({ ...data, loopMode: { ...data.loopMode, value: { ...data.loopMode, value: nextValue } } })}
                optionToLabel={(option) => toSampleRateLabel(option)}
                renderOption={(option) => (option === "off" ? <span></span> : <img className="arp-rate-icon" src={getSampleRateIconSrc(option)} alt={toSampleRateLabel(option)} />)}
              />
            </label>
            {isLooping && (
              <div className="sample-knobs-row">
                <Knob label="Swing" knobId="sample-swing" property={data.loopSwing} onChange={(v) => onChange({ ...data, loopSwing: { ...data.loopSwing, value: v } })} digits={2} />
                <Knob label="Drift" knobId="sample-drift" property={data.loopDrift} onChange={(v) => onChange({ ...data, loopDrift: { ...data.loopDrift, value: v } })} digits={2} />
              </div>
            )}
            {isLooping && (
              <div className="sample-trigger-steps">
                <span className="sample-trigger-label">Step</span>
                <div className="sample-trigger-grid-wrap">
                  <div className="arp-step-grid-adjust nodrag">
                    <button
                      type="button"
                      className="arp-step-adjust-btn"
                      aria-label="Remove trigger step"
                      data-tip={`Remove step (${triggerPattern.length})`}
                      disabled={triggerPattern.length <= 1}
                      onPointerDown={(event) => {
                        event.stopPropagation();
                      }}
                      onClick={() => {
                        if (triggerPattern.length > 1) onChange({ ...data });
                      }}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="arp-step-adjust-btn"
                      aria-label="Add trigger step"
                      data-tip={`Add step (${triggerPattern.length})`}
                      disabled={triggerPattern.length >= 16}
                      onPointerDown={(event) => {
                        event.stopPropagation();
                      }}
                      onClick={() => {
                        if (triggerPattern.length < 16) {
                          if (triggerPattern.length > 1) onChange({ ...data });
                        }
                      }}
                    >
                      +
                    </button>
                  </div>
                  <div
                    className={`sample-trigger-grid`}
                    role="group"
                    aria-label="Trigger step pattern"
                    style={{ gridTemplateColumns: `repeat(${triggerPattern.length}, minmax(0, 1fr))` }}
                    data-param-id="triggerPattern"
                  >
                    {triggerPattern.map((step, index) => (
                      <button
                        key={`trigger-step-${index}`}
                        type="button"
                        className={`nodrag sample-trigger-cell ${step.active ? "is-active" : "is-inactive"} ${currentStepIndex === index ? "is-current" : ""} ${stepsPerBar > 0 && index % stepsPerBar === 0 ? "is-bar" : stepsPerBeat > 0 && index % stepsPerBeat === 0 ? "is-beat" : ""}`}
                        data-tip={`Step ${index + 1} • ${step.active ? "On" : "Off"}`}
                        onClick={() => {
                          //   const next = triggerPattern.map((entry, entryIndex) => (entryIndex === index ? { ...entry, active: !entry.active } : entry));
                          //   if (triggerPattern.length > 1) onChange({ ...data });
                        }}
                      >
                        <span className={`sample-trigger-fill ${step.active ? "is-on" : ""}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </>
    </Controller>
  );
}
