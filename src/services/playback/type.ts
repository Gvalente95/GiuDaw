import { ToneFxWithId } from "models/track/player/effect/type";
import * as Tone from "tone";

type ToneNode = Tone.ToneAudioNode;

type AttachOptions = {
  managed?: boolean;
};

export class TonePlayer {
  private source: ToneNode | null = null;

  private effects: ToneNode[] = [];

  private destination: ToneNode;

  private managedNodes = new Set<ToneNode>();

  constructor(destination: ToneNode = Tone.getDestination()) {
    this.destination = destination;
  }

  public setDestination(destination: ToneNode): this {
    this.destination = destination;
    return this;
  }

  public toDestination(): this {
    this.destination = Tone.getDestination();
    return this;
  }

  public setSource(source: ToneNode, options: AttachOptions = {}): this {
    this.releaseNode(this.source);
    this.source = source;
    this.trackNode(source, options.managed ?? true);
    return this;
  }

  public clearSource(options: { dispose?: boolean } = {}): this {
    if (!this.source) return this;
    if (options.dispose ?? true) this.disposeNode(this.source);
    else this.source.disconnect();
    this.managedNodes.delete(this.source);
    this.source = null;
    return this;
  }

  public addEffect(effect: ToneNode, options: AttachOptions = {}): this {
    this.effects.push(effect);
    this.trackNode(effect, options.managed ?? true);
    return this;
  }

  public insertEffect(index: number, effect: ToneNode, options: AttachOptions = {}): this {
    const safeIndex = Math.max(0, Math.min(index, this.effects.length));
    this.effects.splice(safeIndex, 0, effect);
    this.trackNode(effect, options.managed ?? true);
    return this;
  }

  public removeEffect(index: number, options: { dispose?: boolean } = {}): this {
    if (index < 0 || index >= this.effects.length) return this;
    const [effect] = this.effects.splice(index, 1);
    if (!effect) return this;
    if (options.dispose ?? true) this.disposeNode(effect);
    else effect.disconnect();
    this.managedNodes.delete(effect);
    return this;
  }

  public clearEffects(options: { dispose?: boolean } = {}): this {
    const shouldDispose = options.dispose ?? true;
    this.effects.forEach((effect) => {
      if (shouldDispose) this.disposeNode(effect);
      else effect.disconnect();
      this.managedNodes.delete(effect);
    });
    this.effects = [];
    return this;
  }

  public connect(): this {
    if (!this.source) return this;
    this.source.disconnect();
    this.effects.forEach((effect) => effect.disconnect());

    let previous: ToneNode = this.source;
    this.effects.forEach((effect) => {
      previous.connect(effect);
      previous = effect;
    });

    previous.connect(this.destination);
    return this;
  }

  public withTrack(options?: Partial<Tone.PlayerOptions>, attachOptions: AttachOptions = {}): Tone.Player {
    const player = new Tone.Player({ ...(options ?? {}) });
    this.setSource(player, attachOptions);
    return player;
  }

  public withPlayer(buffer: Tone.ToneAudioBuffer | AudioBuffer | string, options?: Partial<Tone.PlayerOptions>, attachOptions: AttachOptions = {}): Tone.Player {
    const player = new Tone.Player({ url: buffer, ...(options ?? {}) });
    this.setSource(player, attachOptions);
    return player;
  }

  public withSynth(options?: Partial<Tone.SynthOptions>, attachOptions: AttachOptions = {}): Tone.Synth {
    const synth = new Tone.Synth(options);
    this.setSource(synth, attachOptions);
    return synth;
  }

  public withAMSynth(options?: Partial<Tone.AMSynthOptions>, attachOptions: AttachOptions = {}): Tone.AMSynth {
    const synth = new Tone.AMSynth(options);
    this.setSource(synth, attachOptions);
    return synth;
  }

  public withFMSynth(options?: Partial<Tone.FMSynthOptions>, attachOptions: AttachOptions = {}): Tone.FMSynth {
    const synth = new Tone.FMSynth(options);
    this.setSource(synth, attachOptions);
    return synth;
  }

  public withPolySynth(options?: Partial<Tone.PolySynthOptions<Tone.Synth>>, attachOptions: AttachOptions = {}): Tone.PolySynth<Tone.Synth> {
    const synth = new Tone.PolySynth(Tone.Synth, options);
    this.setSource(synth, attachOptions);
    return synth;
  }

  public withSampler(options: Tone.SamplerOptions, attachOptions: AttachOptions = {}): Tone.Sampler {
    const sampler = new Tone.Sampler(options);
    this.setSource(sampler, attachOptions);
    return sampler;
  }

  public getSource<T extends ToneNode = ToneNode>(): T | null {
    return this.source as T | null;
  }

  public getEffects<T extends ToneNode = ToneNode>(): T[] {
    return this.effects as T[];
  }

  public getDestination<T extends ToneNode = ToneNode>(): T {
    return this.destination as T;
  }

  public dispose(): void {
    this.clearEffects();
    this.clearSource();
  }

  private trackNode(node: ToneNode | null, managed: boolean): void {
    if (!node) return;
    if (managed) this.managedNodes.add(node);
  }

  private releaseNode(node: ToneNode | null): void {
    if (!node) return;
    if (this.managedNodes.has(node)) this.disposeNode(node);
    else node.disconnect();
    this.managedNodes.delete(node);
  }

  private disposeNode(node: ToneNode): void {
    node.disconnect();
    node.dispose();
  }
}

export interface ExtendedPlayer extends Tone.Player {
  fxInputNode: Tone.Gain;
  panVolNode: Tone.PanVol;
  meterNode: Tone.Meter;
  gainNode: Tone.Gain;
  pitchShiftNode?: Tone.PitchShift;
  effectsChain: ToneFxWithId[];
  eqNodes: Tone.Filter[];
  lastStartMs?: number;
  lastEndMs?: number;
  analyzer?: Tone.Analyser;
}
