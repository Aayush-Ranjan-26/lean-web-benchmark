function filterProjects(searchInput, cards, emptyMessage) {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  for (const card of cards) {
    const titleEl = card.querySelector(".project-title");
    const name = titleEl ? titleEl.textContent.trim().toLowerCase() : "";
    const matches = name.includes(query);
    card.hidden = !matches;
    if (matches) {
      visibleCount += 1;
    }
  }

  emptyMessage.hidden = visibleCount > 0;
}

function initProjectSearch() {
  const searchInput = document.getElementById("project-search");
  const projectList = document.getElementById("project-list");
  const emptyMessage = document.getElementById("no-matches");

  if (!searchInput || !projectList || !emptyMessage) {
    return;
  }

  const cards = Array.from(projectList.querySelectorAll(".project-card"));
  const update = () => filterProjects(searchInput, cards, emptyMessage);

  searchInput.addEventListener("input", update);
  searchInput.addEventListener("search", update);
  update();
}

initProjectSearch();
