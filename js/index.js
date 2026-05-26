const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $("#siteHeader");
const menuBtn = $("#menuBtn");
const mobileMenu = $("#mobileMenu");
const cursorGlow = $("#cursorGlow");

function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 18);
}

function toggleMenu() {
  mobileMenu?.classList.toggle("is-open");
}

function closeMenu() {
  mobileMenu?.classList.remove("is-open");
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.12 });

  $$(".reveal").forEach((element) => observer.observe(element));
}

function initCursorGlow() {
  if (!cursorGlow) return;

  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

function initYear() {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

menuBtn?.addEventListener("click", toggleMenu);

$$(".mobile-menu a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("scroll", updateHeader, { passive: true });

updateHeader();
initReveal();
initCursorGlow();
initYear();

if (window.lucide) {
  lucide.createIcons();
}