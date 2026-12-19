(function () {
  "use strict";

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MIN_MESSAGE_LENGTH = 10;

  function validateForm(values) {
    const errors = {};
    const name = String(values.name || "").trim();
    const email = String(values.email || "").trim();
    const message = String(values.message || "").trim();

    if (!name) {
      errors.name = "Please enter your name.";
    }

    if (!email) {
      errors.email = "Please enter your email address.";
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (message.length < MIN_MESSAGE_LENGTH) {
      errors.message = "Message must be at least 10 characters.";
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
    const status = document.getElementById("form-status");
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

    if (!form || !status) {
      return;
    }

    function clearErrors() {
      Object.values(fields).forEach(function (field) {
        setFieldError(field.input, field.error, "");
      });
    }

    Object.entries(fields).forEach(function (entry) {
      const key = entry[0];
      const field = entry[1];
      field.input.addEventListener("input", function () {
        if (field.input.getAttribute("aria-invalid") === "true") {
          const currentErrors = validateForm({
            name: fields.name.input.value,
            email: fields.email.input.value,
            message: fields.message.input.value,
          });
          if (!currentErrors[key]) {
            setFieldError(field.input, field.error, "");
          }
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const errors = validateForm({
        name: fields.name.input.value,
        email: fields.email.input.value,
        message: fields.message.input.value,
      });

      const errorKeys = Object.keys(errors);
      if (errorKeys.length > 0) {
        status.textContent = "";
        status.hidden = true;

        Object.entries(fields).forEach(function (entry) {
          setFieldError(entry[1].input, entry[1].error, errors[entry[0]] || "");
        });

        fields[errorKeys[0]].input.focus();
        return;
      }

      clearErrors();
      const senderName = fields.name.input.value.trim();
      status.textContent = "Message sent locally. Thank you, " + senderName + ".";
      status.hidden = false;
      form.reset();
    });
  }

  initContactForm();
})();
