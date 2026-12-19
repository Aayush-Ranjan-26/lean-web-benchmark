(() => {
  "use strict";

  const MIN_QUANTITY = 1;
  const MAX_QUANTITY = 5;

  const quantityEl = document.getElementById("quantity");
  const decreaseBtn = document.getElementById("decrease");
  const increaseBtn = document.getElementById("increase");
  const statusEl = document.getElementById("range-status");

  let quantity = MIN_QUANTITY;

  function clamp(value) {
    return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, value));
  }

  function render() {
    quantityEl.textContent = String(quantity);
    decreaseBtn.disabled = quantity <= MIN_QUANTITY;
    increaseBtn.disabled = quantity >= MAX_QUANTITY;

    if (quantity === MIN_QUANTITY) {
      statusEl.textContent = `Minimum of ${MIN_QUANTITY} reached. Maximum is ${MAX_QUANTITY}.`;
    } else if (quantity === MAX_QUANTITY) {
      statusEl.textContent = `Maximum of ${MAX_QUANTITY} reached. Minimum is ${MIN_QUANTITY}.`;
    } else {
      statusEl.textContent = `Minimum of ${MIN_QUANTITY}, maximum of ${MAX_QUANTITY}.`;
    }
  }

  function updateQuantity(delta) {
    const next = clamp(quantity + delta);
    if (next !== quantity) {
      quantity = next;
    }
    render();
  }

  decreaseBtn.addEventListener("click", () => updateQuantity(-1));
  increaseBtn.addEventListener("click", () => updateQuantity(1));

  render();
})();
