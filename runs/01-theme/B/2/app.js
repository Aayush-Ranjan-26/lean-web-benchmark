(function () {
  "use strict";

  var STORAGE_KEY = "theme-studio-theme";

  var THEME_TOKENS = {
    light: {
      "--color-primary": "#111111",
      "--color-on-primary": "#FFFFFF",
      "--color-accent": "#E76F51",
      "--color-bg": "#F7F7F7",
      "--color-surface": "#FFFFFF",
      "--color-neutral": "#595959"
    },
    dark: {
      "--color-primary": "#F5F5F5",
      "--color-on-primary": "#111111",
      "--color-accent": "#E76F51",
      "--color-bg": "#111111",
      "--color-surface": "#1C1C1C",
      "--color-neutral": "#B0B0B0"
    }
  };

  function readStoredTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        return saved;
      }
    } catch (_err) {
      // Storage may be unavailable in restricted contexts.
    }
    return "light";
  }

  function writeStoredTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (_err) {
      // Ignore storage write errors so toggling still works in-memory.
    }
  }

  function applyTheme(theme) {
    var normalized = theme === "dark" ? "dark" : "light";
    document.body.setAttribute("data-theme", normalized);

    var toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", normalized === "dark" ? "true" : "false");
    }

    var labelEl = document.getElementById("active-theme-label");
    if (labelEl) {
      labelEl.textContent = normalized === "dark" ? "Dark" : "Light";
    }

    var attrEl = document.getElementById("data-theme-readout");
    if (attrEl) {
      attrEl.textContent = 'data-theme="' + normalized + '"';
    }

    var tokens = THEME_TOKENS[normalized];
    var hexNodes = document.querySelectorAll("[data-token-hex]");
    for (var i = 0; i < hexNodes.length; i += 1) {
      var tokenName = hexNodes[i].getAttribute("data-token-hex");
      if (tokens[tokenName]) {
        hexNodes[i].textContent = tokens[tokenName];
      }
    }
  }

  function init() {
    var currentTheme = readStoredTheme();
    applyTheme(currentTheme);

    var toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        var active = document.body.getAttribute("data-theme") === "dark" ? "dark" : "light";
        var next = active === "dark" ? "light" : "dark";
        applyTheme(next);
        writeStoredTheme(next);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
