(function () {
  "use strict";

  const form = document.getElementById("expense-form");
  const itemInput = document.getElementById("item-input");
  const amountInput = document.getElementById("amount-input");
  const errorEl = document.getElementById("error-message");
  const expensesList = document.getElementById("expenses");
  const totalEl = document.getElementById("total");
  const emptyStateEl = document.getElementById("empty-state");

  const expenses = [];
  let nextId = 1;

  function formatCurrency(cents) {
    return "$" + (cents / 100).toFixed(2);
  }

  function validateExpense(rawName, rawAmount) {
    const name = rawName.trim();
    if (!name) {
      return { valid: false, error: "Invalid: enter an item name." };
    }

    const numeric = Number(rawAmount);
    if (rawAmount.trim() === "" || !Number.isFinite(numeric) || numeric <= 0) {
      return { valid: false, error: "Invalid: enter an amount greater than 0." };
    }

    // Store integer cents to prevent floating-point drift when summing totals.
    const cents = Math.round(numeric * 100);
    if (cents <= 0) {
      return { valid: false, error: "Invalid: enter an amount greater than 0." };
    }

    return { valid: true, name, cents };
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = !message;
  }

  function render() {
    expensesList.replaceChildren();

    let totalCents = 0;
    for (const expense of expenses) {
      totalCents += expense.cents;

      const li = document.createElement("li");
      li.className = "expense-item";

      const nameSpan = document.createElement("span");
      nameSpan.className = "expense-name";
      nameSpan.textContent = expense.name;

      const metaDiv = document.createElement("div");
      metaDiv.className = "expense-meta";

      const amountSpan = document.createElement("span");
      amountSpan.className = "expense-amount";
      amountSpan.textContent = formatCurrency(expense.cents);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-remove";
      removeBtn.textContent = "Remove";
      removeBtn.setAttribute("aria-label", "Remove " + expense.name);
      removeBtn.addEventListener("click", () => removeExpense(expense.id));

      metaDiv.append(amountSpan, removeBtn);
      li.append(nameSpan, metaDiv);
      expensesList.append(li);
    }

    totalEl.textContent = formatCurrency(totalCents);
    emptyStateEl.hidden = expenses.length > 0;
  }

  function removeExpense(id) {
    const index = expenses.findIndex((entry) => entry.id === id);
    if (index === -1) return;
    expenses.splice(index, 1);
    render();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = validateExpense(itemInput.value, amountInput.value);
    if (!result.valid) {
      showError(result.error);
      return;
    }

    showError("");
    expenses.push({ id: nextId++, name: result.name, cents: result.cents });
    form.reset();
    itemInput.focus();
    render();
  });

  render();
})();
