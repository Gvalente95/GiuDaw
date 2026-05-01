import { FocusOverlay } from "shared/ui";

import { useGlobalContext, useGlobalContextMerged } from "contexts/_index";
import { useSettingsContext } from "contexts/_index";

import { deleteProject, loadProjects, loadFromData } from "services/project";

import "./style.css";

function ProjectPreview({ onClose }: { onClose: () => void }) {
  const allContextMerged = useGlobalContextMerged();
  const allContext = useGlobalContext();
  const { loadedProjects } = useSettingsContext();

  if (!loadedProjects || !Array.isArray(loadedProjects)) return null;

  function getSizeLabel(sizeInByte: number) {
    if (sizeInByte < 1000) return sizeInByte + " b";
    else if (sizeInByte < 1000 * 1000) return (sizeInByte / 1000).toFixed(1) + " kb";
    else return (sizeInByte / (1000 * 1000)).toFixed(2) + " mb";
  }

  function handleLoad(project: any) {
    loadFromData(project, allContext);
  }
  function handleDelete(project: any) {
    deleteProject(allContextMerged, project.projectName);
    loadProjects(allContextMerged);
  }

  return (
    <FocusOverlay onClose={onClose}>
      <div className="tb-projects-preview__panel">
        <h2 className="tb-projects-preview__title">Project Library</h2>
        <div className="tb-projects-preview__list">
          {loadedProjects.map((p: any, i: number) => (
            <div key={p.projectName || i} className="tb-projects-preview__item">
              <div className="tb-projects-preview__item-main">
                {p.preview ? (
                  <img src={p.preview} alt={p.projectName + " preview"} className="tb-projects-preview__preview-image" />
                ) : (
                  <div className="tb-projects-preview__no-preview">No Preview</div>
                )}
                <div className="tb-projects-preview__meta">
                  <span className="tb-projects-preview__project-name">{p.projectName}</span>
                  <span className="tb-projects-preview__project-size">{getSizeLabel(new Blob([JSON.stringify(p)]).size)}</span>
                </div>
              </div>
              <div className="tb-projects-preview__actions">
                <button className="tb-projects-preview__button tb-projects-preview__button--load" onClick={() => handleLoad(p)}>
                  Load
                </button>
                <button className="tb-projects-preview__button tb-projects-preview__button--delete" onClick={() => handleDelete(p)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </FocusOverlay>
  );
}

export default ProjectPreview;
