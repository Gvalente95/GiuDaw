import { GlobalContextMerged } from "contexts/Global_Context";
import { togglePanelVisibility } from "utils/toggle/panel";
import { setContextMenu } from "shared/ui";
import { ctxOption } from "shared/ui/Containers/ContextMenu";

export function buildMediaManagerCtxOpts(e: MouseEvent, allContextMerged: GlobalContextMerged) {
  const { setContextMenuData, RightPanelRef } = allContextMerged;
  const contextOptions = [];

  contextOptions.push(ctxOption("Close", () => togglePanelVisibility(RightPanelRef, false)));
  setContextMenu(e, contextOptions, setContextMenuData);
}
