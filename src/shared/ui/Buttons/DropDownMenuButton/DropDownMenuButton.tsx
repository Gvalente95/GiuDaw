import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { useEffect, useRef, useState } from "react";
import { toColoredSvgDataUrl } from "../iconMaskStyle";

import { useSettingsContext } from "contexts/Settings_Context";

import "./DropdownMenu.css";

export function getDropDownMenuOption(
    label: string,
    onUse: (e: MouseEvent) => void,
    isSelected: boolean = false,
    subOptions: DropDownMenuOption[] = [],
): DropDownMenuOption {
    return { label, onUse, isSelected, options: subOptions };
}
export interface DropDownMenuOption {
    label: string;
    onUse?: (e: MouseEvent) => void;
    options?: DropDownMenuOption[];
    isSelected?: boolean;
}

function isDropdownDebugEnabled(): boolean {
    if (typeof window === "undefined") return false;
    const debugFlag = (window as unknown as { __DEBUG_DROPDOWN_SUBOPTIONS__?: boolean })
        .__DEBUG_DROPDOWN_SUBOPTIONS__;
    return debugFlag === true;
}

function logDropdownDebug(message: string, payload?: unknown) {
    if (!isDropdownDebugEnabled()) return;
    if (payload !== undefined) {
        console.debug(`[DropDownMenuButton] ${message}`, payload);
        return;
    }
    console.debug(`[DropDownMenuButton] ${message}`);
}

function summarizeOptionsTree(
    options: DropDownMenuOption[],
    depth = 0,
): Array<{ depth: number; label: string; childCount: number }> {
    return options.flatMap((opt) => {
        const children = Array.isArray(opt.options) ? opt.options : [];
        return [
            { depth, label: opt.label, childCount: children.length },
            ...summarizeOptionsTree(children, depth + 1),
        ];
    });
}

interface DropDownMenuButtonProps {
    label?: string | null;
    options: DropDownMenuOption[];
    icon?: string | null;
    style?: React.CSSProperties;
    fillColor?: string;
    subOptionsWidth?: number | null;
    fitLabelToHeight?: boolean;
    isActive?: boolean;
    onActiveChange?: ((e: MouseEvent) => void) | null;
}

function toDarkerColor(
    color: string,
    factor: number = 0.86,
    minAlpha?: number,
): string | undefined {
    const rgbaMatch = color.trim().match(/^rgba?\(([^)]+)\)$/i);
    if (rgbaMatch) {
        const channels = rgbaMatch[1]
            .split(",")
            .map((part) => Number.parseFloat(part.trim()))
            .filter((v) => Number.isFinite(v));
        if (channels.length >= 3) {
            const r = Math.max(0, Math.min(255, Math.round(channels[0] * factor)));
            const g = Math.max(0, Math.min(255, Math.round(channels[1] * factor)));
            const b = Math.max(0, Math.min(255, Math.round(channels[2] * factor)));
            const a = channels[3];
            if (typeof a === "number") {
                const alpha = typeof minAlpha === "number" ? Math.max(a, minAlpha) : a;
                return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
            }
            return `rgb(${r}, ${g}, ${b})`;
        }
    }

    const hex = color.trim().replace(/^#/, "");
    const normalized =
        hex.length === 3
            ? hex
                  .split("")
                  .map((c) => c + c)
                  .join("")
            : hex;

    if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return undefined;

    const r = Math.max(
        0,
        Math.min(255, Math.round(Number.parseInt(normalized.slice(0, 2), 16) * factor)),
    );
    const g = Math.max(
        0,
        Math.min(255, Math.round(Number.parseInt(normalized.slice(2, 4), 16) * factor)),
    );
    const b = Math.max(
        0,
        Math.min(255, Math.round(Number.parseInt(normalized.slice(4, 6), 16) * factor)),
    );

    return `rgb(${r}, ${g}, ${b})`;
}

