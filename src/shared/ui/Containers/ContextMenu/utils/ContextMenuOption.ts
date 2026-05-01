import { findIndexesBy } from "utils";
import { inQuote, toLabel, truncateLabel } from "utils/parse";

export type ContextMenuOption = {
  label: string;
  onUse: () => void;
  disabled?: boolean;
  category?: "top" | "bottom" | null;
  actionKey?: string | string[];
  shortcut?: string;
  metaRight?: string;
  options?: ContextMenuOption[];
};
export function ctxOption(
  label: string,
  onUse: () => void,
  disabled: boolean = false,
  category: "top" | "bottom" | null = null,
  options: ContextMenuOption[] = [],
  actionKey?: string | string[],
  shortcut?: string,
  metaRight?: string,
): ContextMenuOption {
  return {
    label: label,
    onUse: onUse,
    disabled: disabled,
    category: category,
    actionKey,
    shortcut,
    metaRight,
    options,
  };
}

export function ctxOptionsParent(label: string, options: ContextMenuOption[], metaRight?: string, disabled?: boolean): ContextMenuOption {
  return ctxOption(label, () => {}, disabled, "bottom", options, undefined, undefined, metaRight);
}

export function ctxSimpleOption(label: string, onUse: () => void, count?: number, keyFunction?: string, disabled?: boolean): ContextMenuOption {
  return ctxOption(label, onUse, disabled, null, [], keyFunction, undefined, (count !== undefined && toLabel(count)) || undefined);
}

export function getCtxElementsLabels(prefix: string, elements: any[], selectionValues: number[] | null | undefined, isId: boolean = false) {
  if (!selectionValues) {
    if (elements.length === 1 && elements[0]?.label) return prefix + truncateLabel(elements[0].label, true, 6);
    return prefix + inQuote(elements.length, "(");
  }

  const selectionIndexes = isId ? findIndexesBy(elements, (item) => selectionValues.includes(item?.id)) : selectionValues;

  if (selectionIndexes.length === 1) {
    const selectedKey = selectionIndexes[0];
    const selectedElement = isId ? elements.find((item) => item?.id === selectedKey) : elements[selectedKey];
    if (selectedElement?.label) return prefix + truncateLabel(selectedElement.label, true, 6);
  }
  return prefix + inQuote(selectionIndexes.length, "(");
}
export function getCtxElementsLabelByIndexes(prefix: string, elements: any[], selectionIndexes?: number[] | null) {
  return getCtxElementsLabels(prefix, elements, selectionIndexes, false);
}

export function getCtxElementsLabelByIds(prefix: string, elements: any[], selectedIds?: number[] | null) {
  return getCtxElementsLabels(prefix, elements, selectedIds, true);
}
