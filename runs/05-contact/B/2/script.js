(() => {
  "use strict";

  const MIN_MESSAGE_LENGTH = 10;

  const form = document.getElementById("contact-form");
  const statusBanner = document.getElementById("form-status");
  const statusText = document.getElementById("form-status-text");
  const messageCount = document.getElementById("message-count");

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
      validate(value) {
        if (value.trim().length === 0) {
          return "Name is required. Please enter your name.";
        }
        return "";
      },
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate(value) {
        const trimmed = value.trim();
        if (trimmed.length === 0) {
          return "Email is required. Please enter a valid email address.";
        }
        if (!isValidEmail(trimmed)) {
          return "Please enter a valid email address (for example, alex@example.com).";
        }
        return "";
      },
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate(value) {
        const length = value.trim().length;
        if (length === 0) {
          return `Message is required and must be at least ${MIN_MESSAGE_LENGTH} characters.`;
        }
        if (length < MIN_MESSAGE_LENGTH) {
          const remaining = MIN_MESSAGE_LENGTH - length;
          const unit = remaining === 1 ? "character" : "characters";
          return `Message must be at least ${MIN_MESSAGE_LENGTH} characters (${remaining} more ${unit} needed).`;
        }
        return "";
      },
    },
  };

  function isValidEmail(email) {
    if (email.length > 254 || /\s/.test(email)) {
      return false;
    }

    const parts = email.split("@");
    if (parts.length !== 2) {
      return false;
    }

    const [local, domain] = parts;
    if (!local || !domain || local.length > 64) {
      return false;
    }
    if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
      return false;
    }
    if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) {
      return false;
    }

    const domainLabels = domain.split(".");
    if (domainLabels.length < 2) {
      return false;
    }

    const tld = domainLabels[domainLabels.length - 1];
    if (tld.length < 2 || !/^[a-zA-Z]+$/.test(tld)) {
      return false;
    }

    return domainLabels.every(
      (label) => label.length > 0 && !label.startsWith("-") && !label.endsWith("-")
    );
  }

  function setFieldError(field, message) {
    if (message) {
      field.input.setAttribute("aria-invalid", "true");
      field.error.textContent = message;
      field.error.hidden = false;
    } else {
      field.input.removeAttribute("aria-invalid");
      field.error.textContent = "";
      field.error.hidden = true;
    }
  }

  function clearStatus() {
    statusBanner.hidden = true;
    statusBanner.classList.remove("is-error");
    statusText.textContent = "";
  }

  function showSuccessStatus() {
    statusBanner.classList.remove("is-error");
    statusText.innerHTML = "";

    const strong = document.createElement("strong");
    strong.textContent = "Message sent.";
    statusText.appendChild(strong);
    statusText.appendChild(
      document.createTextNode(
        " Simulated locally — no data was transmitted over the network."
      )
    );

    statusBanner.hidden = false;
  }

  function updateMessageCount() {
    const length = fields.message.input.value.trim().length;
    if (length < MIN_MESSAGE_LENGTH) {
      messageCount.textContent = `${length} / ${MIN_MESSAGE_LENGTH} min`;
    } else {
      messageCount.textContent = `${length} characters`;
    }
  }

  function validateField(key) {
    const field = fields[key];
    const errorMessage = field.validate(field.input.value);
    setFieldError(field, errorMessage);
    return errorMessage === "";
  }

  function simulateLocalSend() {
    return {
      ok: true,
      timestamp: new Date().toISOString(),
    };
  }

  // Re-validate active error fields as the user edits and keep counter in sync
  Object.entries(fields).forEach(([key, field]) => {
    field.input.addEventListener("input", () => {
      if (key === "message") {
        updateMessageCount();
      }
      if (field.input.getAttribute("aria-invalid") === "true") {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const orderedKeys = ["name", "email", "message"];
    let firstInvalidField = null;

    orderedKeys.forEach((key) => {
      const valid = validateField(key);
      if (!valid && !firstInvalidField) {
        firstInvalidField = fields[key].input;
      }
    });

    if (firstInvalidField) {
      clearStatus();
      firstInvalidField.focus();
      return;
    }

    const result = simulateLocalSend();
    if (result.ok) {
      form.reset();
      orderedKeys.forEach((key) => setFieldError(fields[key], ""));
      updateMessageCount();
      showSuccessStatus();
    }
  });

  // Initialize character counter on load
  updateMessageCount();
})();
