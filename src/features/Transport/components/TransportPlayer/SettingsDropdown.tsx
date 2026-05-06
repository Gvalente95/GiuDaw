import {
    DropDownMenuButton,
    getDropDownMenuOption,
    DropDownMenuOption,
    ToggleButton,
    setContextMenu,
} from "shared/ui";

import icon from "assets/img/icons/settings.svg";
import { useMemo, useState } from "react";
import { useGlobalContextMerged, usePlaybackContext, useSettingsContext } from "contexts/_index";
import { getSchemesFromCss } from "shared/ui";
import KeyBindingsContainer from "../KeyBindingsContainer/KeyBindingsContainer";
import { saveProject } from "services/project";
import InputPrompt from "shared/ui/Prompt/Input/InputPrompt";
import ProjectPreview from "../ProjectDropDown/ProjectsPreview/ProjectsPreview";
import { togglePlayback } from "services/playback/togglePlayback";
import {
    ContextMenuOption,
    ctxOptionsParent,
    ctxSimpleOption,
} from "shared/ui/Containers/ContextMenu";
import { ContextOptions } from "html2canvas/dist/types/core/context";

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
    function getProjectOptions(): ContextMenuOption[] {
        const options = [
            ctxSimpleOption("Load", () => setInProjectList(true)),
            ctxSimpleOption("New", () => setInNewProject(true)),
            ctxSimpleOption("Save", () => saveProject(allContextMerged)),
            ctxSimpleOption("Save As", () => setInSave(true)),
        ];
        return options;
    }
    function getKeyBindingsOptions(): ContextMenuOption[] {
        var options = [
            ctxSimpleOption("Reset", () => {}),
            ctxSimpleOption("Edit", () => {
                setShowKeyBindings((prev) => !prev);
            }),
        ];
        return options;
    }
    function getSchemesOptions(): ContextMenuOption[] {
        return schemes.map((s) => ctxSimpleOption(s, () => setSchemeTheme(s)));
    }
    function getSettinsOptions(): ContextMenuOption[] {
        const options: ContextMenuOption[] = [];
        options.push(ctxOptionsParent("Schemes", getSchemesOptions()));
        options.push(ctxOptionsParent("KeyBinding", getKeyBindingsOptions()));
        options.push(ctxOptionsParent("Project", getProjectOptions()));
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
            <ToggleButton
                style={{ width: "40px" }}
                state={allContextMerged.contextMenuData !== null}
                icon={icon}
                onClick={(e: MouseEvent) =>
                    setContextMenu(e, getSettinsOptions(), allContextMerged.setContextMenuData)
                }
            />
            {/* <DropDownMenuButton subOptionsWidth={100} icon={icon} options={getSettinsOptions()} /> */}
            {showKeyBindings && <KeyBindingsContainer setShowKeyBindings={setShowKeyBindings} />}
        </div>
    );
}
