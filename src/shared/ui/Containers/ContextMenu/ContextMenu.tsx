import { useEffect, useMemo, useRef, useState } from "react";
import { GlobalContextMerged, useGlobalContextMerged, useSettingsContext } from "contexts/_index";
import { clearTimelineLocator, placeTimelineLocator } from "utils/selection/Selection";
import { getShortcutForAction } from "services/input/utils";

import { ContextMenuOption } from "./utils/ContextMenuOption";

import "./style.css";

export interface ContextMenuData {
    event: MouseEvent;
    options: ContextMenuOption[];
    onOpen?: (() => void) | null;
    onClose?: (() => void) | null;
}
export function setContextMenu(
    event: MouseEvent,
    options: ContextMenuOption[],
    setData: (data: ContextMenuData) => void,
    onOpen: (() => void) | null = null,
    onClose: (() => void) | null = null,
) {
    event.preventDefault();
    event.stopPropagation();
    setData({ event: event, options: options, onOpen, onClose });
}
export function setContextMenuOnTimeline(
    event: MouseEvent,
    options: ContextMenuOption[],
    allContextMerged: GlobalContextMerged,
) {
    const { setContextMenuData } = allContextMerged;
    placeTimelineLocator(event, allContextMerged);
    setContextMenu(
        event,
        options,
        setContextMenuData,
        () => placeTimelineLocator(event, allContextMerged),
        () => clearTimelineLocator(allContextMerged),
    );
}

