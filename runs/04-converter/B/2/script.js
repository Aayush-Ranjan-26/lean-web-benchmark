(function () {
  "use strict";

  const NUMBER_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

  const form = document.getElementById("converter-form");
  const celsiusInput = document.getElementById("celsius");
  const resultOutput = document.getElementById("result");
  const errorMessage = document.getElementById("error");

  function formatNumber(value) {
    if (!Number.isFinite(value)) {
      return "";
    }
    if (Math.abs(value) >= 1e15 || (value !== 0 && Math.abs(value) < 1e-6)) {
      const normalized = Number(value.toPrecision(12));
      return Object.is(normalized, -0) ? "0" : normalized.toString();
    }
    const rounded = Number(value.toFixed(10));
    return Object.is(rounded, -0) ? "0" : rounded.toString();
  }

  function showError(message) {
    resultOutput.textContent = "";
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    celsiusInput.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
    celsiusInput.removeAttribute("aria-invalid");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const raw = celsiusInput.value.trim();

    if (raw === "" || !NUMBER_PATTERN.test(raw)) {
      showError("Invalid input. Please enter a numeric temperature in Celsius.");
      return;
    }

    const celsius = Number(raw);
    if (!Number.isFinite(celsius)) {
      showError("Invalid input. Please enter a finite numeric temperature in Celsius.");
      return;
    }

    const fahrenheit = (celsius * 9) / 5 + 32;
    if (!Number.isFinite(fahrenheit)) {
      showError("Invalid input. Temperature value is out of range.");
      return;
    }

    clearError();
    resultOutput.textContent = formatNumber(fahrenheit) + "°F";
  });
})();
