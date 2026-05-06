import { GlobalContextMerged, GlobalContext } from "contexts/_index";
import { createFactoryAudioTrack, createFactoryAuxTrack, createFactoryMidiTrack, createTrack } from "models/track/factory";
import { createMasterBus, createHwBusIn, createHwBusOut, createAuxBus } from "models/Bus/factory";
import { batchUploadFiles, loadProjects, loadFromData } from "./load";
import { saveProject } from "./save";
import { ensureTrackPlayers } from "models/track/player/ensure";

export function setupFactoryBusesAndTracks(ctx: GlobalContextMerged) {
  const { setTracks, setBuses, setMasterTrack } = ctx;
  let busAmount = 0;

  const masterBus = createMasterBus();
  const stereoInBus = Array.from({ length: 1 }, (_, i) => createHwBusIn({ l: i + 1, r: i + 2 }));
  const stereoOutBus = Array.from({ length: 1 }, (_, i) => createHwBusOut({ l: i + 1, r: i + 2 }));
  const auxBuses = Array.from({ length: 4 }, (_, i) => createAuxBus("bus_" + busAmount++));
  const buses = [masterBus, ...auxBuses, ...stereoInBus, ...stereoOutBus];
  setBuses(buses);

  const baseTracks = [createFactoryAudioTrack(stereoInBus[0].id, masterBus.id), createFactoryMidiTrack(masterBus.id)];
  const auxTracks = Array.from({ length: 4 }, (_, i) => createFactoryAuxTrack(auxBuses[i].id, masterBus.id));
  const allTracks = [...baseTracks, ...auxTracks];
  auxBuses.forEach((bus, _) => bus.addOutput({ kind: "track", trackId: auxTracks[_].id }));
  allTracks.forEach((t) => masterBus.addInput({ kind: "track", trackId: t.id }));
  setTracks([...baseTracks, ...auxTracks]);

  const masterTrack = createTrack("master", { inputBusId: masterBus.id, outputBusId: stereoOutBus[0].id });
  stereoOutBus[0].addInput({ kind: "track", trackId: masterTrack.id });
  stereoInBus[0].addOutput({ kind: "track", trackId: baseTracks[0].id });
  masterBus.addOutput({ kind: "track", trackId: masterTrack.id });

  setMasterTrack(masterTrack);
  ensureTrackPlayers(ctx, allTracks);
}

export function onNewProject(allcontextMerged: GlobalContextMerged, allContext: GlobalContext) {
  batchUploadFiles(allContext);
  setupFactoryBusesAndTracks(allcontextMerged);

  loadProjects(allcontextMerged, (res) => {
    const projName = localStorage.getItem("projectName");
    if (projName) {
      var projectInLoaded = res.find((p: GlobalContextMerged) => p.projectName === projName);
      if (projectInLoaded) {
        console.warn(`loading ${projName} folder project.`);
        loadFromData(projectInLoaded, allContext);
        saveProject(allcontextMerged);
      } else {
        console.warn("found no loaded with key " + projName + " from local storage");
      }
	}
  });
	
	
}
