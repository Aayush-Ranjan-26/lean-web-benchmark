function filterProjects(cards, query) {
  const needle = String(query || "").trim().toLowerCase();
  let visibleCount = 0;

  for (const card of cards) {
    const name = (card.dataset.projectName || "").toLowerCase();
    const matched = needle === "" || name.includes(needle);
    card.hidden = !matched;
    if (matched) {
      visibleCount += 1;
    }
  }

  return visibleCount;
}

if (typeof document !== "undefined") {
  const searchInput = document.getElementById("project-search");
  const noMatches = document.getElementById("no-matches");
  const projectCards = Array.from(document.querySelectorAll("[data-project-name]"));

  if (searchInput && noMatches) {
    const updateResults = () => {
      const visibleCount = filterProjects(projectCards, searchInput.value);
      noMatches.hidden = visibleCount > 0;
    };

    searchInput.addEventListener("input", updateResults);
    // Sync state on load in case the browser restores a previous search value.
    updateResults();
  }
}
