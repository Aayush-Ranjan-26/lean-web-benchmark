(() => {
  const MIN_QUANTITY = 1;
  const MAX_QUANTITY = 5;

  const decreaseBtn = document.getElementById("decrease");
  const increaseBtn = document.getElementById("increase");
  const quantityEl = document.getElementById("quantity");

  if (!decreaseBtn || !increaseBtn || !quantityEl) {
    return;
  }

  let quantity = MIN_QUANTITY;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function render() {
    quantity = clamp(quantity, MIN_QUANTITY, MAX_QUANTITY);
    quantityEl.textContent = String(quantity);
    decreaseBtn.disabled = quantity <= MIN_QUANTITY;
    increaseBtn.disabled = quantity >= MAX_QUANTITY;
  }

  decreaseBtn.addEventListener("click", () => {
    quantity = clamp(quantity - 1, MIN_QUANTITY, MAX_QUANTITY);
    render();
  });

  increaseBtn.addEventListener("click", () => {
    quantity = clamp(quantity + 1, MIN_QUANTITY, MAX_QUANTITY);
    render();
  });

  render();
})();