function DropdownMenuOptionNode({
    option,
    subOptionsWidth,
    menuStyle,
    close,
    isFocused = false,
    depth = 0,
    path = option.label,
}: {
    option: DropDownMenuOption;
    subOptionsWidth: number | null;
    menuStyle?: React.CSSProperties;
    close?: () => void;
    isFocused?: boolean;
    depth?: number;
    path?: string;
}) {
    const hasSubOptions = Array.isArray(option.options) && option.options.length > 0;

    if (hasSubOptions) {
        logDropdownDebug(
            `render node depth=${depth} path=${path} childCount=${option.options!.length}`,
        );
    }

    return (
        <div
            className="ui-dropdown-menu__entry"
            style={{ width: subOptionsWidth ?? "100%" }}
            data-dd-depth={depth}
            data-dd-path={path}
        >
            <button
                className={[
                    "ui-dropdown-menu__item",
                    option.isSelected && "ui-dropdown-menu__item--selected",
                    isFocused && "ui-dropdown-menu__item--active",
                    hasSubOptions && "ui-dropdown-menu__item--has-children",
                ]
                    .filter(Boolean)
                    .join(" ")}
                style={{
                    width: subOptionsWidth ? `${subOptionsWidth}px` : "100%",
                    minWidth: subOptionsWidth ? `${subOptionsWidth}px` : undefined,
                    fontSize: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
                type="button"
                onMouseEnter={() => {
                    logDropdownDebug(
                        `hover item depth=${depth} path=${path} hasSubOptions=${hasSubOptions}`,
                    );
                }}
                onMouseDown={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    logDropdownDebug(
                        `mousedown item depth=${depth} path=${path} hasSubOptions=${hasSubOptions}`,
                    );
                    if (option.onUse) option.onUse(event.nativeEvent);
                    if (!hasSubOptions && close) close();
                }}
            >
                <span>{option.label}</span>
                {hasSubOptions && <span className="ui-dropdown-menu__chevron">▶</span>}
            </button>

            {hasSubOptions && (
                <div
                    className="ui-dropdown-menu__submenu"
                    style={{
                        ...(menuStyle ?? {}),
                        width: subOptionsWidth ? `${subOptionsWidth}px` : undefined,
                        minWidth: subOptionsWidth ? `${subOptionsWidth}px` : undefined,
                    }}
                >
                    {option.options!.map((subOption, idx) => (
                        <DropdownMenuOptionNode
                            key={`${subOption.label}-${idx}`}
                            option={subOption}
                            subOptionsWidth={subOptionsWidth}
                            menuStyle={menuStyle}
                            close={close}
                            depth={depth + 1}
                            path={`${path} > ${subOption.label}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export function DropdownMenuSubOption({
    option,
    idx,
    subOptionsWidth,
    menuStyle,
}: {
    option: DropDownMenuOption;
    idx: number;
    subOptionsWidth: number | null;
    menuStyle?: React.CSSProperties;
}) {
    return (
        <MenuItem key={idx}>
            {({ focus, close }) => (
                <DropdownMenuOptionNode
                    option={option}
                    subOptionsWidth={subOptionsWidth}
                    menuStyle={menuStyle}
                    close={close}
                    isFocused={focus}
                    depth={0}
                    path={option.label}
                />
            )}
        </MenuItem>
    );
}

export function DropDownMenuButton({
    label,
    options,
    icon = null,
    style,
    fillColor,
    subOptionsWidth = null,
    fitLabelToHeight = false,
    isActive = true,
    onActiveChange = null,
}: DropDownMenuButtonProps) {
    const { setContextMenuData } = useSettingsContext();
    const hasIconAndLabel = Boolean(icon && label);
    const hasActiveToggle = typeof onActiveChange === "function";
    const iconSrc: string | undefined =
        typeof icon === "string" ? toColoredSvgDataUrl(icon, "var(--contrast)") : undefined;
    const menuButtonRef = useRef<HTMLButtonElement | null>(null);
    const [buttonHeight, setButtonHeight] = useState<number>(0);
    const [buttonWidth, setButtonWidth] = useState<number>(0);
    const hasExplicitWidth = style?.width !== undefined;
    const hasExplicitHeight = style?.height !== undefined;
    const hasExplicitFontSize = style?.fontSize !== undefined;

    const { width, height, ...buttonStyleFromProps } = style ?? {};
    const menuWrapperStyle: React.CSSProperties | undefined =
        hasExplicitWidth || hasExplicitHeight
            ? { ...(hasExplicitWidth ? { width } : {}), ...(hasExplicitHeight ? { height } : {}) }
            : undefined;
    const subButtonsWidth = subOptionsWidth ?? buttonWidth;
    const childFillColor = fillColor
        ? (toDarkerColor(fillColor, 0.86, 0.92) ?? fillColor)
        : undefined;
    const childHoverFillColor = childFillColor
        ? (toDarkerColor(childFillColor, 0.9, 0.96) ?? childFillColor)
        : undefined;
    const menuButtonStyle: React.CSSProperties | undefined = {
        ...buttonStyleFromProps,
        ...(fillColor ? { backgroundColor: fillColor } : {}),
        ...(hasExplicitWidth ? { width: "100%" } : {}),
        ...(hasExplicitHeight ? { height: "100%", minHeight: 0 } : {}),
    };
    const childMenuStyle: React.CSSProperties | undefined = childFillColor
        ? {
              ["--ui-dropdown-child-bg" as string]: childFillColor,
              ["--ui-dropdown-child-hover-bg" as string]: childHoverFillColor,
          }
        : undefined;

    useEffect(() => {
        const element = menuButtonRef.current;
        if (!element) return;

        const updateSize = () => {
            const nextWidth = element.getBoundingClientRect().width;
            const nextHeight = element.getBoundingClientRect().height;
            if (nextWidth > 0) setButtonWidth(nextWidth);
            if (nextHeight > 0) setButtonHeight(nextHeight);
        };

        updateSize();

        const resizeObserver = new ResizeObserver(updateSize);
        resizeObserver.observe(element);
        window.addEventListener("resize", updateSize);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener("resize", updateSize);
        };
    }, []);

    const explicitFontSizePx = (() => {
        if (!hasExplicitFontSize) return undefined;
        const raw = style?.fontSize;
        if (typeof raw === "number") return raw;
        if (typeof raw === "string") {
            const parsed = Number.parseFloat(raw);
            if (Number.isFinite(parsed)) return parsed;
        }
        return undefined;
    })();

    const maxFontSizeFromHeight =
        buttonHeight > 0
            ? Math.max(7, Math.round(buttonHeight * (hasIconAndLabel ? 0.28 : 0.44)))
            : undefined;
    const targetFontSize = (() => {
        if (explicitFontSizePx != null) {
            if (maxFontSizeFromHeight == null) return explicitFontSizePx;
            return Math.min(explicitFontSizePx, maxFontSizeFromHeight);
        }
        if (fitLabelToHeight && maxFontSizeFromHeight != null) {
            return Math.min(hasIconAndLabel ? 9 : 13, maxFontSizeFromHeight);
        }
        if ((hasExplicitWidth || hasExplicitHeight) && maxFontSizeFromHeight != null) {
            return Math.min(13, maxFontSizeFromHeight);
        }
        return undefined;
    })();

    const labelStyle: React.CSSProperties | undefined =
        targetFontSize != null ? { fontSize: `${targetFontSize}px` } : undefined;

    return (
        <Menu>
            <div
                className={`ui-dropdown-menu${!isActive ? " ui-dropdown-menu--inactive" : ""}`}
                style={menuWrapperStyle}
                onMouseEnter={() => {
                    logDropdownDebug("menu open options tree", summarizeOptionsTree(options));
                }}
            >
                <MenuButton
                    ref={menuButtonRef}
                    disabled={!isActive}
                    style={menuButtonStyle}
                    onClick={() => {}}
                    className={`button ui-dropdown-menu__button ui-dropdown-menu__button--with-chevron${hasIconAndLabel ? " ui-dropdown-menu__button--with-label" : ""}${hasActiveToggle ? " ui-dropdown-menu__button--closable" : ""}`}
                >
                    {icon &&
                        (typeof icon === "string" ? (
                            <img
                                aria-hidden="true"
                                className={`ui-dropdown-menu__icon${hasIconAndLabel ? " ui-dropdown-menu__icon--stacked" : ""}`}
                                src={iconSrc}
                                alt=""
                            />
                        ) : (
                            <span
                                className={`ui-dropdown-menu__icon-node${hasIconAndLabel ? " ui-dropdown-menu__icon-node--stacked" : ""}`}
                            >
                                {icon}
                            </span>
                        ))}
                    <span
                        style={labelStyle}
                        className={`ui-dropdown-menu__label${hasIconAndLabel ? " ui-dropdown-menu__label--under" : ""}`}
                    >
                        {label}
                    </span>
                    {label !== "▾" && (
                        <span className="ui-dropdown-menu__chevron" aria-hidden="true">
                            ▾
                        </span>
                    )}
                </MenuButton>
                {hasActiveToggle && (
                    <button
                        type="button"
                        className="ui-dropdown-menu__close-button"
                        onMouseDown={(event) => {
                            setContextMenuData(null);
                            onActiveChange(event.nativeEvent);
                        }}
                    >
                        ×
                    </button>
                )}
                {isActive && (
                    <MenuItems
                        anchor="bottom start"
                        className="ui-dropdown-menu__dropdown"
                        style={
                            subButtonsWidth > 0
                                ? {
                                      width: `${subButtonsWidth}px`,
                                      minWidth: `${subButtonsWidth}px`,
                                      ...(childMenuStyle ?? {}),
                                  }
                                : childMenuStyle
                        }
                    >
                        {options.map((option, idx) => (
                            <DropdownMenuSubOption
                                option={option}
                                idx={idx}
                                subOptionsWidth={subOptionsWidth}
                                menuStyle={childMenuStyle}
                            />
                        ))}
                    </MenuItems>
                )}
            </div>
        </Menu>
    );
}

export default DropDownMenuButton;
