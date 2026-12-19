const VALID_SLOTS = new Set(["09:00", "11:00", "15:00"]);
const bookedSlots = new Set();

function bookAppointment(nameInput, slotInput, booked = bookedSlots) {
  const name = typeof nameInput === "string" ? nameInput.trim() : "";
  const slot = typeof slotInput === "string" ? slotInput.trim() : "";

  if (!name || !VALID_SLOTS.has(slot)) {
    return { ok: false, message: "Invalid" };
  }
  if (booked.has(slot)) {
    return { ok: false, message: `Invalid: ${slot} is already booked.` };
  }

  booked.add(slot);
  return { ok: true, name, slot, message: `Confirmed: ${name} for ${slot}.` };
}

function initBookingForm() {
  const form = document.getElementById("booking-form");
  const slotSelect = document.getElementById("slot");
  const nameInput = document.getElementById("name");
  const messageEl = document.getElementById("message");

  function showMessage(text, state) {
    messageEl.textContent = text;
    messageEl.dataset.state = state;
    messageEl.setAttribute("role", state === "error" ? "alert" : "status");
    messageEl.hidden = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = bookAppointment(nameInput.value, slotSelect.value);

    if (!result.ok) {
      showMessage(result.message, "error");
      return;
    }

    const option = slotSelect.querySelector(`option[value="${result.slot}"]`);
    if (option) {
      option.disabled = true;
      option.textContent = `${result.slot} (booked)`;
    }

    showMessage(result.message, "success");
    form.reset();
  });
}

if (typeof document !== "undefined") {
  initBookingForm();
}
