import { Menu } from "@headlessui/react";

import { InfoBox } from "shared/ui";
import { getIconMaskStyle } from "../iconMaskStyle";

import "./IconButton.css";

interface IconButtonProps {
  icon: string;
  label?: string | null;
  style?: React.CSSProperties;
  onClick: any;
  info?: string | null;
  iconColor?: string;
  className?: string;
}
export function IconButton({ icon, label = null, style = {}, info = null, onClick, iconColor = "var(--sixtinary-color)", className }: IconButtonProps) {
  const hasIconAndLabel = Boolean(icon && label);
  const iconMaskStyle: React.CSSProperties = getIconMaskStyle(icon, iconColor);
  const buttonContent = (
    <Menu>
      <div className={`button ui-icon-button${hasIconAndLabel ? " ui-icon-button--with-label" : ""}${className ? " " + className : ""}`} onClick={onClick} style={style}>
        {icon && <span aria-hidden="true" className="ui-icon-button__icon" style={iconMaskStyle} />}
        {label && (
          <span style={{ color: iconColor }} className={`ui-icon-button__label${hasIconAndLabel ? " ui-icon-button__label--under" : ""}`}>
            {label}
          </span>
        )}
      </div>
    </Menu>
  );

  return <div>{info ? <InfoBox info={info}>{buttonContent}</InfoBox> : buttonContent}</div>;
}

export default IconButton;
