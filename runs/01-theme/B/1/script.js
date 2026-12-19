(function () {
  "use strict";

  var STORAGE_KEY = "theme-studio-theme";
  var VALID_THEMES = { light: true, dark: true };

  var body = document.body;
  var toggleBtn = document.getElementById("theme-toggle");
  var attrReadout = document.getElementById("theme-attr-readout");
  var modeLabel = document.getElementById("theme-mode-label");
  var storageStatus = document.getElementById("storage-status");
  var contrastReadout = document.getElementById("contrast-readout");
  var hexReadouts = document.querySelectorAll("[data-token]");

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_THEMES[saved]) {
        return { theme: saved, source: "persisted" };
      }
      return { theme: "light", source: "default" };
    } catch (e) {
      return { theme: "light", source: "unavailable" };
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
      return "persisted";
    } catch (e) {
      return "unavailable";
    }
  }

  function parseHexColor(value) {
    var hex = value.trim().replace("#", "");
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
      return null;
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16)
    };
  }

  function relativeLuminance(rgb) {
    var channels = [rgb.r, rgb.g, rgb.b].map(function (c) {
      var s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function contrastRatio(hexA, hexB) {
    var rgbA = parseHexColor(hexA);
    var rgbB = parseHexColor(hexB);
    if (!rgbA || !rgbB) {
      return null;
    }
    var lumA = relativeLuminance(rgbA);
    var lumB = relativeLuminance(rgbB);
    var lighter = Math.max(lumA, lumB);
    var darker = Math.min(lumA, lumB);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function formatPersistence(source) {
    if (source === "persisted") {
      return "Saved locally";
    }
    if (source === "unavailable") {
      return "Session only";
    }
    return "Default (light)";
  }

  function updateReadouts(theme, source) {
    var isDark = theme === "dark";
    var styles = window.getComputedStyle(body);

    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", String(isDark));
    }

    if (attrReadout) {
      attrReadout.textContent = 'data-theme="' + theme + '"';
    }

    if (modeLabel) {
      modeLabel.textContent = isDark ? "Dark" : "Light";
    }

    if (storageStatus) {
      storageStatus.textContent = formatPersistence(source);
    }

    for (var i = 0; i < hexReadouts.length; i++) {
      var el = hexReadouts[i];
      var tokenName = el.getAttribute("data-token");
      var tokenValue = styles.getPropertyValue(tokenName).trim().toUpperCase();
      if (tokenValue) {
        el.textContent = tokenValue;
      }
    }

    if (contrastReadout) {
      var textHex = styles.getPropertyValue("--color-text").trim();
      var bgHex = styles.getPropertyValue("--color-bg").trim();
      var ratio = contrastRatio(textHex, bgHex);
      if (ratio !== null) {
        var grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Check";
        contrastReadout.textContent = ratio.toFixed(1) + ":1 (" + grade + ")";
      }
    }
  }

  function applyTheme(theme, source) {
    var nextTheme = VALID_THEMES[theme] ? theme : "light";
    body.setAttribute("data-theme", nextTheme);
    updateReadouts(nextTheme, source);
  }

  var initial = readSavedTheme();
  applyTheme(initial.theme, initial.source);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      var current = body.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      var status = saveTheme(next);
      applyTheme(next, status);
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key !== STORAGE_KEY) {
      return;
    }
    if (event.newValue && VALID_THEMES[event.newValue]) {
      applyTheme(event.newValue, "persisted");
    } else if (event.newValue === null) {
      applyTheme("light", "default");
    }
  });
})();
