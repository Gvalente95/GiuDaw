import * as Tone from "tone";
import type { GlobalContext, GlobalContextMerged, PartialGlobalContextMerged } from "contexts/Global_Context";
import type { Region, AudioRegion } from "models/region/type";

import { setAlerter } from "shared/ui";
import { updateSnapValue } from "utils";
import { updateAudioRegionDisplay } from "models/region/utils";

export function loadProjectAudioFiles(allContextObj: GlobalContext, projectName: string, loadData: PartialGlobalContextMerged) {
  const allContextMerged = Object.values(allContextObj).reduce((acc, ctx) => ({ ...acc, ...ctx }), {});
  const { apiGetProjects, apiListFiles, pathToProjects, setRegions, setAlert } = allContextMerged;
  const pathToFiles = `${projectName}/audio/`;
  const listCall = apiListFiles + pathToProjects + "/" + pathToFiles;
  fetch(listCall)
    .then(async (res) => {
      if (res.status === 404 || res.status === 500) {
        setAlerter("No audio files found for this project (audio folder missing)", setAlert, "Info");
        return;
      }
      if (!res.ok) {
        setAlerter(`Error loading audio files: HTTP ${res.status}`, setAlert, "Error");
        return;
      }
      const files = await res.json();
      const audioCtx = Tone.getContext().rawContext;
      let failedFiles: string[] = [];
      let loadedCount = 0;
      const loadedAudio = await Promise.all(
        files.map(async (fileName: string) => {
          const match = fileName.match(/(\d+)\.wav$/);
          if (!match) {
            failedFiles.push(fileName + " (bad name)");
            return null;
          }
          const id = parseInt(match[1], 10);
          const regionData = loadData.regions.find((r: Region) => r.type === "audio" && r.id === id);
          if (!regionData) {
            failedFiles.push(fileName + " (no region)");
            return null;
          }
          const fileUrl = apiGetProjects + pathToFiles + fileName;
          try {
            const buffer = await fetch(fileUrl)
              .then((res) => res.arrayBuffer())
              .then((arrayBuffer) => audioCtx.decodeAudioData(arrayBuffer));
            loadedCount++;
            return { id, buffer };
          } catch (err) {
            failedFiles.push(fileName + " (decode error)");
            return null;
          }
        }),
      );

      const loadedById = new Map<number, AudioBuffer>((loadedAudio.filter(Boolean) as Array<{ id: number; buffer: AudioBuffer }>).map((item) => [item.id, item.buffer]));

      // Patch decoded buffers onto already-hydrated regions to preserve all existing metadata/state.
      setRegions((prev: Region[]) =>
        prev.map((region) => {
          if (region.type !== "audio") return region;
          const buffer = loadedById.get(region.id);
          if (!buffer) return region;
          const updated = { ...region, audioBuffer: buffer } as AudioRegion;
          updateAudioRegionDisplay(updated, allContextMerged);
          return updated;
        }),
      );

      if (loadedCount < loadData.regions.filter((r: Region) => r.type === "audio").length) {
        setAlerter(`Some audio files could not be loaded: ${failedFiles.join(", ")}`, setAlert, "Warning");
      } else {
        if (failedFiles.length) setAlerter(`All audio files loaded successfully (${loadedCount}) but ${failedFiles.join(", ")} not in project`, setAlert, "Success");
        else setAlerter(`All audio files loaded successfully (${loadedCount})`, setAlert, "Success");
      }
    })
    .catch((err) => {
      setAlerter("Error loading audio files: " + err, setAlert, "Error");
    });
}

export function loadProjects(allcontextMerged: GlobalContextMerged, callback?: (v: any) => void) {
  const { setAlert, apiGetProjects, setLoadedProjects, apiListFiles, pathToProjects } = allcontextMerged;

  const apiListProjectsCall = apiListFiles + pathToProjects;
  // Step 1: fetch the list of subfolders (project directories)
  fetch(apiListProjectsCall)
    .then((res) => res.json())
    .then(async (projectFolders) => {
      if (!Array.isArray(projectFolders)) projectFolders = [];
      // Step 2: for each folder, fetch project.json and preview.png
      const projects = await Promise.all(
        projectFolders.map(async (fileName: string) => {
          const projectJsonUrl = apiGetProjects + fileName;
          let projectData = null;
          try {
            const res = await fetch(projectJsonUrl);
            if (res.ok) projectData = await res.json();
          } catch {}
          if (!projectData) return null;
          const previewUrl = apiGetProjects + fileName.replace(/settings\.json$/, "preview.png");
          let previewExists = false;
          try {
            const res = await fetch(previewUrl, { method: "HEAD" });
            previewExists = res.ok;
          } catch {}
          return {
            ...projectData,
            fileName,
            preview: previewExists ? previewUrl : null,
          };
        }),
      );
      const filtered = projects.filter(Boolean);
      setLoadedProjects(filtered);
      const names = filtered.map((f) => f.projectName).join(",");
      setAlerter("Project library loaded from folders: " + names, setAlert, "Success");
      if (callback) callback(filtered);
    })
    .catch((err) => {
      setAlerter("Error loading Projects folders: " + err, setAlert, "Error");
      console.warn("Error loading projects " + err);
    });
}

