import { useMemo } from "react";
import { useSettingsContext } from "contexts/Settings_Context";
import { DropDownMenuButton } from "shared/ui";

const FALLBACK_SCHEMES = ["default", "purple", "blue", "dark", "white", "green"];

function collectThemeNamesFromRuleList(ruleList: CSSRuleList, themes: Set<string>) {
  for (const rule of Array.from(ruleList)) {
    if (rule instanceof CSSStyleRule) {
      const matches = rule.selectorText.match(/\.theme-([a-zA-Z0-9_-]+)/g) || [];
      for (const token of matches) {
        const theme = token.replace(".theme-", "");
        if (theme) themes.add(theme);
      }
      continue;
    }

    // @ts-ignore - cssRules exists on grouping rules (media/supports/layer) in runtime
    if ((rule as any).cssRules) {
      // @ts-ignore
      collectThemeNamesFromRuleList((rule as any).cssRules, themes);
    }
  }
}

export function getSchemesFromCss(): string[] {
  const themes = new Set<string>();

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = sheet.cssRules;
      if (!rules) continue;
      collectThemeNamesFromRuleList(rules, themes);
    } catch {
      // Ignore cross-origin/inaccessible stylesheets
    }
  }

  if (themes.size === 0) return FALLBACK_SCHEMES;

  const discovered = Array.from(themes).sort((a, b) => a.localeCompare(b));
  return ["default", ...discovered.filter((s) => s !== "default")];
}

export function SchemesButton() {
  const { schemeTheme, setSchemeTheme } = useSettingsContext();
  const schemes = useMemo(() => getSchemesFromCss(), []);

  return (
    <DropDownMenuButton
      label="Theme"
      options={schemes.map((scheme) => ({
        label: scheme,
        onUse: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setSchemeTheme(scheme);
          document.body.classList.remove(...schemes.map((s) => `theme-${s}`));
          if (scheme !== "default") document.body.classList.add(`theme-${scheme}`);
        },
        isSelected: scheme === schemeTheme,
      }))}
    ></DropDownMenuButton>
  );
}

export default SchemesButton;
