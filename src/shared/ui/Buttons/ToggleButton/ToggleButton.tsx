import { InfoBox } from "shared/ui";
import { toColoredSvgDataUrl } from "../iconMaskStyle";

import "../Button.css";
import "./style.css";

interface ToggleButtonProps {
    label?: string | null;
    icon?: string | null;
    iconColor?: string;
    info?: string | null;
    onBgrColor?: string | null;
    offBgrColor?: string | null;
    style?: {};
    onClick: any;
    state: boolean;
}
export function ToggleButton({
    label,
    icon = null,
    iconColor = "var(--sixtinary-color)",
    info = null,
    onClick,
    state,
    style,
    onBgrColor = null,
    offBgrColor = null,
    ...props
}: ToggleButtonProps) {
    const hasIconAndLabel = Boolean(icon && label);
    const iconSrc: string | undefined =
        typeof icon === "string" ? toColoredSvgDataUrl(icon, iconColor) : undefined;
    var mergedStyle = {
        ...style,
    };
    const bgrColor =
        state && onBgrColor !== null
            ? onBgrColor
            : !state && offBgrColor !== null
              ? offBgrColor
              : null;
    if (bgrColor !== null) {
        mergedStyle = {
            ...mergedStyle,
            backgroundColor: bgrColor,
        };
    }

    var buttonContent = (
        <div
            className={`button ui-toggle-button${state ? "--on" : "--off"}${hasIconAndLabel ? " ui-toggle-button--with-label" : ""}`}
            style={mergedStyle}
            onMouseDown={onClick}
            {...props}
        >
            {icon &&
                (typeof icon === "string" ? (
                    <img
                        aria-hidden="true"
                        className={`ui-toggle-button__icon${hasIconAndLabel ? " ui-toggle-button__icon--stacked" : ""}`}
                        src={iconSrc}
                        alt=""
                    />
                ) : (
                    <span
                        className={`ui-toggle-button__icon-node${hasIconAndLabel ? " ui-toggle-button__icon-node--stacked" : ""}`}
                    >
                        {icon}
                    </span>
                ))}
            {label && (
                <span
                    className={`ui-toggle-button__label${hasIconAndLabel ? " ui-toggle-button__label--under" : ""}`}
                >
                    {label}
                </span>
            )}
        </div>
    );
    return info ? <InfoBox info={info}>{buttonContent}</InfoBox> : buttonContent;
}

export default ToggleButton;
