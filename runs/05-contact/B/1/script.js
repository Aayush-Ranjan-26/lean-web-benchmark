(function () {
  "use strict";

  var MIN_MESSAGE_LENGTH = 10;
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var form = document.getElementById("contact-form");
  var nameInput = document.getElementById("name");
  var emailInput = document.getElementById("email");
  var messageInput = document.getElementById("message");

  var nameError = document.getElementById("name-error");
  var emailError = document.getElementById("email-error");
  var messageError = document.getElementById("message-error");
  var messageCount = document.getElementById("message-count");

  var statusBanner = document.getElementById("form-status");
  var statusText = document.getElementById("form-status-text");

  function isValidEmail(value) {
    var trimmed = value.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      return false;
    }
    if (trimmed.indexOf("..") !== -1) {
      return false;
    }
    var parts = trimmed.split("@");
    var domainLabels = parts[1].split(".");
    for (var i = 0; i < domainLabels.length; i += 1) {
      var label = domainLabels[i];
      if (!label || label.charAt(0) === "-" || label.charAt(label.length - 1) === "-") {
        return false;
      }
    }
    return true;
  }

  function validateName(value) {
    if (value.trim().length === 0) {
      return "Please enter your name.";
    }
    return "";
  }

  function validateEmail(value) {
    var trimmed = value.trim();
    if (trimmed.length === 0) {
      return "Please enter your email address.";
    }
    if (!isValidEmail(trimmed)) {
      return "Please enter a valid email address (for example, name@example.com).";
    }
    return "";
  }

  function validateMessage(value) {
    var length = value.trim().length;
    if (length === 0) {
      return "Please enter a message of at least 10 characters.";
    }
    if (length < MIN_MESSAGE_LENGTH) {
      return "Message must be at least 10 characters (currently " + length + ").";
    }
    return "";
  }

  function setFieldError(input, errorEl, message) {
    if (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
  }

  function hideStatus() {
    statusBanner.hidden = true;
    statusText.textContent = "";
  }

  function showSuccessStatus() {
    statusText.textContent =
      "Message sent. Your submission was simulated locally and no data left your browser.";
    statusBanner.hidden = false;
    statusBanner.focus();
  }

  function updateMessageCount() {
    var length = messageInput.value.trim().length;
    if (length >= MIN_MESSAGE_LENGTH) {
      messageCount.textContent = length + " characters (ready)";
      messageCount.setAttribute("data-met", "true");
    } else {
      messageCount.textContent = length + " / " + MIN_MESSAGE_LENGTH + " minimum";
      messageCount.setAttribute("data-met", "false");
    }
  }

  var fields = [
    { input: nameInput, errorEl: nameError, validate: validateName },
    { input: emailInput, errorEl: emailError, validate: validateEmail },
    { input: messageInput, errorEl: messageError, validate: validateMessage }
  ];

  fields.forEach(function (field) {
    field.input.addEventListener("input", function () {
      if (field.input === messageInput) {
        updateMessageCount();
      }
      if (field.input.getAttribute("aria-invalid") === "true") {
        setFieldError(field.input, field.errorEl, field.validate(field.input.value));
      }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var firstInvalidInput = null;

    fields.forEach(function (field) {
      var errorMessage = field.validate(field.input.value);
      setFieldError(field.input, field.errorEl, errorMessage);
      if (errorMessage && !firstInvalidInput) {
        firstInvalidInput = field.input;
      }
    });

    if (firstInvalidInput) {
      hideStatus();
      firstInvalidInput.focus();
      return;
    }

    form.reset();
    updateMessageCount();
    showSuccessStatus();
  });

  updateMessageCount();
})();
