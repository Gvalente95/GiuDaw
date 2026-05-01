import { GlobalContextMerged } from "contexts/Global_Context";
import { togglePanelVisibility } from "utils/toggle/panel";
import { buildTrHeadersContainerCtxOpts } from "../TrackLane/trHeaderContainerCtx";

import { ctxOption } from "shared/ui/Containers/ContextMenu";

export function buildMixerCtxOpts(e: MouseEvent, allContextMerged: GlobalContextMerged) {
  const { BottomPanelRef } = allContextMerged;
  const contextOptions = [];

  var trHeadersOptions = buildTrHeadersContainerCtxOpts(e, allContextMerged);
  contextOptions.push(...trHeadersOptions);

  contextOptions.push(ctxOption("Close", () => togglePanelVisibility(BottomPanelRef, false)));
  return contextOptions;
}
