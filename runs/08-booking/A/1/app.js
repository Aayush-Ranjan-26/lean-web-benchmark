(function (root) {
  "use strict";

  var VALID_SLOTS = ["09:00", "11:00", "15:00"];

  function createBookingState(validSlots) {
    var allowed = new Set(validSlots || VALID_SLOTS);
    var bookings = new Map();

    function book(rawName, rawSlot) {
      var name = typeof rawName === "string" ? rawName.trim() : "";
      var slot = typeof rawSlot === "string" ? rawSlot.trim() : "";
      var slotInvalid = !allowed.has(slot) || bookings.has(slot);
      var nameInvalid = name.length === 0;

      if (nameInvalid || slotInvalid) {
        return {
          ok: false,
          message: "Invalid",
          nameInvalid: nameInvalid,
          slotInvalid: slotInvalid
        };
      }

      bookings.set(slot, name);
      return {
        ok: true,
        name: name,
        slot: slot,
        message: "Confirmed: " + name + " booked for " + slot + "."
      };
    }

    function list() {
      return Array.from(bookings.entries()).map(function (entry) {
        return { slot: entry[0], name: entry[1] };
      });
    }

    return { book: book, list: list };
  }

  var form = document.getElementById("booking-form");
  var slotSelect = document.getElementById("slot");
  var nameInput = document.getElementById("name");
  var statusEl = document.getElementById("status");
  var bookedSection = document.getElementById("booked-section");
  var bookedList = document.getElementById("booked-list");

  if (!form || !slotSelect || !nameInput || !statusEl || !bookedSection || !bookedList) {
    return;
  }

  var state = createBookingState(VALID_SLOTS);

  function setStatus(message, isError) {
    statusEl.textContent = message;
    statusEl.className = "status " + (isError ? "is-error" : "is-success");
    statusEl.hidden = false;
  }

  function disableBookedOption(slot) {
    for (var i = 0; i < slotSelect.options.length; i += 1) {
      if (slotSelect.options[i].value === slot) {
        slotSelect.options[i].disabled = true;
        break;
      }
    }
  }

  function renderBookedList() {
    var items = state.list();
    bookedList.textContent = "";
    items.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item.slot + " — " + item.name;
      bookedList.appendChild(li);
    });
    bookedSection.hidden = items.length === 0;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var result = state.book(nameInput.value, slotSelect.value);
    slotSelect.setAttribute("aria-invalid", result.slotInvalid ? "true" : "false");
    nameInput.setAttribute("aria-invalid", result.nameInvalid ? "true" : "false");

    if (!result.ok) {
      setStatus(result.message, true);
      if (result.slotInvalid) {
        slotSelect.focus();
      } else {
        nameInput.focus();
      }
      return;
    }

    disableBookedOption(result.slot);
    renderBookedList();
    setStatus(result.message, false);
    form.reset();
  });
})(typeof window !== "undefined" ? window : globalThis);
