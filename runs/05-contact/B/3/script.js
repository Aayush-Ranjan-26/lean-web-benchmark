(function () {
  "use strict";

  const MIN_MESSAGE_LENGTH = 10;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const form = document.getElementById("contact-form");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const messageCount = document.getElementById("message-count");
  const statusBanner = document.getElementById("form-status");
  const statusText = document.getElementById("form-status-text");

  const fields = {
    name: {
      input: nameInput,
      errorEl: document.getElementById("name-error"),
      validate(value) {
        if (value.trim().length === 0) {
          return "Please enter your name.";
        }
        return "";
      },
    },
    email: {
      input: emailInput,
      errorEl: document.getElementById("email-error"),
      validate(value) {
        const trimmed = value.trim();
        if (trimmed.length === 0) {
          return "Please enter your email address.";
        }
        if (!EMAIL_PATTERN.test(trimmed)) {
          return "Please enter a valid email address (for example, name@example.com).";
        }
        return "";
      },
    },
    message: {
      input: messageInput,
      errorEl: document.getElementById("message-error"),
      validate(value) {
        const len = value.trim().length;
        if (len < MIN_MESSAGE_LENGTH) {
          const remaining = MIN_MESSAGE_LENGTH - len;
          return (
            "Please enter a message of at least " +
            MIN_MESSAGE_LENGTH +
            " characters (" +
            remaining +
            " more needed)."
          );
        }
        return "";
      },
    },
  };

  function setFieldError(field, message) {
    if (message) {
      field.input.setAttribute("aria-invalid", "true");
      field.errorEl.textContent = message;
      field.errorEl.hidden = false;
    } else {
      field.input.setAttribute("aria-invalid", "false");
      field.errorEl.textContent = "";
      field.errorEl.hidden = true;
    }
  }

  function clearStatus() {
    statusBanner.hidden = true;
    statusText.textContent = "";
  }

  function showSuccessStatus() {
    statusText.textContent = "Message sent. This was simulated locally and the form has been reset.";
    statusBanner.hidden = false;
  }

  function updateMessageCount() {
    const length = messageInput.value.trim().length;
    if (length >= MIN_MESSAGE_LENGTH) {
      messageCount.textContent = length + " / " + MIN_MESSAGE_LENGTH + " min";
      messageCount.classList.add("is-met");
    } else {
      messageCount.textContent = length + " / " + MIN_MESSAGE_LENGTH + " min";
      messageCount.classList.remove("is-met");
    }
  }

  Object.keys(fields).forEach(function (key) {
    const field = fields[key];
    field.input.addEventListener("input", function () {
      if (field.input.getAttribute("aria-invalid") === "true") {
        const error = field.validate(field.input.value);
        setFieldError(field, error);
      }
      if (key === "message") {
        updateMessageCount();
      }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearStatus();

    let firstInvalidInput = null;
    let isValid = true;

    ["name", "email", "message"].forEach(function (key) {
      const field = fields[key];
      const error = field.validate(field.input.value);
      setFieldError(field, error);
      if (error) {
        isValid = false;
        if (!firstInvalidInput) {
          firstInvalidInput = field.input;
        }
      }
    });

    if (!isValid) {
      // Preserve entered values and focus the first invalid field.
      firstInvalidInput.focus();
      return;
    }

    // Local simulation only: show status containing "Message sent" and reset the form.
    form.reset();
    updateMessageCount();
    showSuccessStatus();
  });

  updateMessageCount();
})();
