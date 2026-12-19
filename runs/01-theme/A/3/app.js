(function () {
  var STORAGE_KEY = "theme-studio-theme";
  var THEMES = {
    light: {
      label: "Light",
      pressed: "false",
      tokens: {
        bg: "#F7F7F7",
        surface: "#FFFFFF",
        primary: "#111111",
        accent: "#B84326"
      }
    },
    dark: {
      label: "Dark",
      pressed: "true",
      tokens: {
        bg: "#121212",
        surface: "#1E1E1E",
        primary: "#F4F4F2",
        accent: "#E76F51"
      }
    }
  };

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "dark" || saved === "light" ? saved : "light";
    } catch (err) {
      // Storage may be disabled in restricted browsing contexts.
      return "light";
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      // Keep the session toggle working even if persistence is blocked.
    }
  }

  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    var config = THEMES[next];
    document.body.setAttribute("data-theme", next);

    if (toggleButton) {
      toggleButton.setAttribute("aria-pressed", config.pressed);
    }
    if (statusText) {
      statusText.textContent = "Current theme: " + config.label;
    }

    tokenEls.forEach(function (el) {
      var key = el.getAttribute("data-token");
      if (config.tokens[key]) {
        el.textContent = config.tokens[key];
      }
    });
  }

  var toggleButton = document.getElementById("theme-toggle");
  var statusText = document.getElementById("theme-status");
  var tokenEls = document.querySelectorAll("[data-token]");

  applyTheme(readSavedTheme());

  if (toggleButton) {
    toggleButton.addEventListener("click", function () {
      var current = document.body.getAttribute("data-theme");
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }
})();
