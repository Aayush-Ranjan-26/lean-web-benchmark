(function () {
  "use strict";

  const VALID_SLOTS = new Set(["09:00", "11:00", "15:00"]);
  const bookedSlots = new Map();

  const form = document.getElementById("booking-form");
  const slotSelect = document.getElementById("slot");
  const nameInput = document.getElementById("name");
  const statusBox = document.getElementById("status");
  const statusMessage = document.getElementById("status-message");
  const statusDetail = document.getElementById("status-detail");
  const slotList = document.getElementById("slot-list");

  function clearFieldErrors() {
    slotSelect.removeAttribute("aria-invalid");
    nameInput.removeAttribute("aria-invalid");
  }

  function showStatus(type, message, detail) {
    statusBox.hidden = false;
    statusBox.className = "status " + (type === "success" ? "status--success" : "status--error");
    statusBox.setAttribute("role", type === "success" ? "status" : "alert");
    statusBox.setAttribute("aria-live", type === "success" ? "polite" : "assertive");
    statusMessage.textContent = message;
    statusDetail.textContent = detail || "";
  }

  function markSlotBooked(slot, name) {
    const option = Array.from(slotSelect.options).find(function (opt) {
      return opt.value === slot;
    });
    if (option) {
      option.disabled = true;
    }

    const item = slotList.querySelector('[data-slot="' + slot + '"]');
    if (item) {
      const badge = item.querySelector(".slot-badge");
      if (badge) {
        badge.textContent = "Booked — " + name;
        badge.className = "slot-badge slot-badge--booked";
      }
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearFieldErrors();

    const selectedSlot = slotSelect.value;
    const trimmedName = nameInput.value.trim();

    const hasValidSlot = VALID_SLOTS.has(selectedSlot);
    const hasName = trimmedName.length > 0;

    if (!hasValidSlot || !hasName) {
      if (!hasValidSlot) {
        slotSelect.setAttribute("aria-invalid", "true");
      }
      if (!hasName) {
        nameInput.setAttribute("aria-invalid", "true");
      }
      showStatus("error", "Invalid", "Enter your name and choose a valid time slot.");
      if (!hasValidSlot) {
        slotSelect.focus();
      } else {
        nameInput.focus();
      }
      return;
    }

    if (bookedSlots.has(selectedSlot)) {
      slotSelect.setAttribute("aria-invalid", "true");
      showStatus("error", "Invalid", selectedSlot + " is already booked for this session.");
      slotSelect.focus();
      return;
    }

    bookedSlots.set(selectedSlot, trimmedName);
    markSlotBooked(selectedSlot, trimmedName);
    showStatus("success", "Booking confirmed for " + trimmedName + " at " + selectedSlot + ".", "");

    form.reset();
  });
})();
