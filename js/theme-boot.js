/* ==========================================================================
   Nebula — 主题预置
   在样式表之前同步执行，避免首屏出现主题闪烁
   ========================================================================== */

(function () {
  "use strict";

  var mode = "system";
  try {
    mode = window.localStorage.getItem("nebula-theme") || "system";
  } catch (e) {
    mode = "system";
  }

  if (mode !== "light" && mode !== "dark") mode = "system";

  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  var resolved = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
  var root = document.documentElement;

  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-theme-mode", mode);
})();
