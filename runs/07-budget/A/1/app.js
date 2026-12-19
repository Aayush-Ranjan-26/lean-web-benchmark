(() => {
  const form = document.getElementById("expense-form");
  const itemInput = document.getElementById("item");
  const amountInput = document.getElementById("amount");
  const errorEl = document.getElementById("error");
  const expensesList = document.getElementById("expenses");
  const totalEl = document.getElementById("total");

  const expenses = [];
  let nextId = 1;

  function formatMoney(cents) {
    return `$${(cents / 100).toFixed(2)}`;
  }

  function showError(message, invalidItem, invalidAmount) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    itemInput.setAttribute("aria-invalid", String(invalidItem));
    amountInput.setAttribute("aria-invalid", String(invalidAmount));
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
    itemInput.removeAttribute("aria-invalid");
    amountInput.removeAttribute("aria-invalid");
  }

  function render() {
    expensesList.textContent = "";
    let totalCents = 0;

    for (const entry of expenses) {
      totalCents += entry.cents;

      const li = document.createElement("li");
      li.className = "expense-item";

      const nameSpan = document.createElement("span");
      nameSpan.className = "expense-name";
      nameSpan.textContent = entry.name;

      const metaDiv = document.createElement("div");
      metaDiv.className = "expense-meta";

      const amountSpan = document.createElement("span");
      amountSpan.className = "expense-amount";
      amountSpan.textContent = formatMoney(entry.cents);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-remove";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        const index = expenses.findIndex((item) => item.id === entry.id);
        if (index !== -1) {
          expenses.splice(index, 1);
          clearError();
          render();
        }
      });

      metaDiv.append(amountSpan, removeBtn);
      li.append(nameSpan, metaDiv);
      expensesList.append(li);
    }

    totalEl.textContent = formatMoney(totalCents);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = itemInput.value.trim();
    const rawAmount = amountInput.value.trim();
    const amount = Number(rawAmount);
    // Work in integer cents to avoid floating-point drift on decimal totals.
    const cents = Math.round(amount * 100);

    const invalidItem = name.length === 0;
    const invalidAmount =
      rawAmount.length === 0 || !Number.isFinite(amount) || amount <= 0 || cents <= 0;

    if (invalidItem || invalidAmount) {
      showError(
        "Invalid: enter a non-blank item name and a positive amount.",
        invalidItem,
        invalidAmount
      );
      if (invalidItem) {
        itemInput.focus();
      } else {
        amountInput.focus();
      }
      return;
    }

    expenses.push({ id: nextId++, name, cents });
    clearError();
    render();
    form.reset();
    itemInput.focus();
  });

  render();
})();
