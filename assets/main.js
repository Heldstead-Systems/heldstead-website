/* Heldstead Systems. Small, dependency-free script. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header shadow */
  var header = document.querySelector(".site-header");
  if (header) {
    var stick = function () { header.classList.toggle("is-stuck", window.scrollY > 8); };
    stick();
    window.addEventListener("scroll", stick, { passive: true });
  }

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  var mnav = document.getElementById("mnav");
  if (btn && mnav) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      mnav.hidden = open;
    });
    mnav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        btn.setAttribute("aria-expanded", "false");
        mnav.hidden = true;
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mnav.hidden) {
        btn.setAttribute("aria-expanded", "false");
        mnav.hidden = true;
        btn.focus();
      }
    });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* WhatsApp chat demo */
  var log = document.getElementById("chat-log");
  if (log) {
    var script = [
      { who: "in", text: "Hi, my geyser is leaking. Can you come out today?", wait: 1300 },
      { who: "out", text: "Yes. I can book Thursday between 10:00 and 12:00. Reply 1 to confirm.", wait: 1600, type: 1100 },
      { who: "in", text: "1", wait: 1000 },
      { who: "out", text: "Booked for Thursday, 10:00. I will send a reminder the day before.", wait: 1700, type: 1200 },
      { who: "in", text: "Perfect, thanks.", wait: 1100 },
      { who: "sys", text: "Job written to the customer sheet. Alert sent to your phone.", wait: 3200 }
    ];
    var typing = document.getElementById("chat-typing");
    var replay = document.getElementById("chat-replay");
    var timers = [];
    var clearAll = function () {
      timers.forEach(window.clearTimeout);
      timers = [];
      log.querySelectorAll(".bub").forEach(function (b) { b.remove(); });
      if (typing) typing.classList.remove("is-on");
    };
    var run = function () {
      clearAll();
      var t = 500;
      script.forEach(function (m) {
        var b = document.createElement("p");
        b.className = "bub" + (m.who === "sys" ? " sys" : m.who === "out" ? " out" : "");
        b.textContent = m.text;
        log.insertBefore(b, typing || null);
        if (m.type && typing) {
          timers.push(window.setTimeout(function () { typing.classList.add("is-on"); }, t));
          t += m.type;
          timers.push(window.setTimeout(function () {
            typing.classList.remove("is-on");
            b.classList.add("is-on");
          }, t));
        } else {
          timers.push(window.setTimeout(function () { b.classList.add("is-on"); }, t));
        }
        t += m.wait;
      });
      timers.push(window.setTimeout(function () {
        log.querySelectorAll(".bub").forEach(function (b) { b.classList.remove("is-on"); });
        timers.push(window.setTimeout(run, 400));
      }, t));
    };
    if (reduce) {
      script.forEach(function (m) {
        var b = document.createElement("p");
        b.className = "bub is-on" + (m.who === "sys" ? " sys" : m.who === "out" ? " out" : "");
        b.textContent = m.text;
        log.insertBefore(b, typing || null);
      });
    } else {
      run();
      if (replay) replay.addEventListener("click", run);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) clearAll();
        else run();
      });
    }
  }

  /* Quote estimator */
  var est = document.getElementById("est");
  if (est) {
    var boxes = est.querySelectorAll("input[data-price]");
    var outTotal = est.querySelector('[data-out="total"]');
    var outDep = est.querySelector('[data-out="deposit"]');
    var outMon = est.querySelector('[data-out="monthly"]');
    var outUsd = est.querySelector('[data-out="usd"]');
    var outSay = est.querySelector('[data-out="say"]');
    var outDepRow = est.querySelector('[data-row="deposit"]');
    var outMonRow = est.querySelector('[data-row="monthly"]');
    var outUsdRow = est.querySelector('[data-row="usd"]');
    var zar = function (n) { return "R" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
    var calc = function () {
      var once = 0, mon = 0, usd = 0, chosen = [];
      boxes.forEach(function (b) {
        if (!b.checked) return;
        var p = Number(b.getAttribute("data-price"));
        var kind = b.getAttribute("data-kind");
        chosen.push(b.getAttribute("data-name"));
        if (kind === "month") mon += p;
        else if (kind === "usd") usd += p;
        else once += p;
      });
      if (once > 0) outTotal.textContent = "From " + zar(once);
      else if (usd > 0) outTotal.textContent = "From $" + usd.toLocaleString("en-US");
      else if (mon > 0) outTotal.textContent = "Monthly plan";
      else outTotal.textContent = "Pick what you need";
      outDepRow.hidden = once <= 0;
      outMonRow.hidden = mon <= 0;
      outUsdRow.hidden = usd <= 0;
      if (once > 0) {
        outDep.textContent = zar(Math.round(once / 2)) + " to start, " + zar(once - Math.round(once / 2)) + " at launch";
      }
      if (mon > 0) outMon.textContent = zar(mon) + " a month";
      if (usd > 0) outUsd.textContent = "From $" + usd.toLocaleString("en-US") + " once off, plus a small per-booking fee";
      outSay.textContent = chosen.length
        ? "An estimate for: " + chosen.join(", ") + ". Your quote is confirmed in writing and valid for 14 days."
        : "Tick the pieces you need. This only adds up the starting prices shown on this page.";
    };
    boxes.forEach(function (b) { b.addEventListener("change", calc); });
    calc();
  }

  /* Contact form: opens WhatsApp or email with the message ready */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = document.getElementById("form-status");
    var body = function () {
      var name = form.elements.name.value.trim();
      var reach = form.elements.reach.value.trim();
      var need = form.elements.need.value.trim();
      if (!name || !reach || !need) {
        if (status) status.textContent = "Please fill in your name, contact detail and message first.";
        return null;
      }
      return {
        subject: "Website enquiry from " + name,
        text: "Hi Heldstead Systems, I'm " + name + ".\n\n" + need + "\n\nYou can reach me on: " + reach
      };
    };
    var send = function (channel, e) {
      if (e) e.preventDefault();
      var d = body();
      if (!d) return;
      var url;
      if (channel === "email") {
        url = "mailto:heldstead08@gmail.com?subject=" + encodeURIComponent(d.subject) + "&body=" + encodeURIComponent(d.text);
        if (status) status.textContent = "Opening your email app with the message ready to send.";
      } else {
        url = "https://wa.me/27624127688?text=" + encodeURIComponent(d.text);
        if (status) status.textContent = "Opening WhatsApp with your message ready to send.";
      }
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
    };
    form.addEventListener("submit", function (e) { send("whatsapp", e); });
    var mailBtn = document.getElementById("mail-btn");
    if (mailBtn) mailBtn.addEventListener("click", function (e) { send("email", e); });
  }
})();
