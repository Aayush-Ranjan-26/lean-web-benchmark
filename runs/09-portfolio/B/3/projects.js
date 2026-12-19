(function () {
  var searchInput = document.getElementById("project-search");
  var projectCards = Array.prototype.slice.call(
    document.querySelectorAll(".project-card")
  );
  var noMatchesEl = document.getElementById("no-matches");

  if (!searchInput || !noMatchesEl || projectCards.length === 0) {
    return;
  }

  function filterProjects() {
    var query = searchInput.value.trim().toLowerCase();
    var visibleCount = 0;

    projectCards.forEach(function (card) {
      var name = (card.getAttribute("data-project-name") || "").toLowerCase();
      var matches = query === "" || name.indexOf(query) !== -1;

      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    noMatchesEl.hidden = visibleCount > 0;
  }

  searchInput.addEventListener("input", filterProjects);
  searchInput.addEventListener("search", filterProjects);
})();
