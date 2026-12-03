/* Proposal Kit — tiny, dependency-free interactions.
 * Confetti, the celebration overlay, photo lightbox, scroll reveals,
 * and a playful "No" button. Works offline and straight from file://.
 */
(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Preview override: add ?motion=1 to force confetti even if the OS asks
  // for reduced motion (handy for testing, harmless otherwise).
  if (/[?&]motion=1\b/.test(window.location.search)) reduceMotion = false;

  /* ------------------------------------------------------------------ */
  /* Toast                                                               */
  /* ------------------------------------------------------------------ */
  var toastEl = null;
  var toastTimer = null;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "pk-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2600);
  }

  /* ------------------------------------------------------------------ */
  /* Confetti                                                            */
  /* ------------------------------------------------------------------ */
  var canvas = null;
  var ctx = null;
  var parts = [];
  var rafId = null;
  var lastT = 0;
  var PALETTE = ["#b4553f", "#e9a48f", "#b08d57", "#f3d9c9", "#c8452c", "#ffcf5c"];

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
  }

  function resizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.32);
    c.bezierCurveTo(0, s * 0.04, -s * 0.55, -s * 0.12, -s * 0.55, s * 0.2);
    c.bezierCurveTo(-s * 0.55, s * 0.52, 0, s * 0.74, 0, s * 0.95);
    c.bezierCurveTo(0, s * 0.74, s * 0.55, s * 0.52, s * 0.55, s * 0.2);
    c.bezierCurveTo(s * 0.55, -s * 0.12, 0, s * 0.04, 0, s * 0.32);
    c.closePath();
  }

  function burst(opts) {
    opts = opts || {};
    if (reduceMotion) return;
    ensureCanvas();

    var colors = (opts.colors && opts.colors.length ? opts.colors : PALETTE).filter(Boolean);
    if (!colors.length) colors = PALETTE.slice();
    var count = opts.count || 150;
    var originX = opts.x != null ? opts.x : window.innerWidth / 2;
    var originY = opts.y != null ? opts.y : window.innerHeight * 0.42;
    var spread = opts.spread != null ? opts.spread : 1;

    for (var i = 0; i < count; i++) {
      var angle = rand(-Math.PI, 0) + rand(-0.3, 0.3);
      var speed = rand(4, 14);
      parts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed * rand(0.5, 1.25) * spread,
        vy: Math.sin(angle) * speed - rand(1, 5),
        g: rand(0.08, 0.17),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.16, 0.16),
        size: rand(5, 12),
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() < 0.26 ? "heart" : Math.random() < 0.5 ? "rect" : "circle",
        life: 1,
        decay: rand(0.0035, 0.008),
        flip: rand(0.85, 1.15)
      });
    }

    if (!rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    var dt = Math.min((now - lastT) / 16.67, 2.5);
    lastT = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += p.g * dt;
      p.vx *= 0.995;
      p.vy *= 0.995;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= p.decay * dt;

      if (p.life <= 0 || p.y > window.innerHeight + 60) {
        parts.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.7));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === "rect") {
        ctx.scale(1, Math.abs(Math.cos(p.rot)) * p.flip + 0.25);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      } else if (p.shape === "heart") {
        heartPath(ctx, p.size * 0.95);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (parts.length) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ------------------------------------------------------------------ */
  /* A little chime (best-effort; browsers may block it)                 */
  /* ------------------------------------------------------------------ */
  var audioCtx = null;

  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        var t0 = now + i * 0.09;
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.05, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 1.2);
      });
    } catch (err) {
      /* silence is golden */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Celebration                                                        */
  /* ------------------------------------------------------------------ */
  var lastFocused = null;

  function colorsFor(el) {
    var raw = (el && el.getAttribute("data-confetti")) || "";
    return raw
      .split(",")
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
  }

  function openCelebration(el) {
    el = el || document.querySelector(".celebration");
    if (!el) return;
    lastFocused = document.activeElement;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-celebrating");

    var closeBtn = el.querySelector("[data-close-celebration]");
    if (closeBtn) {
      setTimeout(function () {
        closeBtn.focus();
      }, 80);
    }

    chime();
    var colors = colorsFor(el);
    burst({ colors: colors, count: 170 });
    setTimeout(function () {
      burst({ colors: colors, count: 90, y: window.innerHeight * 0.24 });
    }, 380);
    setTimeout(function () {
      burst({ colors: colors, count: 70, y: window.innerHeight * 0.6, x: window.innerWidth * 0.2 });
    }, 700);
  }

  function closeCelebration(el) {
    el = el || document.querySelector(".celebration.is-open");
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-celebrating");
    if (lastFocused && lastFocused.focus) {
      try {
        lastFocused.focus();
      } catch (err) {
        /* noop */
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* The playful No button                                              */
  /* ------------------------------------------------------------------ */
  function initNo(btn) {
    var mode = btn.getAttribute("data-no-mode") || "shrink";
    var lines = (
      btn.getAttribute("data-no-lines") ||
      "Are you sure?|Really?|Hmm…|Last chance!|That button is broken 😌"
    ).split("|");
    var index = 0;
    var scope = btn.closest(".ask, .question, .ask-card, section") || document;
    var note = scope.querySelector("[data-no-note]");
    var yes = document.querySelector("[data-celebrate]");

    function say() {
      var message = lines[Math.min(index, lines.length - 1)];
      if (note) note.textContent = message;
      else toast(message);
      index++;
    }

    if (mode === "dodge") {
      function dodge() {
        var rect = btn.getBoundingClientRect();
        var maxX = Math.min(170, window.innerWidth * 0.16);
        var maxY = 80;
        var dx = rand(-maxX, maxX);
        var dy = rand(-maxY, maxY);
        if (rect.left + dx < 8) dx = Math.abs(dx);
        if (rect.right + dx > window.innerWidth - 8) dx = -Math.abs(dx);
        if (rect.top + dy < 8) dy = Math.abs(dy);
        if (rect.bottom + dy > window.innerHeight - 8) dy = -Math.abs(dy);
        var scale = Math.max(0.62, 1 - index * 0.06);
        btn.style.transform =
          "translate(" + dx + "px, " + dy + "px) rotate(" + rand(-9, 9) + "deg) scale(" + scale + ")";
      }

      btn.addEventListener("pointerenter", function () {
        if (index < 9) {
          dodge();
          say();
        }
      });
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        if (index < 9) {
          dodge();
          say();
        }
        if (index > 7) btn.style.opacity = "0.55";
      });
      return;
    }

    btn.addEventListener("click", function () {
      say();
      btn.style.transform = "scale(" + Math.max(0.55, 1 - index * 0.11) + ")";
      if (yes) yes.style.transform = "scale(" + Math.min(1.1, 1 + index * 0.025) + ")";
      if (index >= 5) {
        btn.style.opacity = "0";
        btn.style.pointerEvents = "none";
        btn.setAttribute("aria-hidden", "true");
        btn.tabIndex = -1;
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Lightbox                                                           */
  /* ------------------------------------------------------------------ */
  function initLightbox() {
    var images = document.querySelectorAll("[data-lightbox]");
    if (!images.length) return;

    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="Close image">&times;</button><img alt="">';
    document.body.appendChild(dialog);

    var imgEl = dialog.querySelector("img");

    dialog.querySelector(".lightbox__close").addEventListener("click", function () {
      if (dialog.open) dialog.close();
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      imgEl.removeAttribute("src");
    });

    Array.prototype.forEach.call(images, function (im) {
      im.style.cursor = "zoom-in";
      im.addEventListener("click", function () {
        imgEl.src = im.currentSrc || im.src;
        imgEl.alt = im.alt || "";
        if (typeof dialog.showModal === "function") dialog.showModal();
        else toast("Image preview isn't supported in this browser.");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveal                                                      */
  /* ------------------------------------------------------------------ */
  function initReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(els, function (el) {
        el.classList.add("in");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    Array.prototype.forEach.call(els, function (el) {
      io.observe(el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Wire everything up                                                 */
  /* ------------------------------------------------------------------ */
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-celebrate]"), function (btn) {
      btn.addEventListener("click", function () {
        openCelebration(btn.closest("section") ? document.querySelector(".celebration") : null);
        Array.prototype.forEach.call(document.querySelectorAll("[data-check]"), function (c) {
          c.classList.add("is-checked");
          c.setAttribute("aria-pressed", "true");
        });
      });
    });

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-close-celebration]"),
      function (btn) {
        btn.addEventListener("click", function () {
          closeCelebration(btn.closest(".celebration"));
        });
      }
    );

    Array.prototype.forEach.call(document.querySelectorAll("[data-replay]"), function (btn) {
      btn.addEventListener("click", function () {
        var el = btn.closest(".celebration");
        burst({ colors: colorsFor(el), count: 150 });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-no-mode]"), initNo);

    Array.prototype.forEach.call(document.querySelectorAll("[data-check]"), function (check) {
      check.addEventListener("click", function () {
        var on = check.getAttribute("aria-pressed") === "true";
        check.setAttribute("aria-pressed", String(!on));
        check.classList.toggle("is-checked", !on);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeCelebration();
    });

    Array.prototype.forEach.call(document.querySelectorAll(".celebration"), function (el) {
      el.addEventListener("click", function (e) {
        if (e.target === el) closeCelebration(el);
      });
    });

    initLightbox();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.ProposalKit = {
    confetti: burst,
    toast: toast,
    celebrate: function () {
      openCelebration(document.querySelector(".celebration"));
    }
  };
})();
