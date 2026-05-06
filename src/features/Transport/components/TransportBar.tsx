import { SettingsDropdown } from "./TransportPlayer/SettingsDropdown";
import TransportPlayer from "./TransportPlayer/TransportPlayer";
import ProjectDropdown from "./ProjectDropDown/ProjectDropDown";

import "style/Panel.css";
import "./style.css";


function TransportBar() {
    return (
        <div className="panel" id="TransportBar">
            <div className="tb-transport-bar__left">
                <SettingsDropdown />
            </div>

            <div className="tb-transport-bar__center">
                <TransportPlayer />
            </div>
            <div className="tb-transport-bar__right">
                <ProjectDropdown />
            </div>
        </div>
    );
}

export default TransportBar;
