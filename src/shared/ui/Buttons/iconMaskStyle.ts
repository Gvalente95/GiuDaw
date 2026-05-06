import { CSSProperties } from "react";

export function getIconMaskStyle(
    iconUrl: string,
    color: string = "var(--contrast)",
): CSSProperties {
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


export function toColoredSvgDataUrl(iconUrl: string, color: string): string {
	if (!iconUrl.startsWith("data:image/svg+xml,")) return iconUrl;

	const prefix = "data:image/svg+xml,";
	const encoded = iconUrl.slice(prefix.length);

	try {
		const svg = decodeURIComponent(encoded);
		const coloredSvg = svg
			.replace(/fill='[^']*'/gi, `fill='${color}'`)
			.replace(/fill="[^"]*"/gi, `fill="${color}"`);

		return `${prefix}${encodeURIComponent(coloredSvg)}`;
	} catch {
		return iconUrl;
	}
}
