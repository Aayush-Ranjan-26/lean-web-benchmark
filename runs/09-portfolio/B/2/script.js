(function () {
  "use strict";

  var searchInput = document.getElementById("project-search");
  if (!searchInput) {
    return;
  }

  var cards = Array.prototype.slice.call(
    document.querySelectorAll("[data-project-card]")
  );
  var noMatchesEl = document.getElementById("no-matches");
  var resultsCountEl = document.getElementById("search-count");

  function getProjectName(card) {
    var nameAttr = card.getAttribute("data-project-name");
    if (nameAttr !== null) {
      return nameAttr;
    }
    var heading = card.querySelector("h2, h3");
    return heading ? heading.textContent : "";
  }

  function filterProjects() {
    var query = searchInput.value.trim().toLowerCase();
    var visibleCount = 0;

    cards.forEach(function (card) {
      var name = getProjectName(card).trim().toLowerCase();
      var matches = query === "" || name.indexOf(query) !== -1;
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    if (noMatchesEl) {
      noMatchesEl.hidden = visibleCount !== 0;
    }

    if (resultsCountEl) {
      if (query === "") {
        resultsCountEl.textContent =
          "Showing " + visibleCount + " of " + cards.length + " projects.";
      } else if (visibleCount === 0) {
        resultsCountEl.textContent =
          "Showing 0 of " + cards.length + " projects.";
      } else {
        resultsCountEl.textContent =
          visibleCount +
          " " +
          (visibleCount === 1 ? "project" : "projects") +
          " matching \"" +
          searchInput.value.trim() +
          "\".";
      }
    }
  }

  var form = searchInput.closest("form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      filterProjects();
    });
  }

  searchInput.addEventListener("input", filterProjects);
  searchInput.addEventListener("search", filterProjects);
  filterProjects();
})();
