import { KeyBinding } from "./type";

function findKeyBindingByAction(keyBindings: KeyBinding[], actionKey: string | string[], panel: string | null = null): KeyBinding | undefined {
  const actions = Array.isArray(actionKey) ? actionKey : [actionKey];
  return keyBindings.find((kb) => actions.includes(kb.fct) && (!kb.panel || !panel || kb.panel === panel));
}

function formatKeyBinding(binding: KeyBinding): string {
  let keyStr = binding.key === " " ? "Space" : binding.key === "Tab" ? "Tab" : binding.key;
  const mods: string[] = [];
  if (binding.shift && keyStr !== "Shift") mods.push("Shift");
  if (binding.control && keyStr !== "Control") mods.push("Ctrl");
  if (binding.alt && keyStr !== "Alt") mods.push("Alt");
  if (binding.meta && keyStr !== "Meta") mods.push("Cmd");
  return [keyStr, ...mods].join(" + ");
}
export function getShortcutForAction(keyBindings: KeyBinding[], actionKey: string | string[], panel: string | null = null): string {
  const binding = findKeyBindingByAction(keyBindings, actionKey, panel);
  if (!binding) return "";
  return formatKeyBinding(binding);
}
