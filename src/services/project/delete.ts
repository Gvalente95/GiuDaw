import { GlobalContextMerged } from "contexts/Global_Context";
import { setAlerter } from "shared/ui";
import { loadProjects } from "./load";

export function deleteProject(allContextMerged: GlobalContextMerged, FolderPath: string) {
  const { setAlert, pathToProjects } = allContextMerged;
  let relPath = FolderPath.startsWith("/") ? FolderPath.slice(1) : FolderPath;
  if (relPath.startsWith(pathToProjects)) {
    relPath = relPath.slice(pathToProjects.length);
    if (relPath.startsWith("/")) relPath = relPath.slice(1);
  }
  const url = `http://localhost:3001/projects/${relPath}`;
  fetch(url, { method: "DELETE" })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAlerter(`Project deleted: ${relPath}`, setAlert, "Success");
        loadProjects(allContextMerged);
      } else {
        const errMsg = data.error || res.statusText || `Error code: ${res.status}`;
        setAlerter(`Error deleting project: ${errMsg}`, setAlert, "Warning");
        console.error("Error deleting project - " + relPath, errMsg);
      }
    })
    .catch((err) => {
      setAlerter(`Error deleting project: ${url}`, setAlert, "Warning");
      console.error("Error deleting project", err);
    });
}
