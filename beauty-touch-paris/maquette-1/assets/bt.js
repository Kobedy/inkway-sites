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

  /* Popup fêtes d’hiver : saisonnière, une fois par visite, refermée = 3 jours de calme */
  (function () {
    var box = document.querySelector("[data-xmas]");
    if (!box) return;
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    var inSeason = (m === 10 && d >= 20) || m === 11 || (m === 0 && d <= 6);
    var force = /[?&]noel\b/.test(location.search);
    if (!force && !inSeason) return;

    /* Textes selon la période : avant Noël, puis fêtes du Nouvel An */
    var xmas = new Date(m === 0 ? y - 1 : y, 11, 25);
    var days = Math.ceil((xmas - new Date(y, m, d)) / 864e5);
    var count = box.querySelector("[data-xm-count]");
    if (days > 0 && m !== 0) {
      count.innerHTML = "J-<b>" + days + "</b>avant Noël";
    } else {
      box.querySelector("[data-xm-kick]").textContent = "Nouvel An";
      box.querySelector("[data-xm-title]").innerHTML = "Commencez l’année <em>en beauté</em>";
      box.querySelector("[data-xm-text]").textContent = "Un massage pour récupérer des fêtes, un soin du visage Jadéa pour l’éclat, un rehaussement de cils ou une manucure : offrez-vous un moment rien que pour vous.";
    }

    var card = box.querySelector(".xm-card"), lastFocus, shown = false, raf;
    var canvas = box.querySelector(".xm-snow"), ctx = canvas.getContext && canvas.getContext("2d"), flakes = [];
    var snow = function () {
      if (!ctx || reduce) return;
      var w = canvas.width = card.clientWidth, h = canvas.height = card.scrollHeight;
      if (!flakes.length) for (var i = 0; i < 70; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + .6, s: Math.random() * .6 + .25, o: Math.random() * Math.PI * 2 });
      var tick = function () {
        ctx.clearRect(0, 0, w, h);
        flakes.forEach(function (f) {
          f.y += f.s; f.o += .015; f.x += Math.sin(f.o) * .35;
          if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
          ctx.fillStyle = "rgba(255,255,255," + (.35 + f.r / 5) + ")"; ctx.fill();
        });
        raf = requestAnimationFrame(tick);
      };
      tick();
    };
    var closedAt = 0;
    var open = function () {
      if (shown || document.body.classList.contains("nav-open") || Date.now() - closedAt < 8000) return;
      shown = true;
      lastFocus = document.activeElement;
      box.hidden = false;
      document.documentElement.classList.add("xm-open");
      requestAnimationFrame(function () { box.classList.add("open"); card.focus({ preventScroll: true }); snow(); });
    };
    var close = function () {
      shown = false; closedAt = Date.now();
      box.classList.remove("open");
      document.documentElement.classList.remove("xm-open");
      setTimeout(function () { box.hidden = true; cancelAnimationFrame(raf); }, 500);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    Array.prototype.slice.call(box.querySelectorAll("[data-xm-close]")).forEach(function (el) {
      el.addEventListener("click", close);
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = box.querySelectorAll("a[href],button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    /* 1. À l’arrivée sur le site par l’accueil (visiteur venant d’un autre site, d’un lien ou d’une saisie directe) */
    var isHome = !!document.querySelector(".hero");
    var fromOutside = true;
    try { fromOutside = !document.referrer || new URL(document.referrer).host !== location.host; } catch (e) {}
    if (force) setTimeout(open, 600);
    else if (isHome && fromOutside) setTimeout(open, 2500);

    /* 2. Au moment de quitter le site, une fois par page vue */
    var exitDone = false;
    var exitIntent = function () {
      if (exitDone || force) return;
      exitDone = true; open();
    };
    /* Ordinateur : la souris sort par le haut de la fenêtre (onglets, barre d’adresse, fermeture) */
    document.documentElement.addEventListener("mouseleave", function (e) { if (e.clientY <= 0) exitIntent(); });
    /* Mobile : remontée rapide vers la barre d’adresse après avoir parcouru la page */
    var lastY = scrollY, lastT = Date.now(), maxY = 0;
    addEventListener("scroll", function () {
      var y = scrollY, t = Date.now();
      maxY = Math.max(maxY, y);
      if (innerWidth <= 900 && maxY > innerHeight && lastY - y > 140 && t - lastT < 260 && y < maxY * 0.6) exitIntent();
      if (t - lastT > 120) { lastY = y; lastT = t; }
    }, { passive: true });
  })();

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
  /* Horaires et fermetures tenus à jour depuis le back office du salon.
     Sans réponse (hors ligne, service arrêté), la page garde les horaires écrits dans le HTML. */
  (function () {
    var ADRESSE = "https://gybalwtfboktpqcuvnxr.supabase.co/functions/v1/infos-salon";
    if (!window.fetch || !window.Intl) return;
    var NOMS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    var ORDRE = [1, 2, 3, 4, 5, 6, 0];
    var DELAI_BANDEAU = 21;
    var heure = function (h) { var p = h.split(":"); return +p[0] + " h" + (p[1] === "00" ? "" : " " + p[1]); };
    var plage = function (j) { return j ? heure(j.ouverture) + " – " + heure(j.fermeture) : "Fermé"; };
    var deA = function (j) { return "de " + heure(j.ouverture) + " à " + heure(j.fermeture); };
    var minutes = function (h) { var p = h.split(":"); return +p[0] * 60 + +p[1]; };
    var midi = function (jour) { return new Date(jour + "T12:00:00Z"); };
    var plus = function (jour, n) { var d = midi(jour); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    var enLettres = function (jour, options) { options.timeZone = "UTC"; return midi(jour).toLocaleDateString("fr-FR", options).replace(/(^|\s)1 /, "$11er "); };
    /* Jour et heure à Paris, où que soit le visiteur */
    var aParis = function () {
      var p = {};
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return { jour: p.year + "-" + p.month + "-" + p.day, min: +p.hour * 60 + +p.minute };
    };
    /* « lundi au vendredi » si les jours se suivent avec les mêmes horaires */
    var groupes = function (semaine) {
      var g = [];
      ORDRE.forEach(function (j) {
        var h = semaine[j], d = g[g.length - 1];
        if (d && plage(d.h) === plage(h)) d.fin = j; else g.push({ debut: j, fin: j, h: h });
      });
      return g;
    };

    var appliquer = function (infos) {
      var semaine = infos.horaires, speciaux = infos.horairesExceptionnels || {}, fermes = infos.fermetures || [];
      if (!semaine || !ORDRE.some(function (j) { return semaine[j]; })) return;
      var t = aParis();
      var duJour = function (jour) {
        if (fermes.indexOf(jour) >= 0) return null;
        return speciaux[jour] || semaine[midi(jour).getUTCDay()];
      };
      var g = groupes(semaine), ouverts = g.filter(function (x) { return x.h; });
      var court = g.length === 1 ? "Tous les jours · " + plage(g[0].h)
        : ouverts.map(function (x) {
          var a = NOMS[x.debut].slice(0, 3) + ".", b = NOMS[x.fin].slice(0, 3) + ".";
          return (x.debut === x.fin ? a : a + "–" + b) + " " + plage(x.h);
        }).join(" · ");
      var phrase = g.length === 1 ? "tous les jours " + deA(g[0].h)
        : ouverts.map(function (x) {
          return (x.debut === x.fin ? "le " + NOMS[x.debut] : "du " + NOMS[x.debut] + " au " + NOMS[x.fin]) + " " + deA(x.h);
        }).join(", ");

      $$("[data-day]").forEach(function (el) {
        el.lastElementChild.textContent = plage(semaine[+el.dataset.day]);
        el.classList.toggle("today", +el.dataset.day === midi(t.jour).getUTCDay());
      });
      $$("footer li").forEach(function (li) {
        if (!li.children.length && /^Tous les jours · /.test(li.textContent)) li.textContent = court;
      });
      var corriger = function (texte) {
        texte = texte.replace("tous les jours, du lundi au dimanche, de 10 h à 19 h", phrase).replace("tous les jours de 10 h à 19 h", phrase);
        return ORDRE.every(function (j) { return semaine[j]; }) ? texte : texte.replace(" Femmes et hommes, 7 j/7.", " Femmes et hommes.");
      };
      $$("p").forEach(function (p) { if (!p.children.length) p.textContent = corriger(p.textContent); });
      $$('meta[name="description"], meta[property="og:description"]').forEach(function (m) { m.content = corriger(m.content); });

      /* Ouvert / fermé en ce moment */
      var auj = duJour(t.jour), etat;
      if (auj && t.min >= minutes(auj.ouverture) && t.min < minutes(auj.fermeture)) etat = '<i class="dot on"></i>Ouvert maintenant · jusqu’à ' + heure(auj.fermeture);
      else {
        var n = auj && t.min < minutes(auj.ouverture) ? 0 : 1;
        while (n < 120 && !duJour(plus(t.jour, n))) n++;
        var prochain = plus(t.jour, n), h = duJour(prochain);
        etat = '<i class="dot"></i>Fermé' + (h ? " · ouvre " + (n === 0 ? "aujourd’hui" : n === 1 ? "demain" : n < 7 ? NOMS[midi(prochain).getUTCDay()] : "le " + enLettres(prochain, { day: "numeric", month: "long" })) + " à " + heure(h.ouverture) : "");
      }
      $$("[data-open-status]").forEach(function (el) { el.innerHTML = etat; });

      /* Bandeau : fermetures et horaires particuliers des trois prochaines semaines */
      var fin = plus(t.jour, DELAI_BANDEAU), annonces = [], suites = [];
      fermes.forEach(function (j) {
        if (j < t.jour) return;
        var s = suites[suites.length - 1];
        if (s && plus(s.au, 1) === j) s.au = j; else suites.push({ du: j, au: j });
      });
      suites.forEach(function (s) {
        if (s.du > fin) return;
        var memeMois = s.du.slice(0, 7) === s.au.slice(0, 7), dateCourte = { day: "numeric", month: "long" };
        annonces.push({ jour: s.du, texte: s.du === s.au ? "fermé le " + enLettres(s.du, { weekday: "long", day: "numeric", month: "long" })
          : "fermé du " + (memeMois ? enLettres(s.du, dateCourte).split(" ")[0] : enLettres(s.du, dateCourte)) + " au " + enLettres(s.au, dateCourte) });
      });
      Object.keys(speciaux).forEach(function (j) {
        if (j >= t.jour && j <= fin) annonces.push({ jour: j, texte: "ouvert " + deA(speciaux[j]) + " le " + enLettres(j, { weekday: "long", day: "numeric", month: "long" }) });
      });
      annonces.sort(function (a, b) { return a.jour < b.jour ? -1 : 1; });
      var lignes = [];
      if (infos.message) lignes.push(infos.message);
      if (annonces.length) lignes.push("Horaires exceptionnels : " + annonces.slice(0, 3).map(function (a) { return a.texte; }).join(" ; "));
      var hdr = document.querySelector("[data-header]");
      if (lignes.length && hdr) {
        var bandeau = document.createElement("div");
        bandeau.className = "avis-horaires";
        lignes.forEach(function (l) { var p = document.createElement("p"); p.textContent = l; bandeau.appendChild(p); });
        hdr.insertBefore(bandeau, hdr.firstChild);
        /* L’en-tête flotte au-dessus de la page : on descend celle-ci de la hauteur du bandeau */
        var hauteur = 0;
        var caler = function () { hauteur = bandeau.offsetHeight || hauteur; document.body.style.paddingTop = hauteur + "px"; };
        caler(); addEventListener("resize", caler);
      }

      /* Données lues par les moteurs de recherche */
      var EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      $$('script[type="application/ld+json"]').forEach(function (el) {
        var d; try { d = JSON.parse(el.textContent); } catch (e) { return; }
        if (d["@type"] === "FAQPage") { el.textContent = corriger(el.textContent); return; }
        if (!d.openingHoursSpecification) return;
        d.openingHoursSpecification = ORDRE.filter(function (j) { return semaine[j]; }).map(function (j) {
          return { "@type": "OpeningHoursSpecification", dayOfWeek: EN[j], opens: semaine[j].ouverture, closes: semaine[j].fermeture };
        });
        d.specialOpeningHoursSpecification = fermes.map(function (j) {
          return { "@type": "OpeningHoursSpecification", validFrom: j, validThrough: j, opens: "00:00", closes: "00:00" };
        }).concat(Object.keys(speciaux).map(function (j) {
          return { "@type": "OpeningHoursSpecification", validFrom: j, validThrough: j, opens: speciaux[j].ouverture, closes: speciaux[j].fermeture };
        }));
        el.textContent = JSON.stringify(d);
      });
    };

    fetch(ADRESSE).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(appliquer).catch(function () {});
  })();
})();
