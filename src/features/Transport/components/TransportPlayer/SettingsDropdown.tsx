import { DropDownMenuButton, getDropDownMenuOption, DropDownMenuOption } from "shared/ui";

import icon from "assets/img/icons/settings.svg";
import { useMemo, useState } from "react";
import { useGlobalContextMerged, usePlaybackContext, useSettingsContext } from "contexts/_index";
import { getSchemesFromCss } from "shared/ui";
import KeyBindingsContainer from "../KeyBindingsContainer/KeyBindingsContainer";
import { saveProject } from "services/project";
import InputPrompt from "shared/ui/Prompt/Input/InputPrompt";
import ProjectPreview from "../ProjectDropDown/ProjectsPreview/ProjectsPreview";
import { togglePlayback } from "services/playback/togglePlayback";

export function SettingsDropdown() {
  const allContextMerged = useGlobalContextMerged();
  const { schemeTheme, setSchemeTheme, setProjectName, projectName } = useSettingsContext();
  const { isPaused } = usePlaybackContext();
  const [showKeyBindings, setShowKeyBindings] = useState(false);
  const [inSaveAsPrompt, setInSave] = useState(false);
  const [inNewProjectPrompt, setInNewProject] = useState(false);
  const [inProjectListPrompt, setInProjectList] = useState(false);

  const schemes = useMemo(() => getSchemesFromCss(), []);

  function onStart() {
    if (!isPaused) togglePlayback(allContextMerged);
  }
  function getProjectOptions(): DropDownMenuOption[] {
    const options = [
      getDropDownMenuOption("Load", () => setInProjectList(true)),
      getDropDownMenuOption("New", () => setInNewProject(true)),
      getDropDownMenuOption("Save", () => saveProject(allContextMerged)),
      getDropDownMenuOption("Save As", () => setInSave(true)),
    ];
    return options;
  }
  function getKeyBindingsOptions(): DropDownMenuOption[] {
    var options = [
      getDropDownMenuOption("Reset", () => {}),
      getDropDownMenuOption("Edit", () => {
        setShowKeyBindings((prev) => !prev);
      }),
    ];
    return options;
  }
  function getSchemesOptions(): DropDownMenuOption[] {
    return schemes.map((s) => getDropDownMenuOption(s, () => setSchemeTheme(s), schemeTheme === s));
  }
  function getSettinsOptions(): DropDownMenuOption[] {
    const options: DropDownMenuOption[] = [];
    options.push(getDropDownMenuOption("Schemes", () => {}, false, getSchemesOptions()));
    options.push(getDropDownMenuOption("KeyBinding", () => {}, false, getKeyBindingsOptions()));
    options.push(getDropDownMenuOption("Project", () => {}, false, getProjectOptions()));
    return options;
  }
  return (
    <div>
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
          onConfirm={(v: any) => {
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
          onConfirm={(v: any) => {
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
      <DropDownMenuButton subOptionsWidth={100} icon={icon} options={getSettinsOptions()} />
      {showKeyBindings && <KeyBindingsContainer setShowKeyBindings={setShowKeyBindings} />}
    </div>
  );
}
