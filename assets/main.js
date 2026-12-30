/* Heldstead Systems. Small, dependency-free script. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header shadow on scroll */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu */
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        menuBtn.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      }
    });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) {
        el.classList.add("is-in");
      });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      reveals.forEach(function (el) {
        io.observe(el);
      });
    }
  }

  /* Hero flow demo: steps through the enquiry flow */
  var flow = document.querySelector(".flow");
  if (flow) {
    var items = Array.prototype.slice.call(flow.querySelectorAll("li"));
    var setStep = function (active) {
      items.forEach(function (li, i) {
        li.classList.toggle("is-active", i === active);
        li.classList.toggle("is-done", i < active);
      });
    };
    var mark = document.querySelector("[data-flow-count]");
    setStep(0);
    if (!reduceMotion && items.length) {
      var current = 0;
      var timer = window.setInterval(function () {
        current = (current + 1) % items.length;
        setStep(current);
        if (mark) mark.textContent = String(current + 1);
      }, 1700);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          window.clearInterval(timer);
        }
      });
    } else {
      items.forEach(function (li) {
        li.classList.add("is-active");
      });
    }
  }

  /* Contact form: builds a WhatsApp message, no server involved */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = document.getElementById("form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var reach = form.elements.reach.value.trim();
      var need = form.elements.need.value.trim();
      if (!name || !reach || !need) {
        if (status) status.textContent = "Please fill in all three fields first.";
        return;
      }
      var text =
        "Hi Heldstead Systems, I'm " +
        name +
        ".\n\n" +
        need +
        "\n\nYou can reach me on: " +
        reach;
      var url = "https://wa.me/27624127688?text=" + encodeURIComponent(text);
      if (status) status.textContent = "Opening WhatsApp with your message ready to send.";
      var win = window.open(url, "_blank", "noopener");
      if (!win) {
        window.location.href = url;
      }
    });
  }
})();
