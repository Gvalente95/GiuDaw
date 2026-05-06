import { useGlobalContext, useGlobalContextMerged, useSettingsContext } from "contexts/_index";
import { useEffect, useRef } from "react";
import { getContextsSaveData } from "services/project";
import { onNewProject } from "services/project/init";
import { onSaveAction } from "services/RedoManager";

function useLoad() {
  const allContext = useGlobalContext();
  const allContextMerged = useGlobalContextMerged();
  const { projectName, ref } = useSettingsContext();
  const projectNameRef = useRef(projectName);

  useEffect(() => {
    projectNameRef.current = projectName;
  }, [projectName]);

  useEffect(() => {
    if (ref.current) ref.current.focus();
    document.title = "GiuDaw";
    onNewProject(allContextMerged, allContext);
    onSaveAction(allContextMerged, getContextsSaveData(allContextMerged));
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (projectNameRef.current !== "new_project") {
        localStorage.setItem("projectName", projectNameRef.current);
        console.warn("saved current project name: " + projectNameRef.current + " in local storage");
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    // eslint-disable-next-line
  }, []);
}

export default useLoad;
