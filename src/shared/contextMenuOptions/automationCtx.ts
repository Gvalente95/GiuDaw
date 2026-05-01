import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";

import { AnchorPoint, Automation, AutomationCurveTypes } from "models/Automation";
import { ctxOptionsParent, ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { toLabel } from "utils";
import { collapsePoints } from "features/Track-lane/components/timeline/AutomationRow/utils/anchor";
import { setSelectedTracksAutomationState } from "models/track/utils/automation";

type UpdateAnchors = (updater: (prev: AnchorPoint[]) => AnchorPoint[]) => void;
type DeleteAnchors = (anchorIds: number[]) => void;
type SetSelectedAnchorIds = (anchorIds: number[]) => void;

export function getCtxAutomationRowOptions(
  automation: Automation,
  anchors: AnchorPoint[],
  setSelectedAnchorIds: SetSelectedAnchorIds,
  selectedAnchorIds: number[],
  updater: UpdateAnchors,
  deleter: DeleteAnchors,
  ctx: GlobalContextMerged,
  anchorAtMouse?: AnchorPoint,
  track?: Track | null,
) {
  var options = [];

  if (automation.active) {
    var allLength = anchors.length;
    var allSelLength = selectedAnchorIds.length;
    var allIds = anchors.map((a) => a.id);

    if (anchorAtMouse && allSelLength > 0) {
      options.push(
        ctxSimpleOption(
          "Normalize Selection to anchor at cursor",
          () => updater((prev: AnchorPoint[]) => prev.map((a) => (selectedAnchorIds.includes(a.id) ? { ...a, value: anchorAtMouse.value } : a))),
          allSelLength,
        ),
      );
    }
    if (allSelLength > 0) {
      options.push(
        ctxOptionsParent(
          "Selected Anchors",
          [ctxSimpleOption(`collapse`, () => collapsePoints(selectedAnchorIds, updater), allSelLength), ctxSimpleOption(`delete`, () => deleter(selectedAnchorIds), allSelLength)],
          toLabel(allSelLength),
        ),
      );
    }
    if (allLength > 2) {
      options.push(
        ctxOptionsParent(
          "All Anchors",
          [ctxSimpleOption(`collapse`, () => collapsePoints(allIds, updater), allLength), ctxSimpleOption(`delete`, () => deleter(allIds), allLength)],
          toLabel(allLength),
        ),
      );
    }
    if (allSelLength < allLength) {
      options.push(ctxSimpleOption("Select All", () => setSelectedAnchorIds(anchors.map((r) => r.id)), allLength));
    }
  }

  options.push(
    ctxOptionsParent(
      "Curve",
      AutomationCurveTypes.map((t) => ctxSimpleOption(t, () => (automation.curve = t))),
    ),
  );

  options.push(
    ctxSimpleOption(`${automation.active ? "Deactivate" : "Activate"} '${automation.param}' automation`, () => {
      setSelectedTracksAutomationState(ctx, !automation.active);
      automation.active = !automation.active;
    }),
  );
  if (track) {
    options.push(
      ctxSimpleOption(`${track.editAutoParam.shown ? "Hide" : "Show"} '${automation.param}' automation`, () => {
        ctx.setTracks((prev) =>
          prev.map((t) => {
            return t.id === track.id ? { ...t, editAutoParam: { ...t.editAutoParam, shown: !t.editAutoParam.shown } } : t;
          }),
        );
      }),
    );
  }
  return options;
}
