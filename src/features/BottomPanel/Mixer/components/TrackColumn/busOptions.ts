 import { GlobalContextMerged } from "contexts/_index";
import { Bus, canLinkToBus } from "models/Bus/type";
import { ensureTrackOutputs } from "models/track/player/ensure";
import { Track } from "models/track/type";

export function getBusesOptions(track: Track, isInputSlot: boolean, ctx: GlobalContextMerged) {
  const { buses, setBuses, setTracks, setMasterTrack } = ctx;
  const isMaster = track.type === "master";
  const busId = isInputSlot ? track.inputBusId : track.outputBusId;
  var busOptions = buses.filter((b) => canLinkToBus(track, isInputSlot, b));

  function handleBusChange(bus: Bus | null) {
    setBuses((prev) =>
      prev.map((b) => {
        if (b.id === busId) {
          if (isInputSlot) b.removeTrackOutput(track, ctx);
          else b.removeTrackInput(track, ctx);
        } else if (bus && b.id === bus.id) {
          if (isInputSlot) b.addOutput({ kind: "track", trackId: track.id });
          else b.addInput({ kind: "track", trackId: track.id });
        }
        return b;
      }),
    );
    if (isMaster) {
      if (isInputSlot) setMasterTrack((prev) => ({ ...prev, inputBusId: bus ? bus.id : null }));
      else setMasterTrack((prev) => ({ ...prev, outputBusId: bus ? bus.id : null }));
    } else {
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id === track.id) {
            if (isInputSlot) return { ...t, inputBusId: bus ? bus.id : null };
            else return { ...t, outputBusId: bus ? bus.id : null };
          }
          return t;
        }),
      );
    }
    if (!ctx.isPaused) ensureTrackOutputs(ctx);
  }
  var options = [];
  options.push({
    label: "none",
    onUse: () => handleBusChange(null),
    isSelected: isInputSlot ? track.inputBusId === null : track.outputBusId === null,
    disabled: track.type === "master",
  });
  options.push(
    ...busOptions.map((bus, _) => {
      const isStereoBus = bus.channels === 2;
      const endPoints = isInputSlot ? bus.inputs : bus.outputs;
      const endLen = endPoints.length;
      const lab = `${bus.name} ${endLen > 0 ? "(" + endLen + ")" : ""}`;
      return {
        label: lab,
        onUse: () => handleBusChange(bus),
        isSelected: isInputSlot ? track.inputBusId === bus.id : track.outputBusId === bus.id,
        disabled: isStereoBus !== track.isStereo,
      };
    }),
  );

  return options;
}

export function getBusLabel(track: Track, isIn: boolean, buses: Bus[]) {
  var prefix = isIn ? "in" : "out";
  var lab = prefix + "\u00A0\u00A0\u00A0\u00A0\u00A0";
  var bus;
  if (isIn) {
    if (!track.inputBusId || track.inputBusId === undefined) return lab + "none";
    bus = buses.find((b) => b.id === track.inputBusId);
    if (!bus) return lab + "not found";
    return `${lab}${bus.name}`;
  } else {
    if (!track.outputBusId || track.outputBusId === undefined) return lab + "none";
    bus = buses.find((b) => b.id === track.outputBusId);
    if (!bus) return lab + "not found";
    return `${lab}${bus.name}`;
  }
}
