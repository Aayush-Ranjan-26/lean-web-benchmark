(function () {
  "use strict";

  const VALID_SLOTS = new Set(["09:00", "11:00", "15:00"]);
  const bookedSlots = new Map();

  const form = document.getElementById("booking-form");
  const slotSelect = document.getElementById("slot");
  const nameInput = document.getElementById("name");
  const feedback = document.getElementById("feedback");
  const slotList = document.getElementById("slot-list");

  function showInvalid(detail) {
    feedback.hidden = false;
    feedback.className = "feedback is-error";
    feedback.setAttribute("role", "alert");
    feedback.textContent = "";

    const label = document.createElement("strong");
    label.textContent = "Invalid";
    feedback.appendChild(label);

    if (detail) {
      feedback.appendChild(document.createTextNode(" \u2014 " + detail));
    }
  }

  function showConfirmation(name, slot) {
    feedback.hidden = false;
    feedback.className = "feedback is-success";
    feedback.setAttribute("role", "status");
    feedback.textContent = "";

    const label = document.createElement("strong");
    label.textContent = "Confirmed:";
    feedback.appendChild(label);
    feedback.appendChild(
      document.createTextNode(" " + name + " is booked for " + slot + ".")
    );
  }

  function markSlotBooked(slot, name) {
    const option = Array.from(slotSelect.options).find(
      (opt) => opt.value === slot
    );
    if (option) {
      option.disabled = true;
      option.textContent = slot + " (Booked)";
    }

    const item = slotList.querySelector('[data-slot="' + slot + '"]');
    if (item) {
      item.classList.add("is-booked");
      const status = item.querySelector(".slot-status");
      if (status) {
        status.className = "slot-status is-booked";
        status.textContent = "Booked \u00b7 " + name;
      }
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const selectedSlot = slotSelect.value.trim();
    const enteredName = nameInput.value.trim();

    if (!enteredName || !VALID_SLOTS.has(selectedSlot)) {
      showInvalid("enter your name and choose an available slot.");
      return;
    }

    if (bookedSlots.has(selectedSlot)) {
      showInvalid(selectedSlot + " is already booked for this session.");
      return;
    }

    bookedSlots.set(selectedSlot, enteredName);
    markSlotBooked(selectedSlot, enteredName);
    showConfirmation(enteredName, selectedSlot);

    slotSelect.value = "";
    nameInput.value = "";
  });
})();
