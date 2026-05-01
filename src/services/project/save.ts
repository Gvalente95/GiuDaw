import html2canvas from "html2canvas";
import toWav from "audiobuffer-to-wav";

import { GlobalContextMerged, PartialGlobalContextMerged } from "contexts/Global_Context";
import { Region } from "models/region/type";
import { setAlerter } from "shared/ui";

import { loadProjects } from "./load";

export function audioBufferToWavBlob(audioBuffer: AudioBuffer): Blob {
  const wav = toWav(audioBuffer);
  return new Blob([wav], { type: "audio/wav" });
}

function saveProjectAudio(pathToAudioFiles: string, regions: Region[]) {
  regions
    .filter((r) => r.type === "audio")
    .forEach((region) => {
      var audioBuffer = region.audioBuffer;
      if (region.type === "audio" && audioBuffer) {
        const fileName = `${region.id}.wav`;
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
            console.log("Audio region saved", data);
          })
          .catch((err) => {
            console.error("Error saving audio region", err);
          });
      }
    });
}

function saveProjectPreview(pathToPreview: string, imageName: string) {
  html2canvas(document.body).then((canvas) => {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const formData = new FormData();
      formData.append("file", blob, imageName);
      formData.append("path", `${pathToPreview}/${imageName}`);
      fetch("http://localhost:3001/api/store", {
        method: "POST",
        body: formData,
      })
        .then((res) => res.json())
        .then((data) => {
          console.log("Image saved", data);
        })
        .catch((err) => {
          console.error("Error saving image", err);
        });
    }, "image/png");
  });
}

export function getContextsSaveData(allContextMerged: GlobalContextMerged): PartialGlobalContextMerged {
  const { trackLaneContext_GetSavedValues, settingsContext_GetSavedValues, dataContext_GetSavedData, pianoRoll_GetSavedValues, mediaContext_GetSavedValues } = allContextMerged;
  const trSaveData = trackLaneContext_GetSavedValues();
  const wsSaveData = settingsContext_GetSavedValues();
  const dtSaveData = dataContext_GetSavedData();
  const prSaveData = pianoRoll_GetSavedValues();
  const mmSaveData = mediaContext_GetSavedValues();
  let mergedData = { ...trSaveData, ...wsSaveData, ...dtSaveData, ...prSaveData, ...mmSaveData };
  return mergedData;
}

export function saveProject(allContextMerged: any, projName: string | null = null) {
  const { projectName, setHasSaved, projectId, setAlert, pathToProjects, regions } = allContextMerged;
  const mergedData = getContextsSaveData(allContextMerged);
  if (!projName) projName = projectName;
  const { loadedProjects } = allContextMerged;
  let folderName = null;
  if (Array.isArray(loadedProjects)) {
    const found = loadedProjects.find((p: any) => p.id === projectId);
    if (found && found.folder) {
      folderName = found.folder;
    }
  }
  if (!folderName) folderName = projName;

  const pathToFolder = `${pathToProjects}/${folderName}`;
  const fileBlob = new Blob([JSON.stringify(mergedData)], { type: "application/json" });
  const formData = new FormData();
  formData.append("file", fileBlob, "settings.json");
  formData.append("path", pathToFolder + "/settings.json");
  fetch("http://localhost:3001/api/store", {
    method: "POST",
    body: formData,
  })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAlert([]);
        saveProjectPreview(pathToFolder, "preview.png");
        saveProjectAudio(pathToFolder + "/audio/", regions);
        setAlerter(`${projName} successfully saved!`, setAlert, "Success");
        loadProjects(allContextMerged);
        setHasSaved(true);
      } else {
        const errMsg = data.error || res.statusText || `Error code: ${res.status}`;
        setAlerter(`An error occured while saving '${projName}'... ${errMsg}`, setAlert, "Warning");
        console.error("Error saving project", errMsg);
      }
    })
    .catch((err) => {
      setAlerter(`An error occured while saving '${projName}'... ${err.message}`, setAlert, "Warning");
      console.error("Error saving project", err);
    });
}
