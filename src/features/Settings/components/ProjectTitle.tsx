import { useSettingsContext } from "contexts/_index";

import EditableText from "shared/ui/Text/EditableText/EditableText";
import { useDataContext } from "contexts/_index";

function ProjectTitle() {
  const { projectName, setProjectName } = useSettingsContext();
  const { hasSaved } = useDataContext();

  const onRename = (v: string) => setProjectName(v);
  return (
    <EditableText
      text={projectName}
      suffix={hasSaved ? "" : "*"}
      style={{
        color: "var(--text-color)",
        fontFamily: '"Orbitron", "Eurostile", "Bank Gothic", "Roboto Mono", "Segoe UI", sans-serif',
        fontWeight: 600,
        letterSpacing: "0.03em",
        fontVariantNumeric: "tabular-nums",
        border: "1px solid var(--main-border-color)",
        padding: "0 10px",
      }}
      onRename={onRename}
    />
  );
}

export default ProjectTitle;
