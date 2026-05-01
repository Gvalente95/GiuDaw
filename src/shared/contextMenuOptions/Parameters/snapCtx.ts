import { GlobalContextMerged } from "contexts/_index";
import { updateSnapValue } from "utils";

export function getSnapCtxFactorOptions(ctx: GlobalContextMerged) {
  const { signature } = ctx;

  const beatsPerBar = signature?.[0] || 4;

  const beatDividers = [128, 64, 32, 16, 8, 4, 2];
  const barMultipliers = [2, 4, 8];
  let snapFactorOptions = [...beatDividers.map((d) => 1 / d)];
  if (beatsPerBar === 1) {
    snapFactorOptions.push(1);
  } else {
    snapFactorOptions.push(1);
    snapFactorOptions.push(beatsPerBar);
  }
  snapFactorOptions = [...snapFactorOptions, ...barMultipliers.map((m) => m * beatsPerBar)];
  return snapFactorOptions;
}

export function getSnapCtxOptionsLabel(ctx: GlobalContextMerged, isTrackPanel: boolean) {
  const { snapBeatFactor, prSnapBeatFactor } = ctx;
  const ctxSnapBeatFactor = isTrackPanel ? snapBeatFactor : prSnapBeatFactor;
  const snapFactorOptions = getSnapCtxFactorOptions(ctx);
  const idx = snapFactorOptions.findIndex((v) => v === ctxSnapBeatFactor);
  const label = idx >= 0 ? getFracLabel(snapFactorOptions[idx], ctx) : "";
  return label;
}

function getFracLabel(val: number, ctx: GlobalContextMerged) {
  const { signature } = ctx;
  const beatsPerBar = signature?.[0] || 4;

  if (val < 1) {
    const denom = Math.round(1 / val);
    return `1/${denom} beat`;
  } else if (val === 1) return "1 beat";
  else if (val >= beatsPerBar && val % beatsPerBar === 0) {
    const bars = val / beatsPerBar;
    return bars === 1 ? "1 bar" : `${bars} bars`;
  } else return `${val} beat`;
}

export function getSnapCtxOptions(ctx: GlobalContextMerged, isTrackPanel: boolean) {
  const { snapBeatFactor, setSnapBeatFactor, setSnapValue, bpm, setPrSnapBeatFactor, setPrSnapValue } = ctx;

  var ctxSetSnapBeatFactor = isTrackPanel ? setSnapBeatFactor : setPrSnapBeatFactor;
  var ctxSetSnapValue = isTrackPanel ? setSnapValue : setPrSnapValue;

  const snapFactorOptions = getSnapCtxFactorOptions(ctx);

  const snapItems = snapFactorOptions.map((factor) => ({
    label: getFracLabel(factor, ctx),
    onUse: () => {
      ctxSetSnapBeatFactor(factor);
      updateSnapValue(ctxSetSnapValue, bpm, factor);
    },
    isSelected: factor === snapBeatFactor,
  }));

  return snapItems;
}
