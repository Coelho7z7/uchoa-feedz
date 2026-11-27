export const THEME_PREFERENCES = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Automático" },
] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number]["value"];

export const THEME_STORAGE_KEY = "theme";

export function isThemePreference(value: string | null): value is ThemePreference {
  return THEME_PREFERENCES.some((themePreference) => themePreference.value === value);
}

// Runs before the first paint, so the page never flashes the wrong theme. It keeps following the system
// theme, and re-applies the saved choice whenever a "storage" event announces a new one.
export const THEME_SCRIPT = `(() => {
  const systemDarkQuery = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    let preference = null;
    try {
      preference = localStorage.getItem("${THEME_STORAGE_KEY}");
    } catch (error) {
      console.error("Could not read the saved theme", error);
    }
    const isDark = preference === "dark" || (preference !== "light" && systemDarkQuery.matches);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }
  applyTheme();
  systemDarkQuery.addEventListener("change", applyTheme);
  window.addEventListener("storage", applyTheme);
})();`;
