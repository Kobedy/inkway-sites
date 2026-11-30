/* Beauty Touch Paris — interactions propres à la maquette 1 */
(function () {
  "use strict";
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Barre de progression de lecture */
  var bar = document.querySelector(".progress");
  var heroImg = document.querySelector(".hero-bg");
  var tick = false;
  var onScroll = function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
      if (heroImg && !reduce && innerWidth > 900 && scrollY < innerHeight) heroImg.style.transform = "translateY(" + (scrollY * 0.18).toFixed(1) + "px)";
      tick = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Hero : diaporama aléatoire en fondu enchaîné */
  $$("[data-hero-slides]").forEach(function (box) {
    var slides = $$(".hs-i", box);
    if (reduce || slides.length < 2) return;
    var cur = 0, seen = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(box);
    var next = function () {
      if (!seen || document.hidden) return;
      var n; do { n = Math.floor(Math.random() * slides.length); } while (n === cur);
      var old = slides[cur];
      old.classList.add("out"); old.classList.toggle("on", false);
      setTimeout(function () { old.classList.toggle("out", false); }, 2500);
      slides[n].classList.add("on");
      cur = n;
    };
    setInterval(next, 6000);
  });

  /* Bandeau défilant : défilement continu en boucle, pause au survol ou au toucher, flèches */
  $$("[data-strip]").forEach(function (box) {
    var strip = box.querySelector(".strip");
    var items = Array.prototype.slice.call(strip.children);
    var step = function () { var it = strip.firstElementChild; return it ? it.getBoundingClientRect().width + 20 : 400; };
    if (reduce || items.length < 2) {
      $$("[data-dir]", box).forEach(function (b) {
        b.addEventListener("click", function () { strip.scrollBy({ left: (+b.dataset.dir) * step(), behavior: "auto" }); });
      });
      return;
    }
    /* Copie des images pour une boucle sans couture (copies masquées aux lecteurs d’écran) */
    items.forEach(function (it) {
      var c = it.cloneNode(true);
      c.setAttribute("aria-hidden", "true"); c.setAttribute("tabindex", "-1");
      strip.appendChild(c);
    });
    strip.classList.add("auto");
    var speed = 0.045;            /* pixels par milliseconde (~45 px/s) */
    var pos = strip.scrollLeft, last = 0, hold = 0, hover = false, visible = true;
    /* largeur exacte d’une série : écart entre la 1re image et sa copie */
    var half = function () { return strip.children[items.length].offsetLeft - items[0].offsetLeft; };
    var loop = function (t) {
      var dt = last ? Math.min(t - last, 60) : 0; last = t;
      if (visible && !hover && t > hold) {
        pos += speed * dt;
        if (pos >= half()) pos -= half();
        strip.scrollLeft = pos;
      } else pos = strip.scrollLeft;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    var pause = function (ms) { hold = performance.now() + ms; };
    strip.addEventListener("mouseenter", function () { hover = true; });
    strip.addEventListener("mouseleave", function () { hover = false; pos = strip.scrollLeft; });
    strip.addEventListener("focusin", function () { hover = true; });
    strip.addEventListener("focusout", function () { hover = false; });
    ["pointerdown", "wheel", "touchstart"].forEach(function (ev) { strip.addEventListener(ev, function () { pause(3500); }, { passive: true }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(strip);
    $$("[data-dir]", box).forEach(function (b) {
      b.addEventListener("click", function () {
        pause(2500);
        var target = strip.scrollLeft + (+b.dataset.dir) * step();
        if (target < 0) { strip.scrollLeft += half(); target += half(); }
        strip.scrollTo({ left: target, behavior: "smooth" });
      });
    });
  });

  /* Carte des soins : catégorie active */
  var chips = $$(".chips a");
  if (chips.length && "IntersectionObserver" in window) {
    var map = {};
    chips.forEach(function (c) { map[c.getAttribute("href").slice(1)] = c; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        chips.forEach(function (c) { c.classList.remove("on"); });
        var c = map[e.target.id];
        if (c) { c.classList.add("on"); c.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" }); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$(".cat[id]").forEach(function (s) { io.observe(s); });
  }

  /* Ancre à l’arrivée : recaler une fois la page chargée */
  if (location.hash.length > 1) {
    addEventListener("load", function () {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(function () { t.scrollIntoView({ behavior: "auto", block: "start" }); }, 80);
    });
  }

  /* Menu mobile : fermer en suivant un lien */
  $$(".nav a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
      document.body.classList.remove("nav-open");
      var t = document.querySelector("[data-nav-toggle]"); if (t) { t.setAttribute("aria-expanded", "false"); t.focus(); }
    }
  });
})();
