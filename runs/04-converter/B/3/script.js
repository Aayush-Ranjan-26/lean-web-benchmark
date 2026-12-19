(function () {
  "use strict";

  const form = document.getElementById("converter-form");
  const celsiusInput = document.getElementById("celsius");
  const resultOutput = document.getElementById("result");
  const errorMessage = document.getElementById("error-message");

  const NUMERIC_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

  function formatFahrenheit(value) {
    if (Object.is(value, -0)) {
      return "0";
    }
    if (Math.abs(value) < 1e9) {
      return String(Number(value.toFixed(10)));
    }
    return String(value);
  }

  function showError(message) {
    resultOutput.textContent = "";
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    celsiusInput.setAttribute("aria-invalid", "true");
  }

  function showResult(fahrenheit) {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
    celsiusInput.removeAttribute("aria-invalid");
    resultOutput.textContent = `${formatFahrenheit(fahrenheit)} °F`;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const raw = celsiusInput.value.trim();
    if (raw === "" || !NUMERIC_PATTERN.test(raw)) {
      showError("Invalid input. Please enter a numeric value in Celsius.");
      return;
    }

    const celsius = Number(raw);
    if (!Number.isFinite(celsius)) {
      showError("Invalid input. Please enter a finite numeric value in Celsius.");
      return;
    }

    const fahrenheit = (celsius * 9) / 5 + 32;
    if (!Number.isFinite(fahrenheit)) {
      showError("Invalid input. Temperature value is out of range.");
      return;
    }

    showResult(fahrenheit);
  });
})();
