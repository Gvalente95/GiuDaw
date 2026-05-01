import { ContextMenuOption, ctxOptionsParent, ctxSimpleOption } from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";

import { GlobalContextMerged } from "contexts/Global_Context";
import { getLayoutCtxOpts } from "shared/contextMenuOptions/layoutCtx";
import { setPlayPositionAtMouse } from "utils";
import { getSnapCtxOptions } from "../Parameters/snapCtx";

export function getNavigationCtxOption(e: MouseEvent, ctx: GlobalContextMerged): ContextMenuOption {
  const options = [];
  options.push(ctxSimpleOption("Set Play Position", () => setPlayPositionAtMouse(e, ctx)));
  options.push(ctxOptionsParent("Magnetism", getSnapCtxOptions(ctx, true)));
  return ctxOptionsParent("Navigation", options);
}

export function getTrack_Panel_Global_ContextOptions(e: MouseEvent, ctx: GlobalContextMerged): ContextMenuOption[] {
  var options = [];

  options.push(getLayoutCtxOpts(e, null, ctx));
  options.push(getNavigationCtxOption(e, ctx));
  options.push();
  return options;
}
