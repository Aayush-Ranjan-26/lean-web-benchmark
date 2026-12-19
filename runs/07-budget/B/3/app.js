(function () {
  "use strict";

  const form = document.getElementById("expense-form");
  const itemInput = document.getElementById("item-input");
  const amountInput = document.getElementById("amount-input");
  const errorEl = document.getElementById("form-error");
  const expensesList = document.getElementById("expenses");
  const emptyState = document.getElementById("empty-state");
  const totalEl = document.getElementById("total");

  /** @type {Array<{ id: number, name: string, amount: number }>} */
  const expenses = [];
  let nextId = 1;

  function formatCurrency(value) {
    const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
    const safe = Math.abs(rounded) < 1e-9 ? 0 : rounded;
    return "$" + safe.toFixed(2);
  }

  function showError(message, invalidFields) {
    errorEl.textContent = message;
    errorEl.hidden = false;

    itemInput.removeAttribute("aria-invalid");
    amountInput.removeAttribute("aria-invalid");

    for (const field of invalidFields) {
      field.setAttribute("aria-invalid", "true");
    }

    if (invalidFields.length > 0) {
      invalidFields[0].focus();
    }
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
    itemInput.removeAttribute("aria-invalid");
    amountInput.removeAttribute("aria-invalid");
  }

  function updateTotalAndEmptyState() {
    const total = expenses.reduce((sum, entry) => sum + entry.amount, 0);
    totalEl.textContent = formatCurrency(total);
    emptyState.hidden = expenses.length > 0;
  }

  function removeExpense(id, rowEl) {
    const index = expenses.findIndex((entry) => entry.id === id);
    if (index === -1) {
      return;
    }

    expenses.splice(index, 1);
    rowEl.remove();
    clearError();
    updateTotalAndEmptyState();
  }

  function appendExpenseRow(entry) {
    const li = document.createElement("li");
    li.className = "expense-item";

    const nameSpan = document.createElement("span");
    nameSpan.className = "expense-name";
    nameSpan.textContent = entry.name;

    const metaDiv = document.createElement("div");
    metaDiv.className = "expense-meta";

    const amountSpan = document.createElement("span");
    amountSpan.className = "expense-amount";
    amountSpan.textContent = formatCurrency(entry.amount);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-remove";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", function () {
      removeExpense(entry.id, li);
    });

    metaDiv.appendChild(amountSpan);
    metaDiv.appendChild(removeBtn);
    li.appendChild(nameSpan);
    li.appendChild(metaDiv);
    expensesList.appendChild(li);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = itemInput.value.trim();
    const rawAmount = amountInput.value.trim();
    const amount = Number(rawAmount);

    const invalidFields = [];
    const nameInvalid = name.length === 0;
    const amountInvalid =
      rawAmount.length === 0 || !Number.isFinite(amount) || amount <= 0;

    if (nameInvalid) {
      invalidFields.push(itemInput);
    }
    if (amountInvalid) {
      invalidFields.push(amountInput);
    }

    if (invalidFields.length > 0) {
      if (nameInvalid && amountInvalid) {
        showError(
          "Invalid entry: enter an item name and a positive amount.",
          invalidFields
        );
      } else if (nameInvalid) {
        showError("Invalid item: name cannot be blank.", invalidFields);
      } else {
        showError(
          "Invalid amount: enter a number greater than 0.",
          invalidFields
        );
      }
      return;
    }

    clearError();

    const entry = {
      id: nextId++,
      name: name,
      amount: amount,
    };

    expenses.push(entry);
    appendExpenseRow(entry);
    updateTotalAndEmptyState();

    itemInput.value = "";
    amountInput.value = "";
    itemInput.focus();
  });

  updateTotalAndEmptyState();
})();
