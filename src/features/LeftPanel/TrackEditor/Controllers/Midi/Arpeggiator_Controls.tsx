import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { Knob } from "../_shared/Knob/Knob";
import { GetRateIconImage } from "./rate";
import { SegmentedOptionRow } from "../_shared/SegmentedOptions/SegmentedOptions";
import { Controller } from "../Controller";
import { ARP_PATTERN_OPTIONS, ArpDataType, ArpPatternOption, ModuleControllerProps, RATE_OPTIONS, RateOption } from "../type";

const normalizeArpStepPattern = (rawPattern: unknown, fallbackLength = 8): Array<{ active: boolean; velocity: number }> => {
  if (Array.isArray(rawPattern)) {
    const normalized = rawPattern
      .map((entry) => {
        if (!entry || typeof entry !== "object") {
          return null;
        }

        const active = "active" in entry ? Boolean((entry as { active?: unknown }).active) : true;
        const velocityValue = "velocity" in entry ? Number((entry as { velocity?: unknown }).velocity) : 1;
        const velocity = Number.isFinite(velocityValue) ? Math.max(0, Math.min(1, velocityValue)) : 1;
        return {
          active,
          velocity,
        };
      })
      .filter((entry): entry is { active: boolean; velocity: number } => entry !== null)
      .slice(0, 16);

    if (normalized.length > 0) {
      return normalized;
    }

    if (rawPattern.length > 0 && typeof rawPattern[0] === "number") {
      return rawPattern.slice(0, 16).map(() => ({ active: true, velocity: 1 }));
    }
  }

  return Array.from({ length: Math.max(1, Math.min(16, fallbackLength)) }, () => ({ active: true, velocity: 1 }));
};

const renderArpPatternIcon = (pattern: "up" | "down" | "upDown" | "random"): ReactElement => {
  if (pattern === "up") {
    return (
      <svg className="segmented-options-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M8 13 V4" />
        <path d="M5 7 L8 4 L11 7" />
      </svg>
    );
  }

  if (pattern === "down") {
    return (
      <svg className="segmented-options-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M8 3 V12" />
        <path d="M5 9 L8 12 L11 9" />
      </svg>
    );
  }

  if (pattern === "upDown") {
    return (
      <svg className="segmented-options-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M6 12 V4" />
        <path d="M4 6 L6 4 L8 6" />
        <path d="M10 4 V12" />
        <path d="M8 10 L10 12 L12 10" />
      </svg>
    );
  }

  return (
    <svg className="segmented-options-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 12 C5 9, 7 10, 8 8 C9 6, 11 7, 13 4" />
      <path d="M11 4 H13 V6" />
    </svg>
  );
};

