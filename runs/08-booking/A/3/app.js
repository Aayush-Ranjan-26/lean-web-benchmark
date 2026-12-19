const VALID_SLOTS = new Set(["09:00", "11:00", "15:00"]);

function bookSlot(rawName, rawSlot, bookedSlots) {
  const name = String(rawName || "").trim();
  const slot = String(rawSlot || "").trim();

  if (!name || !VALID_SLOTS.has(slot) || bookedSlots.has(slot)) {
    return { ok: false, message: "Invalid" };
  }

  bookedSlots.add(slot);
  return {
    ok: true,
    name,
    slot,
    message: `Booked for ${name} at ${slot}.`,
  };
}

function initBookingApp() {
  const form = document.getElementById("booking-form");
  const slotSelect = document.getElementById("slot");
  const nameInput = document.getElementById("name");
  const messageEl = document.getElementById("message");
  const bookedSection = document.getElementById("booked-section");
  const bookedList = document.getElementById("booked-list");

  const bookedSlots = new Set();

  function showMessage(text, isError) {
    messageEl.hidden = false;
    messageEl.textContent = text;
    messageEl.className = isError ? "message is-error" : "message is-success";
  }

  function disableSlotOption(slot) {
    for (const option of slotSelect.options) {
      if (option.value === slot) {
        option.disabled = true;
        break;
      }
    }
  }

  function appendBookingItem(name, slot) {
    const item = document.createElement("li");
    item.textContent = `${slot} — ${name}`;
    bookedList.appendChild(item);
    bookedSection.hidden = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = bookSlot(nameInput.value, slotSelect.value, bookedSlots);
    if (!result.ok) {
      showMessage(result.message, true);
      nameInput.setAttribute("aria-invalid", String(!nameInput.value.trim()));
      slotSelect.setAttribute(
        "aria-invalid",
        String(!VALID_SLOTS.has(slotSelect.value) || bookedSlots.has(slotSelect.value)),
      );
      return;
    }

    nameInput.removeAttribute("aria-invalid");
    slotSelect.removeAttribute("aria-invalid");
    disableSlotOption(result.slot);
    appendBookingItem(result.name, result.slot);
    showMessage(result.message, false);
    form.reset();
  });
}

if (typeof document !== "undefined") {
  initBookingApp();
}
