(function () {
  "use strict";

  var EMAIL_RE = /^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/;
  var MIN_MESSAGE_LENGTH = 10;

  function validateContact(values) {
    var name = String(values.name || "").trim();
    var email = String(values.email || "").trim();
    var message = String(values.message || "").trim();
    var errors = {};

    if (!name) {
      errors.name = "Please enter your name.";
    }

    if (!email) {
      errors.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!message) {
      errors.message = "Please enter a message.";
    } else if (message.length < MIN_MESSAGE_LENGTH) {
      errors.message = "Message must be at least 10 characters.";
    }

    return errors;
  }

  function setFieldError(input, errorEl, message, baseHintId) {
    var describedBy = baseHintId ? [baseHintId] : [];

    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute("aria-invalid", "true");
      describedBy.push(errorEl.id);
    } else {
      errorEl.textContent = "";
      errorEl.hidden = true;
      input.removeAttribute("aria-invalid");
    }

    if (describedBy.length) {
      input.setAttribute("aria-describedby", describedBy.join(" "));
    } else {
      input.removeAttribute("aria-describedby");
    }
  }

  function initForm() {
    var form = document.getElementById("contact-form");
    var statusEl = document.getElementById("form-status");
    if (!form || !statusEl) {
      return;
    }

    var fields = [
      {
        key: "name",
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        hintId: ""
      },
      {
        key: "email",
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        hintId: ""
      },
      {
        key: "message",
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        hintId: "message-hint"
      }
    ];

    function getValues() {
      return {
        name: fields[0].input.value,
        email: fields[1].input.value,
        message: fields[2].input.value
      };
    }

    function clearStatus() {
      statusEl.textContent = "";
      statusEl.hidden = true;
    }

    function applyErrors(errors) {
      var firstInvalid = null;

      fields.forEach(function (field) {
        var msg = errors[field.key] || "";
        setFieldError(field.input, field.error, msg, field.hintId);
        if (msg && !firstInvalid) {
          firstInvalid = field.input;
        }
      });

      return firstInvalid;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var errors = validateContact(getValues());
      var firstInvalid = applyErrors(errors);

      if (firstInvalid) {
        clearStatus();
        firstInvalid.focus();
        return;
      }

      form.reset();
      applyErrors({});
      statusEl.textContent = "Message sent. This submission was simulated locally.";
      statusEl.hidden = false;
    });

    fields.forEach(function (field) {
      field.input.addEventListener("input", function () {
        if (field.input.getAttribute("aria-invalid") === "true") {
          var errors = validateContact(getValues());
          setFieldError(
            field.input,
            field.error,
            errors[field.key] || "",
            field.hintId
          );
        }
        if (!statusEl.hidden) {
          clearStatus();
        }
      });
    });
  }

  initForm();
})();
