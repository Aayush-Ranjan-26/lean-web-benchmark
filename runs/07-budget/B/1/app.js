(function () {
  "use strict";

  var form = document.getElementById("expense-form");
  var itemInput = document.getElementById("item");
  var amountInput = document.getElementById("amount");
  var errorEl = document.getElementById("error-message");
  var expensesList = document.getElementById("expenses");
  var totalEl = document.getElementById("total");
  var emptyStateEl = document.getElementById("empty-state");
  var countEl = document.getElementById("expense-count");

  var expenses = [];
  var nextId = 1;

  function formatCurrency(cents) {
    return "$" + (cents / 100).toFixed(2);
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
    itemInput.removeAttribute("aria-invalid");
    amountInput.removeAttribute("aria-invalid");
  }

  function updateSummary() {
    var totalCents = 0;
    for (var i = 0; i < expenses.length; i += 1) {
      totalCents += expenses[i].cents;
    }

    totalEl.textContent = formatCurrency(totalCents);
    var count = expenses.length;
    countEl.textContent = count === 1 ? "1 item" : count + " items";
    emptyStateEl.hidden = count > 0;
  }

  function renderExpenses() {
    while (expensesList.firstChild) {
      expensesList.removeChild(expensesList.firstChild);
    }

    for (var i = 0; i < expenses.length; i += 1) {
      (function (expense) {
        var li = document.createElement("li");
        li.className = "expense-item";

        var nameSpan = document.createElement("span");
        nameSpan.className = "expense-name";
        nameSpan.id = "expense-name-" + expense.id;
        nameSpan.textContent = expense.name;

        var actionsDiv = document.createElement("div");
        actionsDiv.className = "expense-actions";

        var amountSpan = document.createElement("span");
        amountSpan.className = "expense-amount";
        amountSpan.textContent = formatCurrency(expense.cents);

        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-remove";
        removeBtn.textContent = "Remove";
        removeBtn.setAttribute("aria-describedby", nameSpan.id);
        removeBtn.addEventListener("click", function () {
          removeExpense(expense.id);
        });

        actionsDiv.appendChild(amountSpan);
        actionsDiv.appendChild(removeBtn);
        li.appendChild(nameSpan);
        li.appendChild(actionsDiv);
        expensesList.appendChild(li);
      })(expenses[i]);
    }

    updateSummary();
  }

  function removeExpense(id) {
    expenses = expenses.filter(function (expense) {
      return expense.id !== id;
    });
    renderExpenses();
    if (expenses.length === 0) {
      itemInput.focus();
    }
  }

  function validateInput(name, rawAmount) {
    var trimmedName = name.trim();
    var trimmedAmount = rawAmount.trim();
    var parsedAmount = Number(trimmedAmount);
    var cents = Math.round(parsedAmount * 100);

    var nameValid = trimmedName.length > 0;
    var amountValid =
      trimmedAmount.length > 0 &&
      Number.isFinite(parsedAmount) &&
      parsedAmount > 0 &&
      cents > 0;

    if (!nameValid) {
      itemInput.setAttribute("aria-invalid", "true");
    }
    if (!amountValid) {
      amountInput.setAttribute("aria-invalid", "true");
    }

    if (!nameValid && !amountValid) {
      return { valid: false, message: "Invalid item and amount. Enter a name and a positive amount." };
    }
    if (!nameValid) {
      return { valid: false, message: "Invalid item. Please enter an expense name." };
    }
    if (!amountValid) {
      return { valid: false, message: "Invalid amount. Please enter a positive number." };
    }

    return { valid: true, name: trimmedName, cents: cents };
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();

    var result = validateInput(itemInput.value, amountInput.value);
    if (!result.valid) {
      showError(result.message);
      if (itemInput.getAttribute("aria-invalid") === "true") {
        itemInput.focus();
      } else {
        amountInput.focus();
      }
      return;
    }

    expenses.push({
      id: nextId,
      name: result.name,
      cents: result.cents
    });
    nextId += 1;

    itemInput.value = "";
    amountInput.value = "";
    renderExpenses();
    itemInput.focus();
  });

  itemInput.addEventListener("input", function () {
    if (!errorEl.hidden) {
      clearError();
    }
  });

  amountInput.addEventListener("input", function () {
    if (!errorEl.hidden) {
      clearError();
    }
  });

  updateSummary();
})();
