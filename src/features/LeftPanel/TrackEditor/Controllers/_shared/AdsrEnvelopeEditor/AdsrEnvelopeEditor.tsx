import { useState } from "react";
import type { ReactElement } from "react";
import { clamp } from "utils";
import "./style.css";
import { ADSR_Data } from "../../type";

interface ADSREnvelopeEditorProps {
  data: ADSR_Data;
  onChange: (data: ADSR_Data) => void;
}

export function ADSREnvelopeEditor({ data, onChange }: ADSREnvelopeEditorProps): ReactElement {
  const [hoveredSegment, setHoveredSegment] = useState<"attack" | "decay" | "sustain" | "release" | null>(null);
  const [draggedSegment, setDraggedSegment] = useState<"attack" | "decay" | "sustain" | "release" | null>(null);

  const ATTACK_MIN_X = 7;
  const ATTACK_MAX_X = 34;
  const DECAY_MIN_X = 34;
  const DECAY_MAX_X = 66;
  const SUSTAIN_MIN_Y = 7;
  const SUSTAIN_MAX_Y = 38;
  const RELEASE_MIN_X = 78;
  const RELEASE_MAX_X = 96;
  const SUSTAIN_HOLD_X = 72;
  const ATTACK_MIN = data.attack.min;
  const ATTACK_MAX = data.attack.max;
  const DECAY_MIN = data.decay.min;
  const DECAY_MAX = data.decay.max;
  const RELEASE_MIN = data.release.min;
  const RELEASE_MAX = data.release.max;
  const SUSTAIN_MIN = data.sustain.min;
  const SUSTAIN_MAX = data.sustain.max;

  const attackX = ATTACK_MIN_X + (clamp(data.attack.value, ATTACK_MIN, ATTACK_MAX) / ATTACK_MAX) * (ATTACK_MAX_X - ATTACK_MIN_X);
  const decayX = DECAY_MIN_X + (clamp(data.decay.value, DECAY_MIN, DECAY_MAX) / DECAY_MAX) * (DECAY_MAX_X - DECAY_MIN_X);
  const sustainY = SUSTAIN_MAX_Y - clamp(data.sustain.value, SUSTAIN_MIN, SUSTAIN_MAX) * (SUSTAIN_MAX_Y - SUSTAIN_MIN_Y);
  const releaseX = RELEASE_MIN_X + ((clamp(data.release.value, RELEASE_MIN, RELEASE_MAX) - RELEASE_MIN) / (RELEASE_MAX - RELEASE_MIN)) * (RELEASE_MAX_X - RELEASE_MIN_X);

  const formatEnvelopeValue = (value: number, compact = false): string => {
    const formatWithLeadingDot = (raw: string): string => {
      return raw.startsWith("0.") ? raw.slice(1) : raw;
    };

    if (compact) return formatWithLeadingDot(value < 0.1 ? value.toFixed(3) : value.toFixed(2));
    return formatWithLeadingDot(value.toFixed(2));
  };

  const toAttackFromX = (x: number): number => {
    const clampedX = clamp(x, ATTACK_MIN_X, ATTACK_MAX_X);
    return 0.001 + ((clampedX - ATTACK_MIN_X) / (ATTACK_MAX_X - ATTACK_MIN_X)) * (ATTACK_MAX - 0.001);
  };

  const toDecayFromX = (x: number): number => {
    const clampedX = clamp(x, DECAY_MIN_X, DECAY_MAX_X);
    return 0.001 + ((clampedX - DECAY_MIN_X) / (DECAY_MAX_X - DECAY_MIN_X)) * (DECAY_MAX - 0.001);
  };

  const toSustainFromY = (y: number): number => {
    const clampedY = clamp(y, SUSTAIN_MIN_Y, SUSTAIN_MAX_Y);
    return clamp((SUSTAIN_MAX_Y - clampedY) / (SUSTAIN_MAX_Y - SUSTAIN_MIN_Y), 0, 1);
  };

  const toReleaseFromX = (x: number): number => {
    const clampedX = clamp(x, RELEASE_MIN_X, RELEASE_MAX_X);
    return RELEASE_MIN + ((clampedX - RELEASE_MIN_X) / (RELEASE_MAX_X - RELEASE_MIN_X)) * (RELEASE_MAX - RELEASE_MIN);
  };

  const distanceToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number): number => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared <= 0.00001) {
      return Math.hypot(px - x1, py - y1);
    }

    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lengthSquared, 0, 1);
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return Math.hypot(px - cx, py - cy);
  };

  const pickNearestSegment = (px: number, py: number): "attack" | "decay" | "sustain" | "release" => {
    const distances = [
      { segment: "attack" as const, distance: distanceToSegment(px, py, 6, 38, attackX, 6) },
      { segment: "decay" as const, distance: distanceToSegment(px, py, attackX, 6, decayX, sustainY) },
      { segment: "sustain" as const, distance: distanceToSegment(px, py, decayX, sustainY, SUSTAIN_HOLD_X, sustainY) },
      { segment: "release" as const, distance: distanceToSegment(px, py, SUSTAIN_HOLD_X, sustainY, releaseX, 38) },
    ];

    distances.sort((left, right) => left.distance - right.distance);
    return distances[0]?.segment ?? "attack";
  };

  const affectsEnvelopePart = (part: "attack" | "decay" | "sustain" | "release"): boolean => {
    const activeSegment = draggedSegment ?? hoveredSegment;
    if (!activeSegment) return true;
    return activeSegment === part;
  };

  const nudgeEnvelopeValue = (part: "attack" | "decay" | "sustain" | "release", delta: number) => {
    if (part === "attack") {
      onChange({ ...data, attack: { ...data.attack, value: clamp(data.attack.value + delta, 0.001, ATTACK_MAX) } });
      return;
    }

    if (part === "decay") {
      onChange({ ...data, decay: { ...data.decay, value: clamp(data.decay.value + delta, 0.001, DECAY_MAX) } });
      return;
    }

    if (part === "sustain") {
      onChange({ ...data, sustain: { ...data.sustain, value: clamp(data.sustain.value + delta, 0, 1) } });
      return;
    }

    onChange({ ...data, release: { ...data.release, value: clamp(data.release.value + delta, RELEASE_MIN, RELEASE_MAX) } });
  };

  const startDrag = (event: React.PointerEvent, handle: "attack" | "decay" | "sustain" | "release") => {
    event.preventDefault();

    const pointerId = event.pointerId;
    setDraggedSegment(handle);
    setHoveredSegment(handle);
    const svgElement = (event.currentTarget as SVGCircleElement).ownerSVGElement;
    if (!svgElement) {
      return;
    }

    const rect = svgElement.getBoundingClientRect();
    const toViewX = (clientX: number) => ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const toViewY = (clientY: number) => ((clientY - rect.top) / Math.max(1, rect.height)) * 44;

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) {
        return;
      }

      if (handle === "attack") {
        const nextX = clamp(toViewX(moveEvent.clientX), ATTACK_MIN_X, ATTACK_MAX_X);
        onChange({ ...data, attack: { ...data.attack, value: toAttackFromX(nextX) } });
        return;
      }

      if (handle === "decay") {
        const nextX = clamp(toViewX(moveEvent.clientX), DECAY_MIN_X, DECAY_MAX_X);
        onChange({ ...data, decay: { ...data.decay, value: toDecayFromX(nextX) } });
        return;
      }

      if (handle === "sustain") {
        const nextY = clamp(toViewY(moveEvent.clientY), SUSTAIN_MIN_Y, SUSTAIN_MAX_Y);
        onChange({ ...data, sustain: { ...data.sustain, value: toSustainFromY(nextY) } });
        return;
      }

      const nextX = clamp(toViewX(moveEvent.clientX), RELEASE_MIN_X, RELEASE_MAX_X);
      onChange({ ...data, release: { ...data.release, value: toReleaseFromX(nextX) } });
    };

    const stopDrag = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) {
        return;
      }

      setDraggedSegment(null);
      setHoveredSegment(null);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
  };

  const startBackgroundDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    event.preventDefault();

    const pointerId = event.pointerId;
    const svgElement = event.currentTarget;
    const rect = svgElement.getBoundingClientRect();
    const toViewX = (clientX: number) => ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const toViewY = (clientY: number) => ((clientY - rect.top) / Math.max(1, rect.height)) * 44;

    const startX = toViewX(event.clientX);
    const startY = toViewY(event.clientY);
    const segment = pickNearestSegment(startX, startY);
    setDraggedSegment(segment);
    setHoveredSegment(segment);

    const initialAttackX = attackX;
    const initialDecayX = decayX;
    const initialSustainY = sustainY;
    const initialReleaseX = releaseX;

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) {
        return;
      }

      const currentX = toViewX(moveEvent.clientX);
      const currentY = toViewY(moveEvent.clientY);
      const deltaX = currentX - startX;
      const deltaY = currentY - startY;

      if (segment === "attack") {
        const nextAttackX = clamp(initialAttackX + deltaX, ATTACK_MIN_X, ATTACK_MAX_X);
        onChange({ ...data, attack: { ...data.attack, value: toAttackFromX(nextAttackX) } });
        return;
      }

      if (segment === "decay") {
        const nextAttackX = clamp(initialAttackX + deltaX, ATTACK_MIN_X, ATTACK_MAX_X);
        const nextDecayX = clamp(initialDecayX + deltaX, DECAY_MIN_X, DECAY_MAX_X);
        const nextSustainY = clamp(initialSustainY + deltaY, SUSTAIN_MIN_Y, SUSTAIN_MAX_Y);
        onChange({
          ...data,
          attack: { ...data.attack, value: toAttackFromX(nextAttackX) },
          decay: { ...data.decay, value: toDecayFromX(nextDecayX) },
          sustain: { ...data.sustain, value: toSustainFromY(nextSustainY) },
        });
        return;
      }

      if (segment === "sustain") {
        const nextSustainY = clamp(initialSustainY + deltaY, SUSTAIN_MIN_Y, SUSTAIN_MAX_Y);
        onChange({ ...data, sustain: { ...data.sustain, value: toSustainFromY(nextSustainY) } });
        return;
      }

      const nextReleaseX = clamp(initialReleaseX + deltaX, RELEASE_MIN_X, RELEASE_MAX_X);
      onChange({ ...data, release: { ...data.release, value: toReleaseFromX(nextReleaseX) } });
    };

    const stopDrag = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) {
        return;
      }

      setDraggedSegment(null);
      setHoveredSegment(null);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
  };

  const startValueScrollerDrag = (event: React.PointerEvent<HTMLDivElement>, part: "attack" | "decay" | "sustain" | "release") => {
    event.preventDefault();

    const pointerId = event.pointerId;
    const startY = event.clientY;
    const initialAttack = data.attack.value;
    const initialDecay = data.decay.value;
    const initialSustain = data.sustain.value;
    const initialRelease = data.release.value;

    setDraggedSegment(part);
    setHoveredSegment(part);

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) {
        return;
      }

      const deltaY = moveEvent.clientY - startY;

      if (part === "attack") {
        onChange({ ...data, attack: { ...data.attack, value: { ...data.attack, value: clamp(initialAttack - deltaY * 0.006, 0.001, ATTACK_MAX) } } });
      } else if (part === "decay") {
        onChange({ ...data, decay: { ...data.decay, value: clamp(initialDecay - deltaY * 0.006, 0.001, DECAY_MAX) } });
      } else if (part === "sustain") {
        onChange({ ...data, sustain: { ...data.sustain, value: clamp(initialSustain - deltaY * 0.003, 0, 1) } });
      } else onChange({ ...data, release: { ...data.release, value: clamp(initialRelease - deltaY * 0.012, RELEASE_MIN, RELEASE_MAX) } });
    };

    const stopDrag = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) return;
      setDraggedSegment(null);
      setHoveredSegment(null);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
  };

  const attackValue = formatEnvelopeValue(clamp(data.attack.value, 0.001, ATTACK_MAX), true);
  const decayValue = formatEnvelopeValue(clamp(data.decay.value, 0.001, DECAY_MAX), true);
  const sustainValue = formatEnvelopeValue(clamp(data.sustain.value, 0, 1), true);
  const releaseValue = formatEnvelopeValue(clamp(data.release.value, RELEASE_MIN, RELEASE_MAX), true);

  return (
    <div className={`adsr-editor`} role="group" aria-label="Envelope editor">
      <svg
        className="adsr-editor-svg"
        viewBox="0 0 100 44"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        data-param-id={hoveredSegment ?? draggedSegment ?? undefined}
        onPointerDown={startBackgroundDrag}
        onPointerMove={(event) => {
          if (draggedSegment) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 44;
          setHoveredSegment(pickNearestSegment(x, y));
        }}
        onPointerLeave={() => {
          if (draggedSegment) return;
          setHoveredSegment(null);
        }}
      >
        <polyline className="adsr-editor-grid" points="6,38 98,38" />

        <polyline className={`adsr-editor-path adsr-editor-path--attack ${affectsEnvelopePart("attack") ? "is-affected" : "is-muted"}`} points={`6,38 ${attackX.toFixed(2)},6`} />
        <polyline
          className={`adsr-editor-path adsr-editor-path--decay ${affectsEnvelopePart("decay") ? "is-affected" : "is-muted"}`}
          points={`${attackX.toFixed(2)},6 ${decayX.toFixed(2)},${sustainY.toFixed(2)}`}
        />
        <polyline
          className={`adsr-editor-path adsr-editor-path--sustain ${affectsEnvelopePart("sustain") ? "is-affected" : "is-muted"}`}
          points={`${decayX.toFixed(2)},${sustainY.toFixed(2)} ${SUSTAIN_HOLD_X},${sustainY.toFixed(2)}`}
        />
        <polyline
          className={`adsr-editor-path adsr-editor-path--release ${affectsEnvelopePart("release") ? "is-affected" : "is-muted"}`}
          points={`${SUSTAIN_HOLD_X},${sustainY.toFixed(2)} ${releaseX.toFixed(2)},38`}
        />

        <circle className="adsr-editor-handle adsr-editor-handle--attack" cx={attackX} cy={6} r={3.5} onPointerDown={(event) => startDrag(event, "attack")} />
        <circle className="adsr-editor-handle adsr-editor-handle--decay" cx={decayX} cy={sustainY} r={3.5} onPointerDown={(event) => startDrag(event, "decay")} />
        <circle className="adsr-editor-handle adsr-editor-handle--sustain" cx={SUSTAIN_HOLD_X} cy={sustainY} r={3.5} onPointerDown={(event) => startDrag(event, "sustain")} />
        <circle className="adsr-editor-handle adsr-editor-handle--release" cx={releaseX} cy={38} r={3.5} onPointerDown={(event) => startDrag(event, "release")} />

        <rect className="adsr-editor-anchor" x={attackX - 1.1} y={6 - 1.1} width={2.2} height={2.2} rx={0.15} ry={0.15} />
        <rect className="adsr-editor-anchor" x={decayX - 1.1} y={sustainY - 1.1} width={2.2} height={2.2} rx={0.15} ry={0.15} />
        <rect className="adsr-editor-anchor" x={SUSTAIN_HOLD_X - 1.1} y={sustainY - 1.1} width={2.2} height={2.2} rx={0.15} ry={0.15} />
        <rect className="adsr-editor-anchor" x={releaseX - 1.1} y={38 - 1.1} width={2.2} height={2.2} rx={0.15} ry={0.15} />
      </svg>

      <div className="adsr-editor-bottom-scrollers" role="group" aria-label="Envelope value scrollers">
        <div
          className={`adsr-editor-value-scroller ${affectsEnvelopePart("attack") ? "is-affected" : "is-muted"} ${draggedSegment === "attack" ? "is-dragged" : ""}`}
          onPointerEnter={() => {
            if (!draggedSegment) setHoveredSegment("attack");
          }}
          onPointerLeave={() => {
            if (!draggedSegment) setHoveredSegment(null);
          }}
          onPointerDown={(event) => startValueScrollerDrag(event, "attack")}
          onWheel={(event) => {
            event.preventDefault();
            nudgeEnvelopeValue("attack", event.deltaY > 0 ? -0.01 : 0.01);
          }}
        >
          {`A: ${attackValue}`}
        </div>
        <div
          className={`adsr-editor-value-scroller ${affectsEnvelopePart("decay") ? "is-affected" : "is-muted"} ${draggedSegment === "decay" ? "is-dragged" : ""}`}
          onPointerEnter={() => {
            if (!draggedSegment) setHoveredSegment("decay");
          }}
          onPointerLeave={() => {
            if (!draggedSegment) setHoveredSegment(null);
          }}
          onPointerDown={(event) => startValueScrollerDrag(event, "decay")}
          onWheel={(event) => {
            event.preventDefault();
            nudgeEnvelopeValue("decay", event.deltaY > 0 ? -0.01 : 0.01);
          }}
        >
          {`D: ${decayValue}`}
        </div>
        <div
          className={`adsr-editor-value-scroller ${affectsEnvelopePart("sustain") ? "is-affected" : "is-muted"} ${draggedSegment === "sustain" ? "is-dragged" : ""}`}
          onPointerEnter={() => {
            if (!draggedSegment) setHoveredSegment("sustain");
          }}
          onPointerLeave={() => {
            if (!draggedSegment) setHoveredSegment(null);
          }}
          onPointerDown={(event) => startValueScrollerDrag(event, "sustain")}
          onWheel={(event) => {
            event.preventDefault();
            nudgeEnvelopeValue("sustain", event.deltaY > 0 ? -0.01 : 0.01);
          }}
        >
          {`S: ${sustainValue}`}
        </div>
        <div
          className={`adsr-editor-value-scroller ${affectsEnvelopePart("release") ? "is-affected" : "is-muted"} ${draggedSegment === "release" ? "is-dragged" : ""}`}
          onPointerEnter={() => {
            if (!draggedSegment) setHoveredSegment("release");
          }}
          onPointerLeave={() => {
            if (!draggedSegment) setHoveredSegment(null);
          }}
          onPointerDown={(event) => startValueScrollerDrag(event, "release")}
          onWheel={(event) => {
            event.preventDefault();
            nudgeEnvelopeValue("release", event.deltaY > 0 ? -0.02 : 0.02);
          }}
        >
          {`R: ${releaseValue}`}
        </div>
      </div>
    </div>
  );
}
