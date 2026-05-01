import { Bus, busKind, ChannelPair } from "./type";

export function createBus(name: string = "bus", kind: busKind = "track", isStereo: boolean = true, gain: number = 0, isMute: boolean = false) {
  return new Bus({ id: crypto.randomUUID(), name, kind, channels: isStereo ? 2 : 1, gain, mute: isMute });
}

export function createMonoBus(name: string = "bus_mono", kind: busKind, gain: 0, isMute: false) {
  return createBus(name, kind, true, gain, isMute);
}

export function createStereoBus(name: string = "bus_st", kind: busKind, gain: 0, isMute: false) {
  return createBus(name, kind, true, gain, isMute);
}

export function createTrackBus(trackId: number, tap: "pre" | "post") {
  var bus = createBus("bus", "track", true, 0, false);
  return bus;
}

export function findStereoBus(buses: Bus[], asInput: boolean = false) {
  var toLook = asInput ? "Stereo In" : "Stereo Out";
  return buses.find((b) => {
    return b.name.startsWith(toLook);
  });
}

export function findMasterBus(buses: Bus[]) {
  return buses.find((b) => b.name === "master");
}

export function createHwBusIn(pair: ChannelPair = { l: 1, r: 2 }) {
  var bus = createBus(`Stereo In ${pair.l}-${pair.r}`, "hardware-in", true, 0, false);
  bus.addInput({ kind: "hardware-in", pair });
  return bus;
}

export function createHwBusOut(pair: ChannelPair = { l: 1, r: 2 }) {
  var bus = createBus(`Stereo Out ${pair.l}-${pair.r}`, "hardware-out", true, 0, false);
  bus.addOutput({ kind: "hardware-out", pair });
  return bus;
}

export function createAuxBus(label: string = "bus") {
  var bus = createBus(label, "track", true, 0, false);
  return bus;
}

export function createMasterBus() {
  var bus = createStereoBus("master", "track", 0, false);
  return bus;
}

export function cloneBus(b: Bus) {
  return new Bus({ id: crypto.randomUUID(), name: b + "_copy", channels: b.channels, gain: b.gain, mute: b.mute, kind: b.kind });
}
