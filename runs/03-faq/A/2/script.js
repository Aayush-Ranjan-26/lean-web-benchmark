(() => {
  const triggers = Array.from(document.querySelectorAll('.faq-trigger'));

  function setExpanded(trigger, expanded) {
    const panelId = trigger.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    trigger.setAttribute('aria-expanded', String(expanded));
    panel.hidden = !expanded;
  }

  function toggleTrigger(activeTrigger) {
    const isExpanded = activeTrigger.getAttribute('aria-expanded') === 'true';

    for (const trigger of triggers) {
      // Close other panels before applying the active button's toggled state.
      setExpanded(trigger, trigger === activeTrigger ? !isExpanded : false);
    }
  }

  for (const trigger of triggers) {
    trigger.addEventListener('click', () => toggleTrigger(trigger));
  }
})();
