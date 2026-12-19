(function () {
  "use strict";

  var form = document.getElementById("expense-form");
  var itemInput = document.getElementById("item-input");
  var amountInput = document.getElementById("amount-input");
  var errorEl = document.getElementById("error-message");
  var expensesList = document.getElementById("expenses");
  var totalEl = document.getElementById("total");
  var entryCountEl = document.getElementById("entry-count");
  var emptyStateEl = document.getElementById("empty-state");

  var expenses = [];
  var nextId = 1;

  function formatCurrency(cents) {
    return "$" + (cents / 100).toFixed(2);
  }

  function showError(message, invalidFields) {
    errorEl.textContent = message;
    errorEl.hidden = false;

    itemInput.removeAttribute("aria-invalid");
    amountInput.removeAttribute("aria-invalid");

    for (var i = 0; i < invalidFields.length; i++) {
      invalidFields[i].setAttribute("aria-invalid", "true");
    }
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
    itemInput.removeAttribute("aria-invalid");
    amountInput.removeAttribute("aria-invalid");
  }

  function updateSummary() {
    var totalCents = 0;
    for (var i = 0; i < expenses.length; i++) {
      totalCents += expenses[i].cents;
    }

    totalEl.textContent = formatCurrency(totalCents);
    entryCountEl.textContent =
      expenses.length === 1 ? "1 item" : expenses.length + " items";
    emptyStateEl.hidden = expenses.length > 0;
  }

  function removeExpense(id, removedButton) {
    var index = -1;
    for (var i = 0; i < expenses.length; i++) {
      if (expenses[i].id === id) {
        index = i;
        break;
      }
    }

    if (index === -1) {
      return;
    }

    var li = removedButton.closest("li");
    var nextFocusLi = li ? li.nextElementSibling || li.previousElementSibling : null;

    expenses.splice(index, 1);
    if (li && li.parentNode === expensesList) {
      expensesList.removeChild(li);
    }

    updateSummary();

    if (nextFocusLi) {
      var nextBtn = nextFocusLi.querySelector("button");
      if (nextBtn) {
        nextBtn.focus();
      }
    } else {
      itemInput.focus();
    }
  }

  function createExpenseElement(expense) {
    var li = document.createElement("li");
    li.className = "expense-item";
    li.dataset.id = String(expense.id);

    var nameSpan = document.createElement("span");
    nameSpan.className = "expense-name";
    nameSpan.textContent = expense.name;

    var amountSpan = document.createElement("span");
    amountSpan.className = "expense-amount";
    amountSpan.textContent = formatCurrency(expense.cents);

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-remove";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", "Remove " + expense.name);
    removeBtn.addEventListener("click", function () {
      removeExpense(expense.id, removeBtn);
    });

    li.appendChild(nameSpan);
    li.appendChild(amountSpan);
    li.appendChild(removeBtn);

    return li;
  }

  function handleSubmit(event) {
    event.preventDefault();

    var rawName = itemInput.value.trim();
    var rawAmount = amountInput.value.trim();
    var numericAmount = Number(rawAmount);
    var cents = Math.round(numericAmount * 100);

    var nameValid = rawName.length > 0;
    var amountValid =
      rawAmount.length > 0 &&
      Number.isFinite(numericAmount) &&
      numericAmount > 0 &&
      cents > 0;

    if (!nameValid && !amountValid) {
      showError(
        "Invalid entry. Enter an item name and an amount greater than 0.",
        [itemInput, amountInput]
      );
      itemInput.focus();
      return;
    }

    if (!nameValid) {
      showError("Invalid item. Please enter a non-blank item name.", [itemInput]);
      itemInput.focus();
      return;
    }

    if (!amountValid) {
      showError("Invalid amount. Please enter a number greater than 0.", [amountInput]);
      amountInput.focus();
      return;
    }

    clearError();

    var expense = {
      id: nextId++,
      name: rawName,
      cents: cents
    };

    expenses.push(expense);
    expensesList.appendChild(createExpenseElement(expense));
    updateSummary();

    form.reset();
    itemInput.focus();
  }

  form.addEventListener("submit", handleSubmit);
  itemInput.addEventListener("input", function () {
    if (!errorEl.hidden && itemInput.hasAttribute("aria-invalid") && itemInput.value.trim().length > 0) {
      itemInput.removeAttribute("aria-invalid");
      if (!amountInput.hasAttribute("aria-invalid")) {
        clearError();
      }
    }
  });
  amountInput.addEventListener("input", function () {
    if (!errorEl.hidden && amountInput.hasAttribute("aria-invalid")) {
      var val = Number(amountInput.value.trim());
      if (amountInput.value.trim().length > 0 && Number.isFinite(val) && val > 0 && Math.round(val * 100) > 0) {
        amountInput.removeAttribute("aria-invalid");
        if (!itemInput.hasAttribute("aria-invalid")) {
          clearError();
        }
      }
    }
  });

  updateSummary();
})();
