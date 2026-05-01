import { useState } from "react";
import { TimeDisplayerMode, scaleOptionsBase, signatureOptions } from "./type";
import { useGlobalContextMerged, useSettingsContext } from "contexts/_index";
import { findAutomation, getAutomatizedValue } from "models/Automation";
import { formatClockTime, formatMusicalPosition } from "./tools";
import { useTimeDisplayerHooks } from "./hooks";

import "./style.css";
import { EditableText } from "shared/ui";
import { clamp, placePlayheadAtBar, placePlayheadAtBeat } from "utils";

function TimeDisplayer() {
  const ctx = useGlobalContextMerged();
  const { playheadMs } = ctx;
  const { signature, bpm, minBpm, maxBpm, setBpm, scale, setScale, setSignature, globalAutomations } = useSettingsContext();
  const { musicalPosition, handleMouseDown: handleBeatMouseDown, handleBarMouseDown, handleBpmMouseDown } = useTimeDisplayerHooks();

  const [mode, setMode] = useState<TimeDisplayerMode>("compact");
  const scaleOptions = scaleOptionsBase.includes(scale) ? scaleOptionsBase : [scale, ...scaleOptionsBase];

  const bpmAutom = findAutomation(globalAutomations, "bpm");
  const bpmAutoValue = Math.round(getAutomatizedValue(bpmAutom, bpm, ctx));

  return (
    <div className="tb-time-displayer-wrapper">
      {mode === "classic" ? (
        <div className="tb-time-displayer tb-time-displayer--classic">
          <div className="tb-time-displayer__split-column tb-time-displayer__split-column--time-position">
            <div className="tb-time-displayer__label tb-time-displayer__label--main">{formatClockTime(playheadMs)}</div>
            <div className="tb-time-displayer__label tb-time-displayer__label--bar-beat">{formatMusicalPosition(playheadMs, bpm, signature)}</div>
          </div>
          <div className="tb-time-displayer__split-column tb-time-displayer__split-column--signature-bpm">
            <div className="tb-time-displayer__label tb-time-displayer__label--signature">
              <select
                style={{ background: "transparent", border: "none" }}
                className="tb-time-displayer__select"
                value={`${signature[0]}/${signature[1]}`}
                onChange={(e) => {
                  const [nextNum, nextDen] = e.target.value.split("/").map(Number);
                  setSignature([nextNum, nextDen]);
                }}
              >
                {signatureOptions.map((opt) => (
                  <option key={`${opt[0]}-${opt[1]}`} value={`${opt[0]}/${opt[1]}`}>
                    {opt[0] + "/" + opt[1]}
                  </option>
                ))}
              </select>
            </div>
            <EditableText
              className="tb-time-displayer__label tb-time-displayer__label--bpm"
              onValidate={(val) => !isNaN(Number(val))}
              onRename={(v) => setBpm(clamp(Number(v), minBpm, maxBpm))}
              text={"BPM: " + String(bpmAutoValue)}
            />
          </div>
          <div className="tb-time-displayer__split-column tb-time-displayer__split-column--scale-foo">
            <div className="tb-time-displayer__label tb-time-displayer__label--scale">
              <select style={{ background: "transparent", border: "none" }} className="tb-time-displayer__select" value={scale} onChange={(e) => setScale(e.target.value)}>
                {scaleOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="tb-time-displayer__label tb-time-displayer__label--foo">foo</div>
          </div>
        </div>
      ) : (
        <div className="tb-time-displayer tb-time-displayer--compact">
          <div className="tb-time-displayer__compact-cell tb-time-displayer__compact-cell--position">
            <div className="tb-time-displayer__compact-split">
              <span onMouseDown={handleBarMouseDown} className="tb-time-displayer__compact-value tb-time-displayer__compact-value--big tb-time-displayer__compact-value--draggable">
                <EditableText
                  style={{ border: "none", height: "17px" }}
                  className="tb-time-displayer__compact-value"
                  onValidate={(val) => !isNaN(Number(val))}
                  onRename={(v) => placePlayheadAtBar(ctx, Number(v))}
                  text={String(musicalPosition.bar)}
                />
              </span>
              <span onMouseDown={handleBeatMouseDown} className="tb-time-displayer__compact-value tb-time-displayer__compact-value--big tb-time-displayer__compact-value--draggable">
                <EditableText
                  style={{ border: "none", height: "17px" }}
                  className="tb-time-displayer__compact-value"
                  onValidate={(val) => !isNaN(Number(val))}
                  onRename={(v) => placePlayheadAtBeat(ctx, Number(v))}
                  text={String(musicalPosition.beat)}
                />
              </span>
            </div>
            <div className="tb-time-displayer__compact-caption">BAR BEAT</div>
          </div>

          <div className="tb-time-displayer__compact-cell tb-time-displayer__compact-cell--tempo" onMouseDown={handleBpmMouseDown}>
            <EditableText
              style={{ border: "none", height: "17px" }}
              className="tb-time-displayer__compact-value"
              onValidate={(val) => !isNaN(Number(val))}
              onRename={(v) => setBpm(clamp(Number(v), minBpm, maxBpm))}
              text={String(bpmAutoValue)}
            />
            <div className="tb-time-displayer__compact-caption">TEMPO</div>
          </div>
          <div className="tb-time-displayer__compact-cell tb-time-displayer__compact-cell--signature-scale">
            <select
              className="tb-time-displayer__compact-select"
              value={`${signature[0]}/${signature[1]}`}
              onChange={(e) => {
                const [nextNum, nextDen] = e.target.value.split("/").map(Number);
                setSignature([nextNum, nextDen]);
              }}
            >
              {signatureOptions.map((opt) => (
                <option key={`compact-${opt[0]}-${opt[1]}`} value={`${opt[0]}/${opt[1]}`}>
                  {opt[0] + "/" + opt[1]}
                </option>
              ))}
            </select>
            <select className="tb-time-displayer__compact-select tb-time-displayer__compact-select--minor" value={scale} onChange={(e) => setScale(e.target.value)}>
              {scaleOptions.map((opt) => (
                <option key={`compact-scale-${opt}`} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      <div className="tb-time-displayer__mode-bar">
        <button
          type="button"
          className={`tb-time-displayer__mode-button ${mode === "classic" ? "tb-time-displayer__mode-button--active" : ""}`}
          onMouseDown={() => setMode("classic")}
          aria-label="Classic time displayer mode"
          title="Classic mode"
        >
          C
        </button>
        <button
          type="button"
          className={`tb-time-displayer__mode-button ${mode === "compact" ? "tb-time-displayer__mode-button--active" : ""}`}
          onMouseDown={() => setMode("compact")}
          aria-label="Compact time displayer mode"
          title="Compact mode"
        >
          M
        </button>
      </div>
    </div>
  );
}
export default TimeDisplayer;
