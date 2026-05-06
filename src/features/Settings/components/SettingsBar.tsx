import { CloseButton, SimpleButton } from "shared/ui";
import ProjectTitle from "./ProjectTitle";

import "style/Panel.css";

function SettingsBar() {
  return (
    <div
      className="ds "
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        width: "100%",
        textAlign: "center",
      }}
    >
      <ProjectTitle />
    </div>
  );
}

export default SettingsBar;
