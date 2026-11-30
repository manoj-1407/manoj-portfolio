/*
 * Theme bootstrap. Loaded from <head> before hydration so the correct theme is
 * applied before first paint — no flash of the wrong theme, and no inline
 * script (see next.config.ts on CSP).
 */
(function () {
  try {
    var stored = null;
    try {
      stored = window.localStorage.getItem("theme");
    } catch {
      stored = null;
    }

    var theme = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved = theme === "system" ? (prefersDark ? "dark" : "light") : theme;

    var root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = resolved;
  } catch {
    /* Never block rendering on the theme bootstrap. */
  }
})();
