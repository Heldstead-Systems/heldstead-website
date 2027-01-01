/* Heldstead Systems. Lead Popup System demo. Sends and saves nothing. */
(function () {
  "use strict";
  var popup = document.getElementById("lead-popup");
  if (!popup) return;
  var card = popup.querySelector(".popup-card");
  var steps = popup.querySelectorAll("[data-step]");
  var lastFocus = null;
  var status = document.getElementById("popup-status");

  var showStep = function (n) {
    steps.forEach(function (s) {
      s.hidden = s.getAttribute("data-step") !== String(n);
    });
    var first = popup.querySelector('[data-step="' + n + '"] .popup-opt, [data-step="' + n + '"] .btn');
    if (first) first.focus();
  };

  var focusables = function () {
    return Array.prototype.filter.call(
      card.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.hidden && el.offsetParent !== null; }
    );
  };

  var open = function () {
    lastFocus = document.activeElement;
    popup.hidden = false;
    document.body.classList.add("popup-open");
    showStep(1);
  };

  var close = function (say) {
    if (popup.hidden) return;
    popup.hidden = true;
    document.body.classList.remove("popup-open");
    if (status && say) status.textContent = say;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  popup.querySelectorAll("[data-who]").forEach(function (b) {
    b.addEventListener("click", function () { showStep(2); });
  });
  popup.querySelectorAll("[data-how]").forEach(function (b) {
    b.addEventListener("click", function () { showStep(3); });
  });
  popup.querySelectorAll("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () {
      close("Demo closed. Nothing was sent and nothing was saved.");
    });
  });
  popup.addEventListener("click", function (e) {
    if (e.target === popup) close("Demo closed. Nothing was sent and nothing was saved.");
  });
  document.addEventListener("keydown", function (e) {
    if (popup.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close("Demo closed. Nothing was sent and nothing was saved.");
      return;
    }
    if (e.key === "Tab") {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var opener = document.getElementById("popup-open");
  if (opener) opener.addEventListener("click", function () { open(); });

  window.setTimeout(function () { open(); }, 350);
})();
