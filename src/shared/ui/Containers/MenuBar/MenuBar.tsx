import { PropsWithChildren, ReactElement } from "react";

import "./style.css";

type MenuButton = {
    label: string;
    onClick?: () => void;
    disabled?: boolean;
};
type MenuBarProps = PropsWithChildren<{
    onClose: () => void;
    onExpand: () => void;
    buttons?: MenuButton[];
    orientation: "left" | "right" | "top" | "bottom";
    children?: ReactElement | null;
}>;
export function MenuBar({ orientation = "top", buttons = [], children }: MenuBarProps) {
    const getButtonClassName = (b: MenuButton): string => {
        let className = `ui-menu-bar__button ui-menu-bar__button--${orientation}`;
        if (b.disabled) className += ` ui-menu-bar__button--disabled`;
        return className;
    };
    return (
        <div className={`menu-bar-wrapper menu-bar-wrapper--${orientation}`}>
            <div className={`ui-menu-bar ui-menu-bar--${orientation}`}>
                <div className={`ui-menu-bar__buttons ui-menu-bar__buttons--${orientation}`}>
                    {buttons.map((b) =>
                        b.onClick ? (
                            <button
                                key={`menubar_button_${b.label}`}
                                disabled={!b.disabled}
                                onClick={b.onClick}
                                className={getButtonClassName(b)}
                            >
                                {b.label}
                            </button>
                        ) : (
                            <div className="ui-menu-bar__title">{b.label}</div>
                        ),
                    )}
                </div>
            </div>
            {children}
        </div>
    );
}

export default MenuBar;
