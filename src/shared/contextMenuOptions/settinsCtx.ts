import { getSchemesFromCss } from "shared/ui";
import { ContextMenuOption, ctxOption, ctxOptionsParent, ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { GlobalContextMerged } from "contexts/_index";
import { trMouseXToMs } from "utils";

function getProjectOptions(ctx: GlobalContextMerged): ContextMenuOption[] {
  const options: ContextMenuOption[] = [
    // ctxOption("Load", () => setInProjectList(true)),
    // ctxOption("New", () => setInNewProject(true)),
    // ctxOption("Save", () => saveProject(ctx)),
    // ctxOption("Save As", () => setInSave(true)),
  ];
  return options;
}
function getKeyBindingsOptions(ctx: GlobalContextMerged): ContextMenuOption[] {
  var options = [
    ctxOption("Reset", () => {}),
    ctxOption("Edit", () => {
      //   ctx.setShowKeyBindings((prev) => !prev);
    }),
  ];
  return options;
}
function getSchemesOptions(schemes: string[] | null, ctx: GlobalContextMerged): ContextMenuOption[] {
  if (!schemes) schemes = getSchemesFromCss();
  return schemes.map((s) => ctxOption(s, () => ctx.setSchemeTheme(s), ctx.schemeTheme === s));
}

export function getSettinsOptions(ctx: GlobalContextMerged): ContextMenuOption[] {
  const options: ContextMenuOption[] = [];
  options.push(ctxOptionsParent("Schemes", getSchemesOptions(null, ctx)));
  options.push(ctxOptionsParent("KeyBinding", getKeyBindingsOptions(ctx)));
  options.push(ctxOptionsParent("Project", getProjectOptions(ctx)));
  return options;
}

export function getMarkerOptions(e: MouseEvent, ctx: GlobalContextMerged) {
  let options = [];
  options.push(
    ctxSimpleOption("Add Marker at position", () => {
      ctx.setMarkers((prev) => [...prev, { id: crypto.randomUUID(), label: "marker" + String(ctx.markers.length + 1), position: trMouseXToMs(e, ctx), key: String(ctx.markers.length + 1) }]);
    }),
    ctxSimpleOption("Clear Markers", () => {
      ctx.setMarkers([]);
    }),
  );
  return options;
}
