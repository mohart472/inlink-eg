(function () {
  "use strict";

  document.documentElement.classList.add("js");

  // ===== إعدادات: عدّل هنا فقط =====
  var CONFIG = {
    whatsapp: "201284039635",   // رقم واتساب بالصيغة الدولية بدون + أو أصفار. مثال: 201001234567
    phoneDisplay: "01284039635",   // الرقم زي ما يظهر في الموقع
    email: "",      // البريد الإلكتروني
    address: "",    // العنوان. مثال: بورسعيد
    message: "السلام عليكم، عايز أعرف أكتر عن برنامج Inlink-EG"
  };

  // ===== بيانات التواصل =====
  var phoneEl = document.getElementById("phone");
  var extraEl = document.getElementById("contact-extra");

  if (CONFIG.whatsapp && phoneEl) {
    var waUrl = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(CONFIG.message);
    var link = document.createElement("a");
    link.href = waUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = CONFIG.phoneDisplay || ("+" + CONFIG.whatsapp);
    link.style.color = "inherit";
    link.style.textDecoration = "none";
    phoneEl.textContent = "";
    phoneEl.appendChild(link);

    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  if (extraEl) {
    var parts = [CONFIG.email, CONFIG.address].filter(Boolean);
    if (parts.length) extraEl.textContent = parts.join(" · ");
  }

  // ===== السنة في الفوتر =====
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ===== ظهور الأقسام أثناء التمرير =====
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ===== تمييز القسم الحالي في القائمة =====
  var navLinks = document.querySelectorAll('nav a[href^="#"]');
  var map = {};
  navLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (a && e.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove("is-active"); });
          a.classList.add("is-active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  // ===== تنقل ناعم عند الضغط على روابط القائمة والأزرار =====
  (function smoothAnchors() {
    var root = document.documentElement;
    var raf = null;

    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function scrollToY(target, duration) {
      if (raf) cancelAnimationFrame(raf);
      var start = window.pageYOffset;
      var dist = target - start;
      var t0 = null;
      root.style.scrollBehavior = "auto";
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / duration, 1);
        window.scrollTo(0, start + dist * ease(p));
        if (p < 1) { raf = requestAnimationFrame(step); }
        else { raf = null; root.style.scrollBehavior = ""; }
      }
      raf = requestAnimationFrame(step);
    }

    // لو المستخدم لف بالماوس أو لمس الشاشة أثناء التنقل، نوقف الحركة
    ["wheel", "touchstart", "keydown"].forEach(function (ev) {
      window.addEventListener(ev, function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; root.style.scrollBehavior = ""; }
      }, { passive: true });
    });

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href").slice(1);
        var el = id ? document.getElementById(id) : document.body;
        if (!el) return;
        e.preventDefault();
        var y = (id && id !== "top") ? el.getBoundingClientRect().top + window.pageYOffset : 0;
        var dist = Math.abs(y - window.pageYOffset);
        scrollToY(y, Math.min(1000, Math.max(500, dist * 0.6)));
        if (id && history.pushState) history.pushState(null, "", "#" + id);
      });
    });
  })();
})();