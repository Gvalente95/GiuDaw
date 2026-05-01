import { ReactElement, useRef } from "react";

import type { Track } from "models/track/type";
import type { TrackModule } from "models/track/module/type";

import { useDragObject } from "hooks/useDragObject";

import { useGlobalContextMerged } from "contexts/_index";
import { debugModule } from "models/track/player/debug";

import "./style.css";

interface ControllerInterface {
  track: Track;
  module: TrackModule;
  name: string;
  onRemove: () => void;
  onToggleState: (newState: boolean) => void;
  children: ReactElement;
}
export function Controller({ track, module, name, onRemove, onToggleState, children }: ControllerInterface): ReactElement {
  const ctx = useGlobalContextMerged();

  const ref = useRef<HTMLDivElement>(null);
  const { position, handleMouseDown, isDragging } = useDragObject({ objectRef: ref, optionsOrContained: { contained: true } });
  const type = module.type;
  const disabled = module.disabled;

  const getControllerLabel = () => {
    return `${name}`;
  };
  return (
    <>
      {isDragging && (
        <div className={`controller-outter--copy`} style={{ zIndex: 999, position: "absolute", left: position[0]!, top: position[1]! - 150 }}>
          <div className={`controller-header--${type}`}>
            {getControllerLabel()}
            <span style={{ zIndex: 999 }}></span>
          </div>
          <div className={`controller-container${disabled ? " controller-outter--disabled" : ""}`}>{children}</div>
        </div>
      )}
      <div ref={ref} className={`controller-outter${disabled ? " controller-outter--disabled" : ""}`}>
        <span
          onMouseDownCapture={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
          className="close-button"
        >
          x
        </span>
        <span
          onMouseDownCapture={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleState(!module.disabled);
          }}
          className={`enable-button${disabled ? "--off" : "--on"}`}
        >
          {disabled ? "+" : "-"}
        </span>

        <div onMouseDown={(e) => handleMouseDown(e.nativeEvent)} className={`controller-header--${type}`}>
          {getControllerLabel()}
        </div>
        <div className="controller-container">
          {children}
          {ctx.showDebugger && <div className="controller-debug-module-output">{debugModule(track, "debug", module, ctx, true)}</div>}
        </div>
      </div>
    </>
  );
}
