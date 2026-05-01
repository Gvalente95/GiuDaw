import type { ToneFxWithId } from "./effect/type";
import type { Track } from "models/track/type";
import type { TrackModule } from "models/track/module/type";
import type { GlobalContextMerged } from "contexts/_index";

export function debugPlayerEffect(label: string, fx: ToneFxWithId, getLog?: boolean): string {
  let e = fx.effect as any;
  let statement = [];
  statement.push(`${label} ${e.name} [effect]`);
  statement.push(`	id=${fx.id}`);
  statement.push(`	disposed=${e.disposed}`);
  statement.push(`	inputs=${e.numberOfInputs ?? e.input?.length ?? "?"}`);
  statement.push(`	outputs=${e.numberOfOutputs ?? e.output?.length ?? "?"}`);
  if ("wet" in e) statement.push(`	wet=${e.wet?.value}`);
  if ("frequency" in e) statement.push(`	frequency=${e.frequency?.value}`);
  if ("gain" in e) statement.push(`	gain=${e.gain?.value}`);
  if ("depth" in e) statement.push(`	depth=${e.depth?.value}`);
  if ("delayTime" in e) statement.push(`	delayTime=${e.delayTime?.value ?? e.delayTime}`);
  if ("distortion" in e) statement.push(`	distortion=${e.distortion}`);
  if ("threshold" in e) statement.push(`	threshold=${e.threshold?.value}`);
  if ("ratio" in e) statement.push(`	ratio=${e.ratio?.value}`);
  if ("type" in e) statement.push(`	type=${e.type}`);
  if ("rolloff" in e) statement.push(`	rolloff=${e.rolloff}`);

  let wholeStatement = statement.join("\n");
  if (!getLog) console.warn(wholeStatement);
  return wholeStatement;
}

export function debugModule(t: Track, label: string, module: TrackModule, ctx: GlobalContextMerged, getLog?: boolean): string {
  let statement = [];
  statement.push(`${label} ${module.label} [module of type ${module.type}]\n`);
  statement.push(`id=${module.id}`);
  statement.push(`slotIdx=${module.slotIdx}`);

  const player = ctx.trackPlayersRef.current.get(t.id);
  if (player) {
    const fx = player.effectsChain.find((fx) => fx.id === module.id);
    if (fx) statement.push(debugPlayerEffect("fx -> ", fx, true));
  }

  //   statement.push(`data=${JSON.stringify(module.data, null, 3)}`);

  let wholeStatement = statement.join("\n");
  if (!getLog) console.warn(wholeStatement);
  return wholeStatement;
}

export function debugPlayerChain(chain: ToneFxWithId[], getLog?: boolean): string {
  let effectStatements = [];
  effectStatements.push(`Debug Chain [${chain.length}]`);
  for (const e of chain) effectStatements.push(debugPlayerEffect("", e, true));

  let wholeStatement = effectStatements.join("\n");
  if (!getLog) console.warn(effectStatements.join("\n"));
  return wholeStatement;
}