export interface ContextMenuProps {
    data: ContextMenuData;
}
export function ContextMenu({ data }: ContextMenuProps) {
    const allContextMerged = useGlobalContextMerged();
    const { setContextMenuData, KeyBinding, lastClickedPanel } = useSettingsContext();
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPos, setMenuPos] = useState({
        x: data.event.clientX + 1,
        y: data.event.clientY + 1,
    });
    const textMeasureCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const MENU_FONT_SIZE = 13;
    const MENU_ROW_PADDING_X = 32;
    const MENU_LABEL_META_GAP = 16;
    const MENU_META_GAP = 12;
    const CHEVRON_WIDTH = 10;
    const EXTRA_WIDTH_BUFFER = 10;
    const MIN_COLUMN_WIDTH = 100;

    function getItemShortcut(item: ContextMenuOption): string {
        return (
            item.shortcut ||
            (item.actionKey
                ? getShortcutForAction(KeyBinding, item.actionKey, lastClickedPanel)
                : "")
        );
    }

    function getTextWidth(text: string, fontPx = MENU_FONT_SIZE): number {
        if (!text) return 0;
        if (!textMeasureCanvasRef.current)
            textMeasureCanvasRef.current = document.createElement("canvas");
        const context = textMeasureCanvasRef.current.getContext("2d");
        if (!context) return text.length * (fontPx * 0.58);
        context.font = `${fontPx}px Arial`;
        return context.measureText(text).width;
    }

    function estimateColumnWidth(options: ContextMenuOption[]): number {
        const visible = options.filter(
            (item) =>
                item && item.label && (item.onUse || (item.options && item.options.length > 0)),
        );
        if (!visible.length) return MIN_COLUMN_WIDTH;
        const longest = visible.reduce((max, item) => {
            const shortcut = getItemShortcut(item);
            const metaRight = item.metaRight || "";
            const hasChildren = Boolean(item.options && item.options.length > 0);
            const labelWidth = getTextWidth(item.label, 13);
            const metaRightWidth = metaRight ? getTextWidth(metaRight, 12) : 0;
            const shortcutWidth = shortcut ? getTextWidth(shortcut, 12) : 0;
            const hasAnyMeta = Boolean(metaRight || shortcut);
            const metaWidth =
                metaRightWidth +
                (metaRight && shortcut ? MENU_META_GAP : 0) +
                shortcutWidth +
                (hasAnyMeta && hasChildren ? MENU_META_GAP : 0) +
                (hasChildren ? CHEVRON_WIDTH : 0);
            const totalWidth =
                labelWidth +
                MENU_LABEL_META_GAP +
                metaWidth +
                MENU_ROW_PADDING_X +
                EXTRA_WIDTH_BUFFER;
            return Math.max(max, totalWidth);
        }, 0);
        return Math.max(MIN_COLUMN_WIDTH, Math.ceil(longest));
    }

    function clampRootPosition(rootWidth: number, desiredX: number, desiredY: number) {
        const rect = menuRef.current?.getBoundingClientRect();
        const menuHeight = rect?.height ?? 0;
        const maxX = Math.max(0, window.innerWidth - rootWidth - 2);
        const maxY = Math.max(0, window.innerHeight - menuHeight - 2);
        const x = Math.max(0, Math.min(desiredX, maxX));
        const y = Math.max(0, Math.min(desiredY, maxY));
        return { x, y };
    }

    function getChildDirection(
        parentColumnLeft: number,
        parentColumnWidth: number,
        childColumnWidth: number,
    ): "left" | "right" {
        const rightStart = parentColumnLeft + parentColumnWidth - 1;
        const rightEnd = rightStart + childColumnWidth;
        if (rightEnd <= window.innerWidth - 2) return "right";

        const leftStart = parentColumnLeft - childColumnWidth + 1;
        if (leftStart >= 0) return "left";

        return "right";
    }

    function getChildColumnLeft(
        parentColumnLeft: number,
        parentColumnWidth: number,
        childColumnWidth: number,
        direction: "left" | "right",
    ) {
        if (direction === "left") return parentColumnLeft - childColumnWidth + 1;
        return parentColumnLeft + parentColumnWidth - 1;
    }

    function onEnd() {
        if (data.onClose) data.onClose();
        setContextMenuData(null);
        clearTimelineLocator(allContextMerged);
        window.removeEventListener("mousedown", handleMouseDown);
    }

    function handleMouseDown(e: MouseEvent) {
        onEnd();
    }

    useEffect(() => {
        if (data.onOpen) data.onOpen();
        window.addEventListener("mousedown", handleMouseDown);
    }, []);

    const rootColumnWidth = useMemo(
        () => estimateColumnWidth(data.options),
        [data.options, KeyBinding, lastClickedPanel],
    );

    useEffect(() => {
        const next = clampRootPosition(
            rootColumnWidth,
            data.event.clientX + 1,
            data.event.clientY + 1,
        );
        setMenuPos((prev) => (prev.x === next.x && prev.y === next.y ? prev : next));
    }, [data.event.clientX, data.event.clientY, rootColumnWidth]);

    useEffect(() => {
        const next = clampRootPosition(rootColumnWidth, menuPos.x, menuPos.y);
        setMenuPos((prev) => (prev.x === next.x && prev.y === next.y ? prev : next));
    }, [menuPos.x, menuPos.y, rootColumnWidth]);

    function renderOptions(
        options: ContextMenuOption[],
        depth: number = 0,
        columnLeft: number = menuPos.x,
        branchDirection?: "left" | "right",
    ) {
        const visible = options.filter(
            (item) =>
                item && item.label && (item.onUse || (item.options && item.options.length > 0)),
        );
        const columnWidth = estimateColumnWidth(visible);

        return visible.map((item, idx) => {
            const hasChildren = Boolean(item.options && item.options.length > 0);
            const shortcut = getItemShortcut(item);
            const childColumnWidth = hasChildren ? estimateColumnWidth(item.options!) : 0;
            const childDirection = hasChildren
                ? branchDirection || getChildDirection(columnLeft, columnWidth, childColumnWidth)
                : "right";
            const childColumnLeft = hasChildren
                ? getChildColumnLeft(columnLeft, columnWidth, childColumnWidth, childDirection)
                : columnLeft;

            return (
                <div key={`${depth}-${idx}`} className="ui-context-menu__entry">
                    <button
                        style={{ width: `${columnWidth}px` }}
                        className={
                            "ui-context-menu__item" +
                            (item.disabled ? "--disabled" : "") +
                            (item.category
                                ? ` ui-context-menu__item--border-${item.category}`
                                : "") +
                            (hasChildren ? " ui-context-menu__item--has-children" : "")
                        }
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (item.disabled || e.button !== 0) return;
                            if (item.onUse) item.onUse();
                            if (!hasChildren) {
                                if (data.onClose) data.onClose();
                                setContextMenuData(null);
                            }
                        }}
                    >
                        <span className="ui-context-menu__item-main">
                            <span className="ui-context-menu__label">{item.label}</span>
                            <span className="ui-context-menu__meta">
                                {item.metaRight && (
                                    <span className="ui-context-menu__meta-right">
                                        {item.metaRight}
                                    </span>
                                )}
                                {shortcut && (
                                    <span className="ui-context-menu__shortcut">{shortcut}</span>
                                )}
                                {hasChildren && (
                                    <span className="ui-context-menu__chevron">
                                        {childDirection === "left" ? "◀" : "▶"}
                                    </span>
                                )}
                            </span>
                        </span>
                    </button>

                    {hasChildren && (
                        <div
                            className={`ui-context-menu__children ${childDirection === "left" ? "ui-context-menu__children--left" : ""}`}
                            style={{ width: `${childColumnWidth}px` }}
                        >
                            {renderOptions(
                                item.options!,
                                depth + 1,
                                childColumnLeft,
                                childDirection,
                            )}
                        </div>
                    )}
                </div>
            );
        });
    }

    return (
        <div
            onWheelCapture={(e) => {
                e.preventDefault();
                e.stopPropagation();
            }}
            onContextMenu={(e) => {
                e.stopPropagation();
                e.preventDefault();
            }}
            onWheel={(e) => e.preventDefault()}
            ref={menuRef}
            style={{ left: menuPos.x, top: menuPos.y }}
            className="ui-context-menu"
        >
            <div
                className="ui-context-menu__container"
                style={{ display: "flex", flexDirection: "column", gap: 0 }}
            >
                {renderOptions(data.options, 0, menuPos.x)}
            </div>
        </div>
    );
}
export default ContextMenu;