export function ArpeggiatorControls({ track, module, onToggleState, onChange, onRemove }: ModuleControllerProps): ReactElement {
  const rateOptions = RATE_OPTIONS;
  const data = module.data as ArpDataType;

  const stepPattern = normalizeArpStepPattern((data as unknown as { stepPattern?: unknown; steps?: unknown }).stepPattern ?? (data as unknown as { steps?: unknown }).steps, 8);
  const effectiveStepCount = stepPattern.length;
  const [arpCurrentStepIndex, setArpCurrentStepIndex] = useState(0);

  useEffect(() => {
    let animationFrameId = 0;
    setArpCurrentStepIndex(0);

    const updateStepFromTransport = () => {};

    animationFrameId = window.requestAnimationFrame(updateStepFromTransport);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [effectiveStepCount]);

  return (
    <Controller name="Arpeggiator" onToggleState={onToggleState} track={track} module={module} onRemove={onRemove}>
      <>
        <label>
          Rate
          <SegmentedOptionRow
            value={data.rate.value}
            renderOption={(v) => GetRateIconImage(v as RateOption)}
            options={rateOptions}
            onChange={(nextValue) => {
              onChange({ ...data, rate: { ...data.rate, value: { ...data.rate, value: nextValue } } });
            }}
          />
        </label>

        <label>
          Pattern
          <SegmentedOptionRow
            value={data.pattern.value}
            options={ARP_PATTERN_OPTIONS}
            onChange={(nextValue: any) => onChange({ ...data, pattern: { ...data.pattern, value: nextValue } })}
            renderOption={(option) => renderArpPatternIcon(option as ArpPatternOption)}
          />
        </label>

        <label>
          Steps
          <div className="arp-step-grid-wrap">
            <div className="arp-step-grid-adjust nodrag">
              <button
                type="button"
                className="arp-step-adjust-btn"
                aria-label="Remove step"
                data-tip={`Remove step (${stepPattern.length})`}
                disabled={stepPattern.length <= 1}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => {
                  if (stepPattern.length > 1) {
                  }
                }}
              >
                −
              </button>
              <button
                type="button"
                className="arp-step-adjust-btn"
                aria-label="Add step"
                data-tip={`Add step (${stepPattern.length})`}
                disabled={stepPattern.length >= 16}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => {
                  if (stepPattern.length < 16) {
                  }
                }}
              >
                +
              </button>
            </div>
            <div className={`arp-step-grid`} role="group" aria-label="Arpeggiator steps" style={{ gridTemplateColumns: `repeat(${stepPattern.length}, minmax(0, 1fr))` }} data-param-id="stepPattern">
              {stepPattern.map((step, index) => (
                <button
                  key={`arp-step-${index}`}
                  type="button"
                  className={`nodrag arp-step-cell ${step.active ? "is-active" : "is-inactive"} ${arpCurrentStepIndex === index ? "is-current" : ""}`}
                  title={`Step ${index + 1} • ${step.active ? "On" : "Off"} • Vel ${Math.round(step.velocity * 100)}%`}
                  onPointerDown={(event) => {
                    const pointerId = event.pointerId;
                    const startY = event.clientY;
                    // const startVelocity = step.velocity;
                    let hasDragged = false;

                    const nextFromDelta = (deltaY: number) => {
                      //   const nextVelocity = Math.max(0, Math.min(1, startVelocity - deltaY / 80));
                      //   const next = stepPattern.map((entry, entryIndex) => {
                      //     if (entryIndex !== index) return entry;
                      //     return { ...entry, velocity: nextVelocity };
                      //   });
                    };

                    const handlePointerMove = (moveEvent: PointerEvent) => {
                      if (moveEvent.pointerId !== pointerId) return;
                      hasDragged = hasDragged || Math.abs(moveEvent.clientY - startY) > 2;
                      nextFromDelta(moveEvent.clientY - startY);
                    };

                    const stopDrag = (upEvent: PointerEvent) => {
                      if (upEvent.pointerId !== pointerId) return;
                      window.removeEventListener("pointermove", handlePointerMove);
                      window.removeEventListener("pointerup", stopDrag);
                      window.removeEventListener("pointercancel", stopDrag);
                      if (!hasDragged) {
                        // const next = stepPattern.map((entry, entryIndex) => {
                        //   if (entryIndex !== index) {
                        //     return entry;
                        //   }
                        //   return { ...entry, active: !entry.active };
                        // });
                      }
                    };

                    window.addEventListener("pointermove", handlePointerMove);
                    window.addEventListener("pointerup", stopDrag);
                    window.addEventListener("pointercancel", stopDrag);
                  }}
                >
                  <span className="arp-step-fill" style={{ height: `${Math.max(8, Math.round(step.velocity * 100))}%` }} />
                </button>
              ))}
            </div>
          </div>
        </label>

        <div className="knob-grid" role="group" aria-label="Arpeggiator parameters">
          <Knob label="Octaves" knobId="arp-octaves" property={data.octaveSpan} onChange={(v) => onChange({ ...data, octaveSpan: { ...data.octaveSpan, value: v } })} digits={0} />
          <Knob label="Swing" knobId="arp-swing" property={data.swing} onChange={(v) => onChange({ ...data, swing: { ...data.swing, value: v } })} />
        </div>
      </>
    </Controller>
  );
}
