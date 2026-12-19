(function () {
  "use strict";

  document.documentElement.classList.add("js-enabled");

  /* Responsive navigation toggle */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.getElementById("primary-navigation");

  if (navToggle && siteNav) {
    var setNavOpen = function (open) {
      siteNav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    };

    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 48rem)");
    var handleBreakpoint = function (event) {
      if (event.matches) {
        setNavOpen(false);
      }
    };

    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", handleBreakpoint);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(handleBreakpoint);
    }
  }

  /* Case-insensitive project search by name */
  var searchInput = document.getElementById("project-search");
  var projectCards = Array.prototype.slice.call(document.querySelectorAll("[data-project-card]"));
  var noMatchesEl = document.getElementById("no-matches");
  var statusEl = document.getElementById("search-status");

  if (searchInput && projectCards.length > 0) {
    var updateFilter = function () {
      var query = searchInput.value.trim().toLowerCase();
      var visibleCount = 0;

      projectCards.forEach(function (card) {
        var nameAttr = card.getAttribute("data-project-name") || "";
        var headingEl = card.querySelector("h2, h3");
        var projectName = (nameAttr || (headingEl ? headingEl.textContent : "")).trim().toLowerCase();
        var isMatch = query === "" || projectName.indexOf(query) !== -1;

        card.hidden = !isMatch;
        if (isMatch) {
          visibleCount += 1;
        }
      });

      if (noMatchesEl) {
        noMatchesEl.hidden = visibleCount > 0;
      }

      if (statusEl) {
        if (visibleCount === 0) {
          statusEl.textContent = "0 projects shown";
        } else if (visibleCount === 1) {
          statusEl.textContent = "1 project shown";
        } else {
          statusEl.textContent = visibleCount + " projects shown";
        }
      }
    };

    searchInput.addEventListener("input", updateFilter);
    searchInput.addEventListener("search", updateFilter);
    updateFilter();
  }
})();
