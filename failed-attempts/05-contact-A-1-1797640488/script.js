const MIN_MESSAGE_LENGTH = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateFields(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length === 0) {
    errors.name = "Please enter your name.";
  }

  if (email.length === 0) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Please enter a message of at least ${MIN_MESSAGE_LENGTH} characters.`;
  }

  return errors;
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

function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
    },
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const errors = validateFields({
      name: fields.name.input.value,
      email: fields.email.input.value,
      message: fields.message.input.value,
    });

    const keys = Object.keys(fields);
    let firstInvalid = null;

    for (const key of keys) {
      const message = errors[key] || "";
      setFieldError(fields[key].input, fields[key].error, message);
      if (message && !firstInvalid) {
        firstInvalid = fields[key].input;
      }
    }

    if (firstInvalid) {
      statusEl.textContent = "";
      statusEl.hidden = true;
      firstInvalid.focus();
      return;
    }

    statusEl.textContent = "Message sent. (Simulated locally — no data was transmitted.)";
    statusEl.hidden = false;
    form.reset();
  });
}

if (typeof document !== "undefined") {
  initContactForm();
}
