/* ========== Mega Fitness Club — Static JS ========== */

(function () {
  "use strict";

  // ----- Loader -----
  window.addEventListener("load", () => {
    setTimeout(() => document.querySelector(".loader")?.classList.add("done"), 1400);
  });

  // ----- Smooth scroll with header offset -----
  function smoothScrollTo(targetY, duration = 1100) {
    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 4) return;
    let start = null;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    function step(ts) {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      window.scrollTo(0, startY + diff * ease(p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!id) return;
    const el = id === "top" ? document.body : document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const y = window.scrollY + rect.top - 80;
    smoothScrollTo(y);
    history.replaceState(null, "", `#${id}`);
    // close mobile menu if open
    document.querySelector(".mobile-menu")?.classList.remove("open");
    document.querySelector(".menu-btn")?.classList.remove("open");
  });

  // ----- Header scrolled + active section -----
  const header = document.querySelector(".header");
  const progress = document.querySelector(".scroll-progress-bar");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sectionIds = ["hakkimizda", "deneyim", "neden", "galeri", "uyeler", "iletisim"];

  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 24);

    if (progress) {
      const h = document.documentElement;
      const p = h.scrollTop / (h.scrollHeight - h.clientHeight);
      progress.style.transform = `scaleX(${p})`;
    }

    let current = "top";
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= 120) current = id;
    }
    navLinks.forEach((l) => l.classList.toggle("active", l.dataset.id === current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ----- Mobile menu -----
  const menuBtn = document.querySelector(".menu-btn");
  const mobileMenu = document.querySelector(".mobile-menu");
  menuBtn?.addEventListener("click", () => {
    menuBtn.classList.toggle("open");
    mobileMenu?.classList.toggle("open");
  });

  // ----- Hero parallax + mouse grid -----
  const heroBg = document.querySelector(".hero-bg");
  const heroSection = document.querySelector(".hero");
  window.addEventListener("scroll", () => {
    if (!heroBg) return;
    const y = window.scrollY;
    heroBg.style.transform = `translate3d(0, ${y * 0.3}px, 0) scale(${1 + y * 0.0003})`;
  }, { passive: true });

  window.addEventListener("mousemove", (e) => {
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    heroSection.style.setProperty("--mx", `${x * 24}px`);
    heroSection.style.setProperty("--my", `${y * 24}px`);
  }, { passive: true });

  // ----- Hero word-by-word animated heading -----
  document.querySelectorAll(".hero-line").forEach((line, li) => {
    const accent = line.dataset.accent === "true";
    const text = line.textContent.trim();
    line.textContent = "";
    const words = text.split(" ");
    let totalIndex = 0;
    document.querySelectorAll(".hero-line").forEach((prev, pi) => {
      if (pi < li) totalIndex += prev.dataset.wordCount ? Number(prev.dataset.wordCount) : 0;
    });
    line.dataset.wordCount = words.length;
    words.forEach((w, wi) => {
      const span = document.createElement("span");
      span.textContent = w + (wi < words.length - 1 ? "\u00A0" : "");
      if (accent) span.classList.add("accent");
      span.style.animationDelay = `${0.2 + (totalIndex + wi) * 0.08}s`;
      line.appendChild(span);
    });
  });

  // ----- Reveal observer with stagger -----
  const reveals = Array.from(document.querySelectorAll("[data-reveal]"));
  reveals.forEach((n) => n.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    const intersecting = entries.filter((e) => e.isIntersecting);
    intersecting.forEach((e, i) => {
      const t = e.target;
      const delay = t.dataset.revealDelay ? Number(t.dataset.revealDelay) : i * 90;
      t.style.transitionDelay = `${delay}ms`;
      t.classList.add("in");
      io.unobserve(t);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((n) => io.observe(n));

  // ----- Counter animation -----
  function animateCounter(el) {
    const to = parseFloat(el.dataset.to);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1800;
    let start = null;
    function step(ts) {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = (to * eased).toFixed(decimals);
      el.textContent = value + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        counterIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-counter]").forEach((el) => counterIO.observe(el));

  // ----- Gallery lightbox -----
  const lightbox = document.querySelector(".lightbox");
  const lightboxImg = lightbox?.querySelector("img");
  document.querySelectorAll(".gallery-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.src;
      if (!src || !lightboxImg) return;
      lightboxImg.src = src;
      lightbox.classList.add("open");
    });
  });
  lightbox?.addEventListener("click", () => lightbox.classList.remove("open"));

  // ----- Footer year -----
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
