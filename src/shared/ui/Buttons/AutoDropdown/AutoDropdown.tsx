import { type CSSProperties } from "react";
import type { EditAutoParam } from "models/track/type";

import { useDataContext } from "contexts/_index";
import { Automation, findAutomation } from "models/Automation";
import { DropDownMenuButton } from "shared/ui";

import displayIcon from "assets/img/icons/automation/nodes.svg";
import enabledIcon from "assets/img/icons/toggle/on.svg";

import "./style.css";
import { toColoredSvgDataUrl } from "../iconMaskStyle";

export interface AutoDropdownProps {
    automations: Automation[];
    editParam: EditAutoParam;
    onChange: (a: string) => void;
    style?: CSSProperties;
    isGlobal?: boolean;
}

export function AutoDropdown({
    automations,
    editParam,
    onChange,
    style = {},
    isGlobal = false,
}: AutoDropdownProps) {
    const { setTracks } = useDataContext();

    function getAutomOptions() {
        var baseAutomationParams = automations.map((d: Automation) => ({
            param: d.param,
            state: d.active,
        }));
        var options = isGlobal
            ? baseAutomationParams
            : [
                  ...baseAutomationParams,
                  { param: "all", state: true },
                  { param: "none", state: true },
              ];
        return options.map((p) => {
            return {
                label: `${p.param}`,
                onUse: () => {
                    if (onChange) onChange(p.param);
                },
                isSelected: p.param === editParam.param,
            };
        });
    }
    var params = getAutomOptions();

    const paramName = editParam.param;
    const isAll = paramName === "all";
    const automation = isAll ? automations[0] : findAutomation(automations, paramName);
    const displayIconUrl = toColoredSvgDataUrl(
        displayIcon,
        editParam.shown ? "rgb(111, 204, 214)" : "rgba(255, 255, 255, 0.26)",
    );
    const activeIconUrl = toColoredSvgDataUrl(
        enabledIcon,
        automation?.active ? "rgb(214, 140, 111)" : "rgba(255, 255, 255, 0.24)",
    );

    function onDisplayMouseDown(e: React.MouseEvent<HTMLDivElement>) {
        e.preventDefault();
        e.stopPropagation();
        editParam.shown = !editParam.shown;
    }

    function onActiveMouseDown(e: React.MouseEvent<HTMLDivElement>) {
        e.preventDefault();
        e.stopPropagation();
        if (!automation) return;
        automation.active = !automation.active;
        if (isAll) {
            for (const a of automations.filter((a) => a !== automation)) {
                a.active = automation.active;
            }
        }
        setTracks((prev) => [...prev]);
    }

    function onSideButtonKeyDown(
        e: React.KeyboardEvent<HTMLDivElement>,
        cb: (e: React.MouseEvent<HTMLDivElement>) => void,
    ) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        cb(e as unknown as React.MouseEvent<HTMLDivElement>);
    }

    return (
        <div className="auto-dropdown" style={style}>
            <div className="auto-dropdown__dropdown">
                <DropDownMenuButton
                    label={`${paramName}`}
                    options={params}
                    style={{
                        borderRadius: "0%",
                        width: "100%",
                        height: "100%",
                        fontSize: "8px",
                    }}
                />
            </div>

            {automation !== undefined && (
                <div className="auto-dropdown__toggle">
                    <div
                        className={`auto-dropdown__side-btn auto-dropdown__toggle-display${editParam.shown ? " auto-dropdown__side-btn--on" : ""}`}
                        role="button"
                        tabIndex={0}
                        title={`${editParam.shown ? "Hide" : "Show"} automations`}
                        onMouseDown={onDisplayMouseDown}
                        onKeyDown={(e) => onSideButtonKeyDown(e, onDisplayMouseDown)}
                    >
                        <img
                            className="auto-dropdown__side-btn-icon"
                            src={displayIconUrl}
                            alt=""
                            aria-hidden="true"
                        />
                    </div>

                    <div
                        className={`auto-dropdown__side-btn auto-dropdown__toggle-active${automation.active ? " auto-dropdown__side-btn--on" : ""}`}
                        role="button"
                        tabIndex={0}
                        title={`${automation.active ? "Disable" : "Enable"} '${automation.param}' automations`}
                        onMouseDown={onActiveMouseDown}
                        onKeyDown={(e) => onSideButtonKeyDown(e, onActiveMouseDown)}
                    >
                        <img
                            className="auto-dropdown__side-btn-icon"
                            src={activeIconUrl}
                            alt=""
                            aria-hidden="true"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default AutoDropdown;
