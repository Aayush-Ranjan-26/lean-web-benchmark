(function () {
  'use strict';

  var ALL_SLOTS = ['09:00', '11:00', '15:00'];
  var ALLOWED_SLOTS = new Set(ALL_SLOTS);
  var bookedSlots = new Map();

  var form = document.getElementById('booking-form');
  var slotSelect = document.getElementById('slot');
  var nameInput = document.getElementById('name');
  var statusBox = document.getElementById('status');
  var availabilityCount = document.getElementById('availability-count');
  var availabilityNote = document.getElementById('availability-note');
  var slotButtons = Array.prototype.slice.call(
    document.querySelectorAll('.slot-item[data-slot]')
  );

  function setStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = 'status status--' + type;
    statusBox.setAttribute('role', type === 'error' ? 'alert' : 'status');
    statusBox.hidden = false;
  }

  function syncSelectionHighlight() {
    var selectedSlot = slotSelect.value;
    slotButtons.forEach(function (btn) {
      var slot = btn.getAttribute('data-slot');
      var isSelected = slot === selectedSlot && !bookedSlots.has(slot);
      btn.classList.toggle('slot-item--selected', isSelected);
    });
  }

  function syncAvailability() {
    var options = Array.prototype.slice.call(slotSelect.options);
    options.forEach(function (option) {
      if (ALLOWED_SLOTS.has(option.value)) {
        option.disabled = bookedSlots.has(option.value);
      }
    });

    slotButtons.forEach(function (btn) {
      var slot = btn.getAttribute('data-slot');
      var meta = btn.querySelector('.slot-meta');
      if (bookedSlots.has(slot)) {
        btn.disabled = true;
        btn.classList.remove('slot-item--selected');
        btn.setAttribute('aria-label', 'Slot ' + slot + ' booked by ' + bookedSlots.get(slot));
        if (meta) {
          meta.textContent = 'Booked · ' + bookedSlots.get(slot);
        }
      } else {
        btn.disabled = false;
        btn.setAttribute('aria-label', 'Select slot ' + slot);
        if (meta) {
          meta.textContent = 'Available';
        }
      }
    });

    var remaining = ALL_SLOTS.length - bookedSlots.size;
    availabilityCount.textContent = remaining + ' available';
    availabilityCount.classList.toggle('count-badge--empty', remaining === 0);
    availabilityNote.textContent =
      remaining === 0
        ? 'All slots are booked for this session.'
        : 'Each slot can be booked once during the current session.';

    syncSelectionHighlight();
  }

  slotSelect.addEventListener('change', function () {
    slotSelect.removeAttribute('aria-invalid');
    syncSelectionHighlight();
  });

  nameInput.addEventListener('input', function () {
    nameInput.removeAttribute('aria-invalid');
  });

  slotButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var slot = btn.getAttribute('data-slot');
      if (!ALLOWED_SLOTS.has(slot) || bookedSlots.has(slot)) {
        return;
      }
      slotSelect.value = slot;
      slotSelect.removeAttribute('aria-invalid');
      syncSelectionHighlight();
      nameInput.focus();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var slot = slotSelect.value;
    var name = nameInput.value.trim();

    var isValidSlot = ALLOWED_SLOTS.has(slot) && !bookedSlots.has(slot);
    var isValidName = name.length > 0;

    if (!isValidSlot) {
      slotSelect.setAttribute('aria-invalid', 'true');
    } else {
      slotSelect.removeAttribute('aria-invalid');
    }

    if (!isValidName) {
      nameInput.setAttribute('aria-invalid', 'true');
    } else {
      nameInput.removeAttribute('aria-invalid');
    }

    if (!isValidSlot || !isValidName) {
      setStatus('Invalid', 'error');
      if (!isValidSlot) {
        slotSelect.focus();
      } else {
        nameInput.focus();
      }
      return;
    }

    bookedSlots.set(slot, name);
    slotSelect.value = '';
    nameInput.value = '';
    slotSelect.removeAttribute('aria-invalid');
    nameInput.removeAttribute('aria-invalid');

    syncAvailability();
    setStatus('Confirmed for ' + name + ' at ' + slot + '.', 'success');
  });

  syncAvailability();
})();
