import { useEffect } from "react";
import { useSettingsContext } from "contexts/_index";

const themeClassNames = ["theme-purple", "theme-blue", "theme-dark", "theme-white", "theme-green"];

function useUpdateScheme() {
  const { schemeTheme } = useSettingsContext();
  useEffect(() => {
    document.body.classList.remove(...themeClassNames);
    if (schemeTheme !== "default") document.body.classList.add(`theme-${schemeTheme}`);
  }, [schemeTheme]);
}

export default useUpdateScheme;
