/* Small progressive enhancements. The site reads fine without this file. */
(function () {
  "use strict";

  /* Phone menu. */
  var header = document.querySelector(".site-header");
  var btn = document.querySelector(".menu-btn");
  if (header && btn) {
    btn.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", String(open));
    });
    header.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Home: type the greeting and the name, then bring the photo to the centre. */
  var hero = document.querySelector(".hero");
  var typeTargets = hero ? Array.prototype.slice.call(hero.querySelectorAll("[data-type]")) : [];
  if (hero && (reduce || !typeTargets.length)) {
    typeTargets.forEach(function (el) { el.classList.add("is-ready"); });
    hero.classList.add("is-typed");
  } else if (hero) {
    var parts = typeTargets.map(function (el) {
      var text = el.textContent;
      var typed = document.createElement("span");
      var rest = document.createElement("span");
      typed.className = "typed";
      rest.className = "untyped";
      typed.setAttribute("aria-hidden", "true");
      rest.setAttribute("aria-hidden", "true");
      rest.textContent = text;
      el.textContent = "";
      el.appendChild(typed);
      el.appendChild(rest);
      el.classList.add("is-ready");
      return { text: text, typed: typed, rest: rest, speed: el.closest("h1") ? 105 : 65 };
    });
    var greeting = hero.querySelector(".hero__hey[data-type]");
    if (greeting) greeting.setAttribute("aria-label", parts[0].text);

    var typePart = function (i) {
      if (i >= parts.length) {
        setTimeout(function () {
          parts[parts.length - 1].typed.classList.remove("is-active");
          hero.classList.add("is-typed");
        }, 450);
        return;
      }
      var part = parts[i];
      var n = 0;
      part.typed.classList.add("is-active");
      var tick = function () {
        n += 1;
        part.typed.textContent = part.text.slice(0, n);
        part.rest.textContent = part.text.slice(n);
        if (n < part.text.length) {
          setTimeout(tick, part.speed + Math.random() * 50);
        } else {
          setTimeout(function () {
            if (i < parts.length - 1) part.typed.classList.remove("is-active");
            typePart(i + 1);
          }, i === 0 ? 380 : 160);
        }
      };
      setTimeout(tick, part.speed);
    };
    setTimeout(function () { typePart(0); }, 450);
  }

  /* Hero: the key figures roll in one at a time, top to bottom, like a mechanical counter. */
  var statEls = Array.prototype.slice.call(document.querySelectorAll(".hero__stats .stat"));
  if (statEls.length > 1 && !reduce) {
    var figures = statEls.map(function (el) {
      return {
        value: el.querySelector("strong").textContent.trim(),
        label: el.querySelector("span").textContent.trim()
      };
    });
    var statsBox = statEls[0].parentNode;
    var counter = document.createElement("p");
    var reel = document.createElement("strong");
    var reelLabel = document.createElement("span");
    counter.className = "counter";
    counter.setAttribute("aria-hidden", "true");
    reel.className = "reel";
    reelLabel.className = "counter__label";
    counter.appendChild(reel);
    counter.appendChild(reelLabel);
    statsBox.appendChild(counter);
    statsBox.classList.add("is-live");

    var isDigit = function (c) { return c >= "0" && c <= "9"; };
    var roll = function (next, prev) {
      reel.textContent = "";
      var cols = [];
      for (var i = 0; i < next.value.length; i += 1) {
        var to = next.value.charAt(i);
        var from = prev ? prev.value.charAt(i) : "";
        var cells = [to];
        if (isDigit(to)) {
          /* a digit wheel spins past a few numbers before it lands */
          var spins = 7 + i * 3;
          for (var k = 1; k < spins; k += 1) cells.push(String((Number(to) + k) % 10));
        }
        cells.push(from || "\u00a0");
        var slot = document.createElement("span");
        var col = document.createElement("span");
        slot.className = isDigit(to) ? "reel__slot reel__slot--digit" : "reel__slot";
        col.className = "reel__col";
        cells.forEach(function (c) {
          var cell = document.createElement("span");
          cell.textContent = c;
          col.appendChild(cell);
        });
        col.style.transitionDuration = "0s";
        col.style.transform = "translateY(" + (-(cells.length - 1) / cells.length * 100) + "%)";
        col.dataset.delay = String(i * 110);
        slot.appendChild(col);
        reel.appendChild(slot);
        cols.push(col);
      }
      void reel.offsetHeight;
      cols.forEach(function (col) {
        col.style.transitionDuration = "";
        col.style.transitionDelay = col.dataset.delay + "ms";
        col.style.transform = "translateY(0)";
      });
      reelLabel.classList.add("is-out");
      setTimeout(function () {
        reelLabel.textContent = next.label;
        reelLabel.classList.remove("is-out");
      }, 320);
    };

    var figure = 0;
    roll(figures[0], null);
    setInterval(function () {
      var prev = figures[figure];
      figure = (figure + 1) % figures.length;
      roll(figures[figure], prev);
    }, 4600);
  }

  /* Demo clips: play on hover on the work cards, and when in view elsewhere. */
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var play = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  var inView = [];
  document.querySelectorAll("video[data-hover]").forEach(function (v) {
    var host = v.closest("a") || v;
    if (canHover && !reduce) {
      host.addEventListener("pointerenter", function () { play(v); });
      host.addEventListener("pointerleave", function () { v.pause(); });
      host.addEventListener("focus", function () { play(v); });
      host.addEventListener("blur", function () { v.pause(); });
    } else {
      inView.push(v);
    }
  });
  document.querySelectorAll("video[data-autoplay]").forEach(function (v) { inView.push(v); });
  /* A card with more than one clip plays them one after another. */
  document.querySelectorAll("video[data-playlist]").forEach(function (v) {
    var list = v.getAttribute("data-playlist").split(",");
    var i = 0;
    v.addEventListener("ended", function () {
      i = (i + 1) % list.length;
      v.removeAttribute("poster");
      v.src = list[i];
      play(v);
    });
  });
  if (inView.length && !reduce && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) play(entry.target); else entry.target.pause();
      });
    }, { threshold: 0.5 });
    inView.forEach(function (v) { vio.observe(v); });
  }

  /* Gentle scroll reveals, staggered within each group. */
  var groups = [
    ".section__head",
    ".cards > li",
    ".work > li",
    ".circuit",
    ".banner",
    ".prose > *",
    ".case-aside",
    ".pager > a"
  ];
  var targets = [];
  groups.forEach(function (sel) {
    var byParent = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      var n = byParent.get(el.parentNode) || 0;
      byParent.set(el.parentNode, n + 1);
      el.classList.add("reveal");
      el.style.setProperty("--d", Math.min(n, 7) * 60 + "ms");
      targets.push(el);
    });
  });

  function show(el) { el.classList.add("in"); }

  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(show);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        show(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
  targets.forEach(function (el) { io.observe(el); });
})();
