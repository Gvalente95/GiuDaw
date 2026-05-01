import { CSSProperties } from "react";

export function getIconMaskStyle(iconUrl: string, color: string = "var(--contrast)"): CSSProperties {
  return {
    backgroundColor: color,
    WebkitMaskImage: `url(${iconUrl})`,
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    WebkitMaskSize: "contain",
    maskImage: `url(${iconUrl})`,
    maskRepeat: "no-repeat",
    maskPosition: "center",
    maskSize: "contain",
  };
}
