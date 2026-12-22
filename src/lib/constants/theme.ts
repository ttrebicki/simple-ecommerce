export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

/**
 * Runs before the first paint, so the page never flashes in the wrong theme.
 * Follows the system until the user picks a theme with the toggle.
 */
export const themeScript = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");function s(){try{return localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){return null}}function a(){var t=s();d.dataset.theme=t==="light"||t==="dark"?t:m.matches?"dark":"light"}a();m.addEventListener("change",a)})()`;
