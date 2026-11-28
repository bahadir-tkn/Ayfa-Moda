/* Ayfa Moda — askılık davranışları
   1. Açık/kapalı durumu (İstanbul saatiyle)
   2. Askılık: dikey kaydırma -> yatay ilerleme (yatay tekerlek, dokunmatik kaydırma, klavye odağı, #bağlantılar)
   3. Askıların sallanması (kaydırma hızına bağlı yay fiziği)
   4. Büyük görsel penceresi
   5. WhatsApp mesajlarına fotoğrafın bağlantısı
   Çalışma saatleri üç yerde aynı tutulmalı: index.html (liste + JSON-LD) ve aşağıdaki HOURS. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, win = window;
  var reduce = win.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- 1. Açık / kapalı ---------- */
  var HOURS = { 0: [12, 20], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 20] };
  var AT = { 9: "09:00’da", 12: "12:00’de" };          // açılış saatinin Türkçe eki
  var UNTIL = { 20: "20:00’ye" };
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function istanbulNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: WD[o.weekday], min: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function updateStatus() {
    var n = istanbulNow(), h = HOURS[n.day], open = n.min >= h[0] * 60 && n.min < h[1] * 60, text;
    if (open) text = "Şu an açık. Bugün " + UNTIL[h[1]] + " kadar.";
    else if (n.min < h[0] * 60) text = "Şu an kapalı. Bugün " + AT[h[0]] + " açılıyor.";
    else text = "Şu an kapalı. Yarın " + AT[HOURS[(n.day + 1) % 7][0]] + " açılıyor.";
    doc.querySelectorAll("[data-status]").forEach(function (el) {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      el.querySelector("[data-status-text]").textContent = text;
    });
    doc.querySelectorAll(".hours-list li").forEach(function (li) {
      li.classList.toggle("is-today", +li.getAttribute("data-day") === n.day);
    });
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  var year = doc.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 5. WhatsApp bağlantıları ---------- */
  if (/^https?:$/.test(location.protocol)) {
    var base = location.origin + location.pathname;
    doc.querySelectorAll("a[data-wa]").forEach(function (a) {
      var fig = a.closest(".hang");
      if (!fig) return;
      try {
        var u = new URL(a.href);
        var text = (u.searchParams.get("text") || "") + " " + base + "#" + fig.id;
        a.href = u.origin + u.pathname + "?text=" + encodeURIComponent(text);
      } catch (e) { /* statik mesaj kalır */ }
    });
  }

  /* ---------- 2. Askılık ---------- */
  var rail = doc.querySelector(".rail");
  var stage = doc.querySelector(".stage");
  var track = doc.querySelector(".track");
  var hangs = [].slice.call(doc.querySelectorAll(".hang"));
  var curEl = doc.querySelector("[data-cur]");
  var fill = doc.querySelector(".floor-fill");
  var top = doc.getElementById("ust");
  var visit = doc.getElementById("ziyaret");

  // Sayfa, pencere yerine <main> içinde kayar: telefonda adres çubuğu gizlenip açılmaz,
  // böylece tam ekran askılık aşağı yukarı zıplamaz.
  var sc = doc.getElementById("sayfa");
  function Y() { return sc.scrollTop; }
  function offTop(el) { return el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop; }
  var maxX = 0, railTop = 0, railLen = 0, x = 0, lastX = 0, vh = 0, vw = 0, visitTop = Infinity, topH = 64, curNo = "";
  // Destekleyen tarayıcılarda (Chrome, Edge, Android) askı, kaydırmaya bağlı CSS animasyonuyla
  // doğrudan ekran kartında kayar; ana iş parçacığı meşgulken bile takılmaz.
  var scrollTL = !!(win.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  if (scrollTL) root.classList.add("scroll-tl");

  // Tüm ölçümler burada, bir kez yapılır; kaydırma sırasında sayfa düzeni hiç okunmaz.
  function measure() {
    vw = win.innerWidth;
    vh = stage.offsetHeight;
    maxX = Math.max(0, track.scrollWidth - vw);
    track.style.setProperty("--max-x", maxX + "px");
    rail.style.height = (vh + maxX) + "px";
    railTop = offTop(rail);
    railLen = maxX;
    hangs.forEach(function (h) { h._cx = h.offsetLeft + h.offsetWidth / 2; h._w = h.offsetWidth; });
    swings.forEach(function (sw) { sw.cx = sw.host.offsetLeft + sw.host.offsetWidth / 2; sw.w = sw.host.offsetWidth + 200; });
    if (visit) visitTop = offTop(visit);
    topH = top.offsetHeight;
    render();
  }

  function progress() {
    if (!railLen) return 0;
    return Math.min(1, Math.max(0, (Y() - railTop) / railLen));
  }

  function render() {
    var p = progress();
    x = p * maxX;
    if (!scrollTL) {
      track.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
      if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    // Ekranın ortasına en yakın parça
    var mid = x + vw * 0.5, best = 0, bd = Infinity;
    for (var i = 0; i < hangs.length; i++) {
      var d = Math.abs(hangs[i]._cx - mid);
      if (d < bd) { bd = d; best = i; }
    }
    var no = hangs[best].getAttribute("data-no");
    if (curEl && no !== curNo) { curNo = no; curEl.textContent = no; }
    // Açık zemindeki bölüme gelince üst şerit koyu yazıya döner
    top.classList.toggle("on-light", Y() + topH > visitTop);
  }

  function railScrollTo(px, smooth) {
    var y = railTop + Math.min(maxX, Math.max(0, px));
    sc.scrollTo({ top: y, behavior: smooth && !reduce.matches ? "smooth" : "instant" });
  }
  function centerOn(el, smooth) {
    var left = 0, n = el;
    while (n && n !== track) { left += n.offsetLeft; n = n.offsetParent; }
    railScrollTo(left + el.offsetWidth / 2 - win.innerWidth / 2, smooth);
  }

  // Yatay tekerlek / dokunmatik yüzey: yatay hareketi askıda ilerlemeye çevir
  function pinned() {
    var y = Y();
    return y >= railTop - 2 && y <= railTop + railLen + 2;
  }
  stage.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && pinned()) {
      e.preventDefault();
      sc.scrollBy({ top: e.deltaX, behavior: "instant" });
    }
  }, { passive: false });

  // Dokunmatik: yatay parmak hareketi de askıyı kaydırır (ataletli)
  var tStart = null, axis = null, tLast = 0, tY0 = 0, vel = 0, tTime = 0, glide = 0;
  stage.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    cancelAnimationFrame(glide);
    var t = e.touches[0];
    tStart = { x: t.clientX, y: t.clientY }; axis = null; tLast = t.clientX; tY0 = Y(); vel = 0; tTime = performance.now();
  }, { passive: true });
  stage.addEventListener("touchmove", function (e) {
    if (!tStart) return;
    var t = e.touches[0], dx = t.clientX - tStart.x, dy = t.clientY - tStart.y;
    if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (axis === "x") {
      e.preventDefault();
      var now = performance.now(), step = t.clientX - tLast;
      vel = 0.8 * (step / Math.max(1, now - tTime)) + 0.2 * vel;
      tLast = t.clientX; tTime = now;
      sc.scrollTo({ top: tY0 - dx * 1.15, behavior: "instant" });
    }
  }, { passive: false });
  stage.addEventListener("touchend", function () {
    if (axis === "x" && !reduce.matches && Math.abs(vel) > 0.1) {
      var v = -vel * 16 * 1.15;
      (function step() {
        v *= 0.95;
        sc.scrollBy({ top: v, behavior: "instant" });
        if (Math.abs(v) > 0.5) glide = requestAnimationFrame(step);
      })();
    }
    tStart = null; axis = null;
  });

  // Klavye: odak askıdaki bir öğeye gelince onu ekrana getir; sol/sağ oklar askıda gezdirir
  track.addEventListener("focusin", function (e) {
    var el = e.target.closest(".hang, .panel");
    if (el) centerOn(el, false);
    stage.scrollLeft = 0;
  });
  doc.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (lb && lb.open) return;
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && pinned()) {
      e.preventDefault();
      sc.scrollBy({ top: (e.key === "ArrowRight" ? 1 : -1) * win.innerWidth * 0.6, behavior: reduce.matches ? "auto" : "smooth" });
    }
  });

  // Fotoğraf bağlantıları (#cicekli-elbise gibi) askıdaki yerine götürür
  function goHash(smooth) {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return false;
    var el = doc.getElementById(id);
    if (el && track.contains(el)) { centerOn(el, smooth); return true; }
    return false;
  }
  doc.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1), el = id && doc.getElementById(id);
    if (el && track.contains(el)) { e.preventDefault(); history.pushState(null, "", "#" + id); centerOn(el, true); }
  });

  /* ---------- 3. Sallanma ---------- */
  var swings = hangs.map(function (h, i) {
    return {
      host: h, el: h.querySelector(".swing"), tag: h.querySelector(".tagw"),
      a: 0, v: 0, t: 0, tv: 0, la: 0, lt: 0,
      k: 0.045 + (i % 3) * 0.006,      // yay sertliği: askılar biraz farklı salınsın
      c: 0.17                           // güçlü sönüm: bir iki salınımda durulur
    };
  });
  var sign = doc.querySelector(".sign"), bigtag = doc.querySelector(".bigtag");
  [sign, bigtag].forEach(function (el, i) {
    if (el) swings.push({ host: el.closest(".panel"), el: el, tag: null, a: 0, v: 0, t: 0, tv: 0, la: 0, lt: 0, k: 0.04 + i * 0.01, c: 0.2, heavy: true });
  });

  var running = false, idle = 0;
  function setRot(el, deg) { el.style.transform = deg ? "rotate(" + deg.toFixed(2) + "deg)" : ""; }
  function physics() {
    var dx = x - lastX; lastX = x;
    // Çok büyük sıçramalar (bağlantıyla atlama) sallamasın; yalnızca gerçek kaydırma hızı etki etsin
    var force = Math.abs(dx) > 160 ? 0 : Math.max(-30, Math.min(30, dx));
    var energy = Math.abs(force);
    for (var i = 0; i < swings.length; i++) {
      var s = swings[i];
      s.v += -s.k * s.a - s.c * s.v + force * (s.heavy ? 0.004 : 0.012);
      s.a += s.v;
      if (s.a > 5) { s.a = 5; s.v = 0; } else if (s.a < -5) { s.a = -5; s.v = 0; }
      if (s.tag) {
        // etiket askıya göre biraz daha serbest, ama o da çabuk durulur
        s.tv += -0.06 * s.t - 0.16 * s.tv + force * 0.014 - s.v * 0.3;
        s.t += s.tv;
        if (s.t > 10) { s.t = 10; s.tv = 0; } else if (s.t < -10) { s.t = -10; s.tv = 0; }
        energy += Math.abs(s.tv) + Math.abs(s.t) * 0.05;
      }
      energy += Math.abs(s.v) + Math.abs(s.a) * 0.05;
      // Yalnızca ekranda görünenleri çiz
      var on = s.cx === undefined || Math.abs(s.cx - x - vw / 2) < vw / 2 + s.w;
      var a = on ? s.a : 0, t = on ? s.t : 0;
      if (Math.abs(a - s.la) > 0.01) { s.la = a; setRot(s.el, Math.abs(a) < 0.01 ? 0 : a); }
      if (s.tag && Math.abs(t - s.lt) > 0.02) { s.lt = t; setRot(s.tag, Math.abs(t) < 0.02 ? 0 : t); }
    }
    idle = energy < 0.03 ? idle + 1 : 0;
    if (idle > 8) {
      running = false;
      swings.forEach(function (s) { s.a = s.v = s.t = s.tv = s.la = s.lt = 0; setRot(s.el, 0); if (s.tag) setRot(s.tag, 0); });
      return;
    }
    requestAnimationFrame(physics);
  }
  function kick() {
    if (reduce.matches || running) return;
    running = true; idle = 0; lastX = x;
    requestAnimationFrame(physics);
  }

  var ticking = false;
  // Sabit üst şeridin üzerindeki tekerlek hareketi de sayfayı kaydırsın
  top.addEventListener("wheel", function (e) { e.preventDefault(); sc.scrollBy({ top: e.deltaY || e.deltaX, behavior: "instant" }); }, { passive: false });
  sc.focus({ preventScroll: true });   // klavyeyle (boşluk, Page Down) kaydırma hemen çalışsın
  sc.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; render(); kick(); });
  }, { passive: true });

  // Telefonda adres çubuğu açılıp kapanınca yalnızca yükseklik değişir; o zaman yeniden ölçme
  // (yoksa askılığın boyu değişir ve sayfa zıplar). Genişlik değişirse ölç.
  var rt;
  win.addEventListener("resize", function () {
    if (win.innerWidth === vw && "ontouchstart" in win) return;
    clearTimeout(rt); rt = setTimeout(measure, 120);
  });
  win.addEventListener("load", function () { measure(); if (location.hash) goHash(false); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
  measure();

  // Açılış anı: askılar yeni asılmış gibi bir kez salınır
  if (!reduce.matches) {
    swings.forEach(function (s, i) {
      s.a = (i % 2 ? -1 : 1) * (s.heavy ? 0.8 : 2.4 + (i % 3) * 0.4);
      if (s.tag) s.t = (i % 2 ? 1 : -1) * 5;
    });
    kick();
  }
  if (location.hash) setTimeout(function () { goHash(false); }, 60);
  win.addEventListener("hashchange", function () { goHash(true); });

  /* ---------- 4. Büyük görsel ---------- */
  var lb = doc.getElementById("lb");
  if (!lb || typeof lb.showModal !== "function") return;
  var lbImg = lb.querySelector(".lb-img"), lbNo = lb.querySelector(".lb-no"), lbD = lb.querySelector(".lb-d"),
      lbAsk = lb.querySelector(".lb-ask"), lbCount = lb.querySelector(".lb-count"), cur = 0, opener = null;
  var items = hangs.map(function (h) {
    var img = h.querySelector("img");
    return {
      id: h.id, no: h.getAttribute("data-no"), alt: img.alt,
      src: img.getAttribute("src").replace("-600.jpg", "-1200.jpg"),
      w: img.getAttribute("width"), h: img.getAttribute("height"),
      ask: h.querySelector(".tag-ask").href
    };
  });
  function show(i) {
    cur = (i + items.length) % items.length;
    var it = items[cur];
    lbImg.src = it.src; lbImg.alt = it.alt; lbImg.width = it.w; lbImg.height = it.h;
    lbNo.textContent = it.no; lbD.textContent = it.alt; lbAsk.href = it.ask;
    lbCount.textContent = it.no + " / " + items.length;
    lb.setAttribute("aria-label", "Fotoğraf " + it.no + ": " + it.alt);
    // komşu görseli önceden yükle
    new Image().src = items[(cur + 1) % items.length].src;
  }
  doc.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      opener = b; show(+b.getAttribute("data-open"));
      lb.showModal(); sc.style.overflow = "hidden";
    });
  });
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
  lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-fig")) lb.close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
  });
  lb.addEventListener("close", function () {
    sc.style.overflow = "";
    // Kapanınca askı, son bakılan parçaya gelsin
    var el = doc.getElementById(items[cur].id);
    if (el) centerOn(el, false);
    if (opener) {
      var b = el ? el.querySelector(".photo") : opener;
      b.focus({ preventScroll: true });
    }
  });
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();
