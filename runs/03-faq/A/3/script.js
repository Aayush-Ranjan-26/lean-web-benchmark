const triggers = Array.from(document.querySelectorAll(".faq-trigger"));

function setPanelState(button, expanded) {
  const panelId = button.getAttribute("aria-controls");
  const panel = panelId ? document.getElementById(panelId) : null;
  if (!panel) return;
  button.setAttribute("aria-expanded", String(expanded));
  panel.hidden = !expanded;
}

function togglePanel(activeButton) {
  const shouldOpen = activeButton.getAttribute("aria-expanded") !== "true";
  for (const button of triggers) {
    setPanelState(button, shouldOpen && button === activeButton);
  }
}

for (const button of triggers) {
  button.addEventListener("click", () => togglePanel(button));
}
