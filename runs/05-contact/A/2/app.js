"use strict";

const MIN_MESSAGE_LENGTH = 10;
const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

function validateContactForm({ name, email, message }) {
  const errors = {};
  const trimmedName = String(name ?? "").trim();
  const trimmedEmail = String(email ?? "").trim();
  const trimmedMessage = String(message ?? "").trim();

  if (!trimmedName) {
    errors.name = "Enter your name.";
  }

  if (!trimmedEmail) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Message must be at least ${MIN_MESSAGE_LENGTH} characters.`;
  }

  return errors;
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const fields = ["name", "email", "message"].map((id) => ({
    id,
    input: document.getElementById(id),
    error: document.getElementById(`${id}-error`),
  }));

  function clearStatus() {
    statusEl.textContent = "";
    statusEl.hidden = true;
  }

  function renderErrors(errors) {
    let firstInvalid = null;

    for (const { id, input, error } of fields) {
      const message = errors[id] || "";
      error.textContent = message;
      error.hidden = !message;

      if (message) {
        input.setAttribute("aria-invalid", "true");
        if (!firstInvalid) firstInvalid = input;
      } else {
        input.removeAttribute("aria-invalid");
      }
    }

    if (firstInvalid) firstInvalid.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearStatus();

    const values = {};
    for (const { id, input } of fields) {
      values[id] = input.value;
    }

    const errors = validateContactForm(values);
    renderErrors(errors);

    if (Object.keys(errors).length > 0) return;

    statusEl.textContent = "Message sent. This submission was simulated locally.";
    statusEl.hidden = false;
    form.reset();
  });
}

if (typeof document !== "undefined") {
  initContactForm();
}

// Allow direct Node assertion tests without a bundler.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateContactForm, MIN_MESSAGE_LENGTH };
}
