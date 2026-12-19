(function () {
  var searchInput = document.getElementById("project-search");
  var projectList = document.getElementById("project-list");
  var noMatches = document.getElementById("no-matches");

  if (!searchInput || !projectList || !noMatches) {
    return;
  }

  var cards = Array.prototype.slice.call(projectList.querySelectorAll("[data-project-name]"));

  function filterProjects(rawQuery) {
    var query = rawQuery.trim().toLowerCase();
    var visibleCount = 0;

    cards.forEach(function (card) {
      var name = (card.getAttribute("data-project-name") || "").toLowerCase();
      var matches = name.indexOf(query) !== -1;
      card.hidden = !matches;

      if (matches) {
        visibleCount += 1;
      }
    });

    noMatches.hidden = visibleCount > 0;
  }

  searchInput.addEventListener("input", function () {
    filterProjects(searchInput.value);
  });
})();
