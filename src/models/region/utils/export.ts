import type { AudioRegion, Region } from "models/region/type";
import type { GlobalContextMerged } from "contexts/_index";

import { setAlerter } from "shared/ui";
import { audioBufferToWavBlob } from "services/project";

export function exportAudioRegion(region: AudioRegion, ctx: GlobalContextMerged) {
  const { pathToProjects, projectName, setAlert } = ctx;

  const pathToAudioFiles = pathToProjects + "/" + projectName + "/exports/";
  var audioBuffer = region.audioBuffer;
  if (region.type === "audio" && audioBuffer) {
    const fileName = `${region.label}_${region.id}.wav`;
    const wavBlob = audioBufferToWavBlob(audioBuffer);
    const formData = new FormData();
    formData.append("file", wavBlob, fileName);
    formData.append("path", `${pathToAudioFiles}/${fileName}`);
    fetch("http://localhost:3001/api/store", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        const msg = `Audio region exported in ${pathToAudioFiles}/${fileName}`;
        console.log(msg, data);
        setAlerter(msg, setAlert, "SUCCESS");
      })
      .catch((err) => {
        console.error("Error saving audio region", err);
        setAlerter(`Error saving audio region: ${err}`, setAlert, "ERROR");
      });
  }
}

export function exportRegion(region: Region, ctx: GlobalContextMerged) {
  const { setAlert } = ctx;
  if (region.type === "audio") exportAudioRegion(region, ctx);
  else setAlerter(`Export Method for ${region.type} not implemented yet.`, setAlert, "WARN");
}

export function exportRegions(regions: Region[], ctx: GlobalContextMerged) {
  var validAudioRegions = regions.filter((r) => r.type === "audio" && r.audioBuffer !== null);
  if (!validAudioRegions.length) setAlerter(`Can't export audio from regions - no valid regions found.`, ctx.setAlert, "WARN");
  else validAudioRegions.forEach((r) => exportRegion(r, ctx));
}
