(function () {
  "use strict";

  var MIN_QUANTITY = 1;
  var MAX_QUANTITY = 5;

  var quantityEl = document.getElementById("quantity");
  var decreaseBtn = document.getElementById("decrease-btn");
  var increaseBtn = document.getElementById("increase-btn");
  var boundaryNoteEl = document.getElementById("boundary-note");
  var stepEls = document.querySelectorAll(".step-track .step");

  var quantity = MIN_QUANTITY;

  function clamp(value) {
    return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, value));
  }

  function render() {
    quantityEl.textContent = String(quantity);

    var atMin = quantity <= MIN_QUANTITY;
    var atMax = quantity >= MAX_QUANTITY;

    decreaseBtn.disabled = atMin;
    increaseBtn.disabled = atMax;

    for (var i = 0; i < stepEls.length; i += 1) {
      stepEls[i].classList.toggle("is-active", i < quantity);
    }

    if (atMin) {
      boundaryNoteEl.textContent = "Minimum quantity reached (" + MIN_QUANTITY + ").";
    } else if (atMax) {
      boundaryNoteEl.textContent = "Maximum quantity reached (" + MAX_QUANTITY + ").";
    } else {
      boundaryNoteEl.textContent = "";
    }
  }

  function setQuantity(nextValue) {
    quantity = clamp(nextValue);
    render();
  }

  decreaseBtn.addEventListener("click", function () {
    setQuantity(quantity - 1);
  });

  increaseBtn.addEventListener("click", function () {
    setQuantity(quantity + 1);
  });

  render();
})();
