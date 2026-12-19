(function () {
  "use strict";

  var STORAGE_KEY = "theme-studio-theme";
  var THEMES = ["light", "dark"];

  var body = document.body;
  var toggleBtn = document.getElementById("theme-toggle");
  var themeStatus = document.getElementById("theme-status");
  var attrStatus = document.getElementById("attr-status");
  var storageStatus = document.getElementById("storage-status");
  var copyBtn = document.getElementById("copy-tokens");
  var copyFeedback = document.getElementById("copy-feedback");
  var swatchCards = document.querySelectorAll(".swatch-card");

  function isValidTheme(value) {
    return value === "light" || value === "dark";
  }

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return isValidTheme(saved) ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
      return true;
    } catch (e) {
      return false;
    }
  }

  function parseHex(raw) {
    var value = raw.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      return [
        parseInt(value.slice(1, 3), 16),
        parseInt(value.slice(3, 5), 16),
        parseInt(value.slice(5, 7), 16)
      ];
    }
    if (/^#[0-9a-fA-F]{3}$/.test(value)) {
      return [
        parseInt(value[1] + value[1], 16),
        parseInt(value[2] + value[2], 16),
        parseInt(value[3] + value[3], 16)
      ];
    }
    var rgbMatch = value.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/i);
    if (rgbMatch) {
      return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
    }
    return null;
  }

  function toHex(rgb) {
    return (
      "#" +
      rgb
        .map(function (c) {
          return Math.max(0, Math.min(255, Math.round(c)))
            .toString(16)
            .padStart(2, "0");
        })
        .join("")
        .toUpperCase()
    );
  }

  function relativeLuminance(rgb) {
    var srgb = rgb.map(function (channel) {
      var c = channel / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
  }

  function contrastRatio(rgbA, rgbB) {
    var l1 = relativeLuminance(rgbA);
    var l2 = relativeLuminance(rgbB);
    var lighter = Math.max(l1, l2);
    var darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function updateSwatches() {
    var styles = window.getComputedStyle(body);
    swatchCards.forEach(function (card) {
      var tokenName = card.getAttribute("data-token");
      var pairName = card.getAttribute("data-pair");
      var hexEl = card.querySelector('[data-role="hex"]');
      var contrastEl = card.querySelector('[data-role="contrast"]');

      var tokenRgb = parseHex(styles.getPropertyValue(tokenName));
      var pairRgb = parseHex(styles.getPropertyValue(pairName));

      if (tokenRgb && hexEl) {
        hexEl.textContent = toHex(tokenRgb);
      }
      if (tokenRgb && pairRgb && contrastEl) {
        var ratio = contrastRatio(tokenRgb, pairRgb);
        var label = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "UI";
        contrastEl.textContent = ratio.toFixed(2) + ":1 " + label;
      }
    });
  }

  function applyTheme(theme, persist) {
    var next = isValidTheme(theme) ? theme : THEMES[0];
    body.setAttribute("data-theme", next);

    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", String(next === "dark"));
    }
    if (themeStatus) {
      themeStatus.textContent = next;
    }
    if (attrStatus) {
      attrStatus.textContent = 'data-theme="' + next + '"';
    }

    if (persist) {
      var saved = saveTheme(next);
      if (storageStatus) {
        storageStatus.textContent = saved ? "localStorage (saved)" : "unavailable";
      }
    } else if (storageStatus) {
      storageStatus.textContent = readSavedTheme() ? "localStorage (restored)" : "localStorage (default)";
    }

    updateSwatches();
  }

  function buildTokenSnippet() {
    var active = body.getAttribute("data-theme") || "light";
    var styles = window.getComputedStyle(body);
    var tokens = [
      "--color-primary",
      "--color-on-primary",
      "--color-accent",
      "--color-bg",
      "--color-surface",
      "--color-neutral",
      "--color-border"
    ];
    var lines = tokens.map(function (name) {
      return "  " + name + ": " + styles.getPropertyValue(name).trim() + ";";
    });
    return 'body[data-theme="' + active + '"] {\n' + lines.join("\n") + "\n}";
  }

  function showCopyMessage(msg) {
    if (!copyFeedback) return;
    copyFeedback.textContent = msg;
    window.clearTimeout(showCopyMessage._timer);
    showCopyMessage._timer = window.setTimeout(function () {
      copyFeedback.textContent = "";
    }, 2400);
  }

  // Initialize from storage, strictly defaulting to light.
  var initialTheme = readSavedTheme() || "light";
  applyTheme(initialTheme, false);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      var current = body.getAttribute("data-theme");
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var snippet = buildTokenSnippet();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(snippet).then(
          function () {
            showCopyMessage("Tokens copied");
          },
          function () {
            fallbackCopy(snippet);
          }
        );
      } else {
        fallbackCopy(snippet);
      }
    });
  }

  function fallbackCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(area);
      showCopyMessage(ok ? "Tokens copied" : "Copy unavailable");
    } catch (e) {
      showCopyMessage("Copy unavailable");
    }
  }

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY && isValidTheme(event.newValue)) {
      applyTheme(event.newValue, false);
    }
  });
})();
