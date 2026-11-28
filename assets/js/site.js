/* Ayfa Moda — etkileşimler
   JS yoksa: menü bağlantıları görünür, görseller büyük JPEG'e bağlanır, WhatsApp bağlantıları statik mesajla çalışır. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = function () { return reduceMQ.matches; };

  /* ---------- Çalışma saatleri (Europe/Istanbul) ----------
     Tek kaynak: tablo, metin ve JSON-LD ile aynı. 0 = Pazar. */
  var HOURS = { 0: [12, 20], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 20] };
  var AT = { 9: "09:00’da", 12: "12:00’de" };
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  } catch (e) { fmt = null; }

  function updateStatus() {
    if (!fmt) return;
    var parts = fmt.formatToParts(new Date());
    var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; };
    var day = DAYS.indexOf(get("weekday"));
    var mins = parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10);
    if (day < 0 || isNaN(mins)) return;

    var rows = doc.querySelectorAll("#saatler tr");
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].getAttribute("data-day") === String(day)) rows[r].setAttribute("aria-current", "date");
      else rows[r].removeAttribute("aria-current");
    }
    var h = HOURS[day], open = false, text;
    if (mins >= h[0] * 60 && mins < h[1] * 60) {
      open = true; text = "Şu an açık · bugün 20:00’ye kadar";
    } else if (mins < h[0] * 60) {
      text = "Şu an kapalı · bugün " + AT[h[0]] + " açılıyor";
    } else {
      text = "Şu an kapalı · yarın " + AT[HOURS[(day + 1) % 7][0]] + " açılıyor";
    }
    var el = doc.getElementById("durum");
    var t = doc.getElementById("durum-metin");
    if (el && t && t.textContent !== text) { el.setAttribute("data-open", String(open)); t.textContent = text; }
  }
  updateStatus();
  setInterval(function () { if (!doc.hidden) updateStatus(); }, 60000);
  doc.addEventListener("visibilitychange", function () { if (!doc.hidden) updateStatus(); });
  var yil = doc.getElementById("yil");
  if (yil) yil.textContent = String(new Date().getFullYear());

  /* ---------- WhatsApp mesajlarına kalıcı fotoğraf bağlantısı ----------
     Sayfa http(s) üzerinden yayındaysa mesaja fotoğrafın sayfa içi adresi eklenir. */
  if (/^https?:$/.test(location.protocol)) {
    var base = location.origin + location.pathname;
    var asks = doc.querySelectorAll("a[data-wa]");
    for (var a = 0; a < asks.length; a++) {
      var fig = asks[a].closest("figure");
      var id = fig ? fig.id : "pembe-kemerli-elbise";
      try {
        var u = new URL(asks[a].href);
        var text = (u.searchParams.get("text") || "") + " " + base + "#" + id;
        asks[a].href = u.origin + u.pathname + "?text=" + encodeURIComponent(text);
      } catch (e) { /* statik mesaj kalır */ }
    }
  }

  /* ---------- Header: kaydırmada kompakt ---------- */
  var top = doc.getElementById("ust");
  var sentinelY = 24;
  function onScrollHeader() { top.classList.toggle("is-compact", window.scrollY > sentinelY); }
  onScrollHeader();

  /* ---------- Aktif bölüm ---------- */
  var navLinks = doc.querySelectorAll(".nav ul a");
  if ("IntersectionObserver" in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        for (var i = 0; i < navLinks.length; i++) {
          if (navLinks[i].getAttribute("href") === "#" + en.target.id) navLinks[i].setAttribute("aria-current", "true");
          else navLinks[i].removeAttribute("aria-current");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["koleksiyon", "magaza", "yorumlar", "ziyaret"].forEach(function (id) { var s = doc.getElementById(id); if (s) secIO.observe(s); });
    var heroSec = doc.querySelector(".hero"); if (heroSec) secIO.observe(heroSec);
  }

  /* ---------- Mobil menü ---------- */
  var menuBtn = doc.querySelector(".menu-btn");
  var menu = doc.getElementById("menu");
  var menuMQ = window.matchMedia("(max-width: 899.98px)");
  var outside = [doc.getElementById("icerik"), doc.querySelector(".foot"), doc.querySelector(".dock")];
  if (menuBtn && menu) {
    menuBtn.hidden = false;
    var items = menu.querySelectorAll("li");
    for (var n = 0; n < items.length; n++) items[n].style.setProperty("--n", n);
    var setMenu = function (open, returnFocus) {
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.querySelector(".menu-label").textContent = open ? "Kapat" : "Menü";
      menu.classList.toggle("is-open", open);
      root.classList.toggle("dock-hidden", open);
      outside.forEach(function (el) { if (el) { if (open) el.setAttribute("inert", ""); else el.removeAttribute("inert"); } });
      if (open) { var first = menu.querySelector("a"); if (first) first.focus({ preventScroll: true }); }
      else if (returnFocus) menuBtn.focus({ preventScroll: true });
    };
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true", true); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a") && menuMQ.matches) setMenu(false, false); });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false, true); }
      if (e.key === "Tab" && menuBtn.getAttribute("aria-expanded") === "true") {
        // Odak üst bar ile menü içinde kalsın
        var f = top.querySelectorAll("a[href], button:not([hidden])");
        var vis = Array.prototype.filter.call(f, function (x) { return x.offsetParent !== null || x === menuBtn; });
        var firstEl = vis[0], lastEl = vis[vis.length - 1];
        if (e.shiftKey && doc.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && doc.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
      }
    });
    var onMQ = function () { if (!menuMQ.matches) setMenu(false, false); };
    if (menuMQ.addEventListener) menuMQ.addEventListener("change", onMQ); else menuMQ.addListener(onMQ);
  }

  /* ---------- Görünür olunca açılma ---------- */
  var reveals = doc.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce()) {
    var batch = [];
    var flush = null;
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        revIO.unobserve(en.target);
        batch.push(en.target);
      });
      if (!flush) flush = requestAnimationFrame(function () {
        batch.sort(function (x, y) { return x.getBoundingClientRect().top - y.getBoundingClientRect().top || x.getBoundingClientRect().left - y.getBoundingClientRect().left; });
        batch.forEach(function (el, k) {
          if (el.classList.contains("tile")) el.style.setProperty("--i", Math.min(k, 4));
          el.classList.add("is-in");
          if (el.classList.contains("tile")) setTimeout(function () { el.style.setProperty("--i", 0); }, 1600);
        });
        batch = []; flush = null;
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (var r2 = 0; r2 < reveals.length; r2++) revIO.observe(reveals[r2]);
  } else {
    for (var r3 = 0; r3 < reveals.length; r3++) reveals[r3].classList.add("is-in");
  }

  /* ---------- Sınırlı parallax (yalnızca geniş ekran, ince imleç, hareket izni) ---------- */
  var parallaxEls = doc.querySelectorAll("[data-parallax]");
  var pMQ = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
  var ticking = false;
  function parallax() {
    ticking = false;
    var on = pMQ.matches && !reduce();
    var vh = window.innerHeight;
    for (var i = 0; i < parallaxEls.length; i++) {
      var el = parallaxEls[i];
      if (!on) { el.style.transform = ""; continue; }
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) continue;
      var center = rect.top + rect.height / 2 - vh / 2;
      var y = Math.max(-48, Math.min(48, center * parseFloat(el.getAttribute("data-parallax"))));
      el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
    }
  }
  window.addEventListener("scroll", function () {
    onScrollHeader();
    if (!ticking && parallaxEls.length) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  window.addEventListener("resize", parallax);
  parallax();

  /* ---------- Büyük görsel penceresi ---------- */
  var lb = doc.getElementById("lb");
  var triggers = Array.prototype.slice.call(doc.querySelectorAll("[data-lightbox]"));
  triggers.sort(function (x, y) { return +x.getAttribute("data-lightbox") - +y.getAttribute("data-lightbox"); });
  if (lb && typeof lb.showModal === "function" && triggers.length) {
    var lbImg = doc.getElementById("lb-img");
    var lbNum = doc.getElementById("lb-num");
    var lbDesc = doc.getElementById("lb-desc");
    var lbAsk = doc.getElementById("lb-ask");
    var lbCount = doc.getElementById("lb-count");
    var current = 0, opener = null;

    var show = function (idx, dir) {
      current = (idx + triggers.length) % triggers.length;
      var t = triggers[current];
      var img = t.querySelector("img");
      var fig = t.closest("figure");
      var ask = fig ? fig.querySelector("a[data-wa]") : null;
      if (!ask) ask = doc.querySelector('a[data-wa="' + parseInt(t.getAttribute("data-num"), 10) + '"]');
      lbImg.src = t.getAttribute("href");
      lbImg.alt = img ? img.alt : "";
      lbNum.textContent = t.getAttribute("data-num");
      lbDesc.textContent = t.getAttribute("data-desc");
      lbAsk.href = ask ? ask.href : "https://wa.me/905050767076";
      lbAsk.setAttribute("aria-label", "Bu ürünü WhatsApp’tan sor: " + t.getAttribute("data-desc"));
      lbCount.textContent = (current + 1) + " / " + triggers.length;
      if (dir && !reduce() && lbImg.animate) {
        lbImg.animate([{ opacity: 0, transform: "translateX(" + (dir * 24) + "px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" });
      }
      // Komşu görseli önceden yükle
      var nx = triggers[(current + 1) % triggers.length];
      if (nx) { var pre = new Image(); pre.src = nx.getAttribute("href"); }
    };

    var open = function (idx, from) {
      opener = from || null;
      show(idx, 0);
      lb.showModal();
      root.classList.add("lb-open", "dock-hidden");
      if (!reduce() && lb.animate) {
        lb.querySelector(".lb-frame").animate([{ opacity: 0, transform: "translateY(16px) scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
      }
      lb.querySelector(".lb-close").focus();
    };

    var closing = false;
    var close = function () {
      if (closing || !lb.open) return;
      var done = function () {
        closing = false;
        lb.close();
        root.classList.remove("lb-open", "dock-hidden");
        if (opener) opener.focus({ preventScroll: true });
      };
      if (!reduce() && lb.animate) {
        closing = true;
        var anim = lb.querySelector(".lb-frame").animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(12px) scale(.985)" }], { duration: 220, easing: "ease-in" });
        anim.onfinish = done;
      } else done();
    };

    triggers.forEach(function (t, i) {
      t.setAttribute("role", "button");
      t.setAttribute("aria-haspopup", "dialog");
      t.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // yeni sekmede açma serbest
        e.preventDefault();
        open(i, t);
      });
      t.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); open(i, t); } });
    });
    lb.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lb]");
      if (b) {
        var act = b.getAttribute("data-lb");
        if (act === "close") close();
        if (act === "next") show(current + 1, 1);
        if (act === "prev") show(current - 1, -1);
        return;
      }
      if (e.target === lb) close(); // arka plana tıklama
    });
    lb.addEventListener("cancel", function (e) { e.preventDefault(); close(); }); // Escape
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1, 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1, -1); }
      if (e.key === "Tab") {
        var f = lb.querySelectorAll("a[href], button");
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Kaydırma hareketi
    var sx = null, sy = null;
    var stage = lb.querySelector(".lb-stage");
    stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      sx = sy = null;
    }, { passive: true });
  }
})();
