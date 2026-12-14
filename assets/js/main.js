/* Progressive enhancement: mobile navigation and current footer year. */
"use strict";
const menuButton = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#primary-navigation");
if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
  });
  navigation.addEventListener("click", event => {
    if (event.target.closest("a")) {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      menuButton.focus();
    }
  });
}
const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

/* Motion enhancements: scroll reveals, progress line and subtle pointer lighting. */
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const revealTargets = document.querySelectorAll(
    ".section h2, .section-lead, .feature-grid, .screenshot-grid, .installation-layout, .open-source-card, .site-footer"
  );

  if (!reducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-ready");
    revealTargets.forEach(element => {
      element.classList.add(
        element.matches(".feature-grid,.screenshot-grid") ? "reveal-stagger" : "reveal"
      );
    });
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
    revealTargets.forEach(element => observer.observe(element));
  }

  let ticking = false;
  const updateScrollProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (header) header.style.setProperty("--scroll-progress", progress + "%");
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollProgress);
      ticking = true;
    }
  }, { passive: true });
  updateScrollProgress();

  if (!reducedMotion && window.matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".feature-card,.requirements-card,.open-source-card,.screenshot-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--pointer-x", (event.clientX - rect.left) + "px");
        card.style.setProperty("--pointer-y", (event.clientY - rect.top) + "px");
      }, { passive: true });
    });
  }
})();


/* Ensure the reveal animation also covers cards individually. */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  document.querySelectorAll(".feature-card,.screenshot-card").forEach((el,index) => {
    el.style.animationDelay = ((index % 4) * -0.8) + "s";
  });
})();
