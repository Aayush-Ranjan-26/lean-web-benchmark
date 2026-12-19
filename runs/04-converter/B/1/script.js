(function () {
  "use strict";

  const NUMBER_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

  const form = document.getElementById("converter-form");
  const celsiusInput = document.getElementById("celsius");
  const resultOutput = document.getElementById("result");
  const errorMessage = document.getElementById("error");

  function clearResult() {
    resultOutput.textContent = "";
  }

  function showError(message) {
    clearResult();
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    celsiusInput.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
    celsiusInput.removeAttribute("aria-invalid");
  }

  function formatNumber(value) {
    if (value === 0 || Object.is(value, -0)) {
      return "0";
    }
    if (Math.abs(value) >= 1e12 || (Math.abs(value) > 0 && Math.abs(value) < 1e-6)) {
      return String(value);
    }
    return String(Number(value.toFixed(10)));
  }

  function handleConvert(event) {
    event.preventDefault();

    const raw = celsiusInput.value.trim();

    if (raw === "" || !NUMBER_PATTERN.test(raw)) {
      showError("Invalid input: please enter a numeric Celsius value.");
      return;
    }

    const celsius = Number(raw);
    if (!Number.isFinite(celsius)) {
      showError("Invalid input: please enter a finite numeric Celsius value.");
      return;
    }

    const fahrenheit = (celsius * 9) / 5 + 32;
    if (!Number.isFinite(fahrenheit)) {
      showError("Invalid input: temperature is out of supported range.");
      return;
    }

    clearError();
    resultOutput.textContent = `${formatNumber(fahrenheit)}\u00B0F`;
  }

  form.addEventListener("submit", handleConvert);
})();
