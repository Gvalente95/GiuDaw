import { clamp } from "./math";

export function truncateLabel(label: string | number, quoted = true, maxCharAlowed: number = 14, prefix: string = "..."): string {
  const strLabel = String(label);
  const length = strLabel.length;
  const result = `${strLabel.slice(0, Math.min(maxCharAlowed, strLabel.length))}${length > maxCharAlowed ? prefix : ""}`;
  return quoted ? inQuote(result) : result;
}

export function inQuote(label: string | number, quote: string = "'"): string {
  if (quote === "(" || quote === ")") return `(${label})`;
  if (quote === "<" || quote === ">") return `<${label}>`;
  return `${quote}${label}${quote}`;
}

export function sanitizeLabel(label: string): string {
  if (label.endsWith("_copy")) return label.slice(0, label.length - 5);
  if (label.endsWith("copy")) return label.slice(0, label.length - 4);
  return label;
}

export function getScaledFontSize(width: number, label: string, margin: number = 5, minScale: number = 5, maxScale: number = 30): number {
  const targetScale = Math.round((width + margin) / label.length);
  return clamp(targetScale, minScale, maxScale);
}

export function getScaledLabel(width: number = 80, label: string): string {
  if (width < 20) return "";
  var newLen = Math.max(1, Math.floor((width - 20) / 5));
  return truncateLabel(label, false, newLen);
}

type LabelActivator = {
  activate: { on: "Activate"; off: "Deactivate" };
  show: { on: "Show"; off: "Hide" };
};

const labelActivators: LabelActivator = {
  activate: { on: "Activate", off: "Deactivate" },
  show: { on: "Show", off: "Hide" },
};
export function labelize(action: keyof LabelActivator, object: string = "", condition: boolean = true) {
  const verb = condition ? labelActivators[action].on : labelActivators[action].off;

  return `${verb} ${object}`;
}

export function toLabel(n: number, addParenthesis = true) {
  return addParenthesis ? `(${n})` : `${n}`;
}