export function reloadAllContexts(data: PartialGlobalContextMerged | GlobalContextMerged, allContextObj: GlobalContext) {
  const { settingsContext, trackPanelContext, dataContext, pianoRollContext, mixerContext, playbackContext } = allContextObj;

  settingsContext.settingsContext_Load(data);
  trackPanelContext.trackLaneContext_Load(data, playbackContext.isPaused);
  dataContext.dataContext_Load(data);
  pianoRollContext.pianoRollContext_Load(data);
  mixerContext.MixerContext_Load(data);
  playbackContext.playbackContext_Load(data as any);
  updateSnapValue(settingsContext.setSnapValue, data.bpm, data.snapBeatFactor);
}

export function loadFromData(data: PartialGlobalContextMerged, allContextObj: GlobalContext) {
  const { mediaContext } = allContextObj;

  reloadAllContexts(data, allContextObj);
  mediaContext.mediaContext_Reset();
  batchUploadFiles(allContextObj);
  loadProjectAudioFiles(allContextObj, data.projectName, data);
  const scheme = data.schemeTheme;
  if (scheme !== "default") document.body.classList.add(`theme-${scheme}`);
}

export function batchUploadFiles(allContext: GlobalContext) {
  const { settingsContext, mediaContext, apiContext } = allContext;
  const { setAlert } = settingsContext;
  const { setAudioBuffers, setFiles, setLoading, setError, setSelectedFilePath } = mediaContext;
  const { apiListFiles, apiGetUserAudioLibrary, pathToUserLibrary } = apiContext;
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
    setError("Server did not respond in time.");
    setLoading(false);
  }, 10000); // 10 seconds

  fetch(apiListFiles + pathToUserLibrary, { signal: controller.signal })
    .then((res) => {
      clearTimeout(timeout);
      return res.json();
    })
    .then((fileList) => {
      if (!Array.isArray(fileList)) {
        console.error("Invalid fileList from API:", fileList);
        setFiles([]);
        setError("Invalid fileList from API:" + fileList.error);
        setLoading(false);
        setAlerter("Error uploading library in " + apiListFiles + pathToUserLibrary, setAlert, "Error");
        return;
      }
      setError(null);
      const audioExtensions = [".wav", ".mp3", ".ogg", ".flac", ".m4a"];
      const audioFiles = fileList.filter((filePath) => audioExtensions.some((ext) => filePath.toLowerCase().endsWith(ext)));
      if (typeof setFiles === "function") setFiles(audioFiles);
      Promise.all(
        audioFiles.map((filePath) =>
          fetch(apiGetUserAudioLibrary + filePath)
            .then((res) => res.arrayBuffer())
            .then((buffer) =>
              Tone.getContext()
                .rawContext.decodeAudioData(buffer)
                .then((decoded) => ({ filePath, decoded }))
                .catch(() => ({ filePath, decoded: null })),
            ),
        ),
      ).then((results) => {
        const bufferMap: Record<string, AudioBuffer> = {};
        results.forEach(({ filePath, decoded }) => {
          if (decoded) bufferMap[filePath] = decoded;
        });
        setAudioBuffers(bufferMap);
        setSelectedFilePath(results[0].filePath);
        setAlerter("Audio Files successfully uploaded from " + apiListFiles + pathToUserLibrary, setAlert, "Success");
        setLoading(false);
      });
    })
    .catch((err) => {
      clearTimeout(timeout);
      if (err.name === "AbortError") setError("Server did not respond in time.");
      else setError("Network error: " + err.message);
      setAlerter("Error uploading library in " + apiListFiles + pathToUserLibrary, setAlert, "Error");
      setLoading(false);
    });
}
