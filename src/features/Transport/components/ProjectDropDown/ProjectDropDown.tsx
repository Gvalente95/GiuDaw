import { useState } from "react";
import { useGlobalContextMerged } from "contexts/_index";

import { togglePlayback } from "services/playback/togglePlayback";
import { saveProject } from "services/project";

import { DropDownMenuButton, InputPrompt } from "shared/ui";
import { getDropDownMenuOption } from "shared/ui/Buttons/DropDownMenuButton/DropDownMenuButton";

import ProjectPreview from "./ProjectsPreview/ProjectsPreview";
import { useSettingsContext } from "contexts/_index";
import { usePlaybackContext } from "contexts/_index";

function ProjectDropdown() {
  const allContextMerged = useGlobalContextMerged();
  const { projectName, setProjectName } = useSettingsContext();
  const isPaused = usePlaybackContext();
  const [inSaveAsPrompt, setInSave] = useState(false);
  const [inNewProjectPrompt, setInNewProject] = useState(false);
  const [inProjectListPrompt, setInProjectList] = useState(false);

  function onStart() {
    if (!isPaused) togglePlayback(allContextMerged);
  }
  return (
    <>
      {inSaveAsPrompt && (
        <InputPrompt
          message="Save As"
          options={[
            {
              label: "Project Name",
              value: projectName,
            },
          ]}
          onStart={onStart}
          onQuit={() => setInSave(false)}
          onConfirm={(v) => {
            const answer = v["Project Name"];
            if (answer && answer.length) {
              setProjectName(answer);
              saveProject(allContextMerged);
              setInSave(false);
            }
          }}
        />
      )}
      {inNewProjectPrompt && (
        <InputPrompt
          message="New project"
          options={[
            {
              label: "Name",
              value: "",
            },
          ]}
          onStart={onStart}
          onConfirm={(v) => {
            const answer = v["Name"];
            if (answer && answer.length) {
              saveProject(allContextMerged);
              //   resetContexts(allContextArr);
              setProjectName(answer);
              setTimeout(() => {
                saveProject(allContextMerged);
              }, 400);
              setInNewProject(false);
            }
          }}
          onQuit={() => setInNewProject(false)}
        />
      )}
      {inProjectListPrompt && <ProjectPreview onClose={() => setInProjectList(false)} />}

      <DropDownMenuButton
        label="Project"
        options={[
          getDropDownMenuOption("New", () => setInNewProject(true)),
          getDropDownMenuOption("Save", () => saveProject(allContextMerged)),
          getDropDownMenuOption("Save", () => saveProject(allContextMerged)),
          getDropDownMenuOption("Save As", () => setInSave(true)),
          getDropDownMenuOption("Load", () => setInProjectList(true)),
        ]}
      ></DropDownMenuButton>
    </>
  );
}

export default ProjectDropdown;
