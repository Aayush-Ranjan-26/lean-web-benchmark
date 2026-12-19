(() => {
  "use strict";

  const triggers = Array.from(document.querySelectorAll(".faq-trigger"));

  function setExpanded(trigger, expanded) {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;

    trigger.setAttribute("aria-expanded", String(expanded));
    if (panel) {
      panel.hidden = !expanded;
    }
  }

  function handleToggle(activeTrigger) {
    const shouldExpand = activeTrigger.getAttribute("aria-expanded") !== "true";

    for (const trigger of triggers) {
      setExpanded(trigger, trigger === activeTrigger && shouldExpand);
    }
  }

  function handleKeydown(event, currentIndex) {
    let targetIndex = -1;

    switch (event.key) {
      case "ArrowDown":
        targetIndex = (currentIndex + 1) % triggers.length;
        break;
      case "ArrowUp":
        targetIndex = (currentIndex - 1 + triggers.length) % triggers.length;
        break;
      case "Home":
        targetIndex = 0;
        break;
      case "End":
        targetIndex = triggers.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    triggers[targetIndex].focus();
  }

  triggers.forEach((trigger, index) => {
    setExpanded(trigger, trigger.getAttribute("aria-expanded") === "true");
    trigger.addEventListener("click", () => handleToggle(trigger));
    trigger.addEventListener("keydown", (event) => handleKeydown(event, index));
  });
})();
