(function () {
  "use strict";

  const triggers = Array.from(document.querySelectorAll(".faq-trigger[aria-controls]"));

  function setExpanded(trigger, expanded) {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;

    trigger.setAttribute("aria-expanded", String(expanded));
    if (panel) {
      panel.hidden = !expanded;
    }
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      if (isExpanded) {
        setExpanded(trigger, false);
        return;
      }

      triggers.forEach((other) => {
        setExpanded(other, other === trigger);
      });
    });
  });
})();
