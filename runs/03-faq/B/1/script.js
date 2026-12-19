(function () {
  "use strict";

  const triggers = Array.from(document.querySelectorAll(".faq-trigger"));

  function setExpanded(trigger, expanded) {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) {
      return;
    }
    trigger.setAttribute("aria-expanded", String(expanded));
    panel.hidden = !expanded;
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      triggers.forEach(function (otherTrigger) {
        if (otherTrigger !== trigger) {
          setExpanded(otherTrigger, false);
        }
      });

      setExpanded(trigger, !isExpanded);
    });
  });
})();
