(() => {
  const MIN = 1;
  const MAX = 5;

  const quantityEl = document.getElementById('quantity');
  const decreaseBtn = document.getElementById('decrease');
  const increaseBtn = document.getElementById('increase');

  if (!quantityEl || !decreaseBtn || !increaseBtn) return;

  let quantity = MIN;

  function render() {
    quantityEl.textContent = String(quantity);
    decreaseBtn.disabled = quantity <= MIN;
    increaseBtn.disabled = quantity >= MAX;
  }

  function updateQuantity(delta) {
    quantity = Math.min(MAX, Math.max(MIN, quantity + delta));
    render();
  }

  decreaseBtn.addEventListener('click', () => updateQuantity(-1));
  increaseBtn.addEventListener('click', () => updateQuantity(1));

  render();
})();
