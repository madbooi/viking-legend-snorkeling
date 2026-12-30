(() => {
  const WA_NUMBER = "6281947727725";
  const PICKUP_FEE = 150000;

  // Scroll progress fallback for browsers without native animation-timeline
  const progressBar = document.getElementById("scrollProgress");
  if (progressBar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -72 }); }
      });
    });
  }

  // Deep-ocean GSAP motion (fail-open headings + subtle vertical glide)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.CustomEase) plugins.push(window.CustomEase);
    window.gsap.registerPlugin(...plugins);
    const oceanEase = window.CustomEase ? window.CustomEase.create("vlGlide", "0.22, 1, 0.36, 1") : "power3.out";
    masks.forEach((m) => m.classList.add("is-visible"));

    const heroH1 = document.querySelector(".hero h1 > span");
    const heroTl = window.gsap.timeline({ defaults: { ease: oceanEase } });
    heroTl.from(".hero-badge", { y: 12, opacity: 0, duration: 0.5, clearProps: "transform,opacity" });
    if (heroH1 && window.SplitText) {
      const sp = window.SplitText.create(heroH1, { type: "words", mask: "words" });
      splits.push(sp);
      heroTl.from(sp.words, { yPercent: 108, duration: 0.85, stagger: 0.045, clearProps: "transform" }, "-=0.25");
    } else if (heroH1) {
      heroTl.from(heroH1, { yPercent: 105, duration: 0.85, clearProps: "transform" }, "-=0.25");
    }
    heroTl
      .from(".hero-lead", { y: 14, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, "-=0.4")
      .from(".hero-actions > *", { y: 12, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: "transform,opacity" }, "-=0.3")
      .from(".tele-cell", { y: 12, opacity: 0, duration: 0.45, stagger: 0.06, clearProps: "transform,opacity" }, "-=0.3");

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105,
        duration: 0.78,
        ease: oceanEase,
        clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".route-card", {
      y: 22, opacity: 0, duration: 0.58, stagger: 0.08, ease: oceanEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".route-cards", start: "top 86%", once: true }
    });

    window.gsap.from(".manta-card", {
      y: 24, opacity: 0, duration: 0.65, stagger: 0.09, ease: oceanEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".manta-strip", start: "top 86%", once: true }
    });

    document.querySelectorAll(".manta-card img, .fish-card img").forEach((img) => {
      window.gsap.fromTo(img, { scale: 1.06, yPercent: -2.5 }, {
        scale: 1.06, yPercent: 2.5, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });

    window.gsap.from(".review-card", {
      y: 18, opacity: 0, duration: 0.55, stagger: 0.08, ease: oceanEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".reviews-grid", start: "top 86%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.05 });
    masks.forEach((el) => io.observe(el));
    setTimeout(() => masks.forEach((el) => el.classList.add("is-visible")), 1400);
  } else {
    masks.forEach((el) => el.classList.add("is-visible"));
  }

  // Mobile nav drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
      mobileNav.setAttribute("aria-hidden", String(!open));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.setAttribute("aria-hidden", "true");
      });
    });
  }

  // Interactive Snorkeling Trip Estimator + WhatsApp Booking
  const tripType = document.getElementById("tripType");
  const tripDate = document.getElementById("tripDate");
  const guestCount = document.getElementById("guestCount");
  const hotelPickup = document.getElementById("hotelPickup");
  const guestName = document.getElementById("guestName");
  const guestNote = document.getElementById("guestNote");
  const estSummary = document.getElementById("estSummary");
  const estTotal = document.getElementById("estTotal");
  const tripForm = document.getElementById("tripForm");

  let currentLang = "en";
  const formatIDR = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
  const toISO = (d) => d.toISOString().split("T")[0];

  const today = new Date();
  const defDate = new Date(today);
  defDate.setDate(today.getDate() + 2);
  if (tripDate) {
    tripDate.min = toISO(today);
    tripDate.value = toISO(defDate);
  }

  const i18n = window.SITE_I18N || {};
  const pkgKeyMap = { shared: "pkSharedTitle", private: "pkPrivateTitle", combo: "pkComboTitle" };

  const computeSubtotal = () => {
    const opt = tripType?.selectedOptions?.[0];
    const base = Number(opt?.dataset?.price || 300000);
    const isFlat = opt?.dataset?.flat === "1";
    const guests = Number(guestCount?.value || 2);
    const pickup = hotelPickup?.checked ? PICKUP_FEE : 0;
    return (isFlat ? base : base * guests) + pickup;
  };

  const updateEstimate = () => {
    const guests = Number(guestCount?.value || 2);
    const t = i18n[currentLang] || i18n.en || {};
    const pkgName = t[pkgKeyMap[tripType?.value]] || "Shared Manta & Reef Trip";
    const pickup = Boolean(hotelPickup?.checked);
    if (estSummary) {
      estSummary.textContent = t._estSummary
        ? t._estSummary(guests, pkgName, pickup)
        : `${guests} guest${guests > 1 ? "s" : ""} · ${pkgName}${pickup ? " + pickup" : ""}`;
    }
    if (estTotal) estTotal.textContent = formatIDR(computeSubtotal());
  };

  tripType?.addEventListener("change", updateEstimate);
  guestCount?.addEventListener("change", updateEstimate);
  hotelPickup?.addEventListener("change", updateEstimate);

  tripForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const guests = Number(guestCount?.value || 2);
    const t = i18n[currentLang] || i18n.en || {};
    const pkgName = t[pkgKeyMap[tripType?.value]] || "Shared Manta & Reef Trip";
    const pickup = Boolean(hotelPickup?.checked);
    const total = formatIDR(computeSubtotal());
    const name = guestName?.value.trim();
    const note = guestNote?.value.trim();
    const dateVal = tripDate?.value || "";
    const lines = t._wa ? t._wa(name, pkgName, dateVal, guests, pickup, total, note) : [
      "Hi Viking Legend Snorkeling Trip,",
      name ? `My name is ${name}. I'd like to check boat space:` : "I'd like to check boat space:",
      `Trip: ${pkgName}`,
      `Date: ${dateVal}`,
      `Guests: ${guests}`,
      `Hotel pickup: ${pickup ? "Yes (+Rp 150.000 est.)" : "No, meet at Toyapakeh harbor"}`,
      `Estimated subtotal: ${total}`,
      note ? `Note: ${note}` : null,
      "Could you confirm departure time and final rate? Thank you!"
    ];
    const msg = encodeURIComponent(lines.filter(Boolean).join("\n"));
    window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, "_blank", "noopener");
  });

  // 10-Language Switcher with SplitText revert + RTL + localStorage
  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (lang, persist = true) => {
    if (!lang || !i18n[lang]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (typeof i18n[lang][key] === "string") el.textContent = i18n[lang][key];
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const key = el.dataset.i18nPh;
      if (typeof i18n[lang][key] === "string") el.placeholder = i18n[lang][key];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
    updateEstimate();
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && i18n[saved] && saved !== "en") applyLang(saved, false);
  } catch {}

  updateEstimate();
})();
