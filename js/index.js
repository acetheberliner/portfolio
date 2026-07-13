const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $("#siteHeader");
const menuBtn = $("#menuBtn");
const mobileMenu = $("#mobileMenu");
const cursorGlow = $("#cursorGlow");
const loader = $(".page-loader");
const progressBar = $(".scroll-progress span");
const navWipe = $(".nav-wipe");
const sectionDots = $("#sectionDots");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = matchMedia("(pointer: coarse)").matches;

document.body.classList.add("is-loading");

function splitHeroTitle() {
  const title = $("[data-split]");
  if (!title) return;
  title.innerHTML = title.textContent.trim().split(/\s+/).map((word, index) =>
    `<span class="split-word" style="--word-index:${index}"><span>${word}</span></span>`
  ).join(" ");
}

function finishLoader() {
  loader?.classList.add("is-finished");
  document.body.classList.remove("is-loading");
  document.body.classList.add("is-entered");
  header?.classList.add("is-ready");
}

function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 18);
  if (progressBar) {
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${scrollable > 0 ? scrollY / scrollable : 0})`;
  }
}

function toggleMenu() {
  const open = mobileMenu?.classList.toggle("is-open") ?? false;
  menuBtn?.classList.toggle("is-open", open);
  menuBtn?.setAttribute("aria-expanded", String(open));
  menuBtn?.setAttribute("aria-label", open ? "Chiudi menu" : "Apri menu");
  document.body.classList.toggle("menu-open", open);
}
function closeMenu() {
  mobileMenu?.classList.remove("is-open");
  menuBtn?.classList.remove("is-open");
  menuBtn?.setAttribute("aria-expanded", "false");
  menuBtn?.setAttribute("aria-label", "Apri menu");
  document.body.classList.remove("menu-open");
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6%" });
  $$(".reveal").forEach((element) => observer.observe(element));
}

function initCursorGlow() {
  if (!cursorGlow || reduceMotion) return;
  window.addEventListener("pointermove", (event) => {
    cursorGlow.animate({ left: `${event.clientX}px`, top: `${event.clientY}px` }, { duration: 650, fill: "forwards" });
  }, { passive: true });
}

function initMotion() {
  if (reduceMotion) return;
  const cards = $$(".hero-panel, .work-card, .service-card");

  if (matchMedia("(pointer:fine)").matches) cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      if (card.matches(".hero-panel, .work-card")) card.style.transform = `perspective(1200px) rotateX(${(0.5-y)*3}deg) rotateY(${(x-0.5)*3}deg)`;
    }, { passive: true });
    card.addEventListener("pointerleave", () => card.style.removeProperty("transform"));
  });

  if (isTouch) {
    cards.forEach((card) => {
      card.addEventListener("touchmove", (event) => {
        const touch = event.touches[0];
        const rect = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (touch.clientY - rect.top) / rect.height));
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.classList.add("is-touched");
      }, { passive: true });
      card.addEventListener("touchend", () => setTimeout(() => card.classList.remove("is-touched"), 500), { passive: true });
    });
  }

  const items = $$(".intro-visual, .numbers-visual, .about-visual");
  let ticking = false;
  const render = () => {
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      item.style.transform = `translate3d(0, ${(rect.top + rect.height / 2 - innerHeight / 2) * -.055}px, 0)`;
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(render); ticking = true; } }, { passive: true });
  render();
}

function initSectionDots() {
  if (!sectionDots) return;
  const sections = $$('main > section[id]');
  sectionDots.innerHTML = sections.map((section, index) =>
    `<a href="#${section.id}" aria-label="Vai a ${section.id}" style="--dot-index:${index}"><span>${String(index + 1).padStart(2, "0")}</span></a>`
  ).join("");
  const dots = $$("a", sectionDots);
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    dots.forEach((dot) => dot.classList.toggle("is-active", dot.hash === `#${entry.target.id}`));
  }), { rootMargin: "-38% 0px -52%", threshold: 0 });
  sections.forEach((section) => observer.observe(section));
}

function initAnchorTransitions() {
  if (reduceMotion) return;
  $$('a[href^="#"]').forEach((link) => link.addEventListener("click", (event) => {
    if (!link.hash || link.hash === "#") return;
    const target = $(link.hash);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    navWipe?.classList.add("is-running");
    setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 260);
    setTimeout(() => navWipe?.classList.remove("is-running"), 900);
  }));
}

function initTapBursts() {
  if (reduceMotion) return;
  const colors = ["#ffd43b", "#6c4cff", "#2ee6a6", "#ffffff"];
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && !event.target.closest("a, button, .work-card, .service-card")) return;
    const burst = document.createElement("span");
    burst.className = "tap-burst";
    burst.style.left = `${event.clientX}px`;
    burst.style.top = `${event.clientY}px`;
    for (let index = 0; index < 7; index += 1) {
      const particle = document.createElement("i");
      const angle = (Math.PI * 2 * index) / 7;
      const distance = 28 + Math.random() * 24;
      particle.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
      particle.style.setProperty("--c", colors[index % colors.length]);
      burst.append(particle);
    }
    document.body.append(burst);
    setTimeout(() => burst.remove(), 700);
  }, { passive: true });
}

function initScrollEnergy() {
  if (reduceMotion) return;
  let lastY = scrollY;
  let timeout;
  addEventListener("scroll", () => {
    const velocity = Math.max(-18, Math.min(18, scrollY - lastY));
    document.documentElement.style.setProperty("--scroll-energy", Math.abs(velocity).toFixed(2));
    document.documentElement.style.setProperty("--scroll-direction", Math.sign(velocity));
    document.documentElement.style.setProperty("--marquee-duration", `${Math.max(10, 24 - Math.abs(velocity) * .75)}s`);
    document.body.classList.add("is-scrolling");
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      document.body.classList.remove("is-scrolling");
      document.documentElement.style.setProperty("--scroll-energy", "0");
      document.documentElement.style.setProperty("--marquee-duration", "24s");
    }, 120);
    lastY = scrollY;
  }, { passive: true });
}

function initCounters() {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting || entry.target.dataset.counted) return;
    entry.target.dataset.counted = "true";
    const original = entry.target.textContent.trim();
    const match = original.match(/\d+/);
    if (!match || reduceMotion) return;
    const target = Number(match[0]);
    const suffix = original.replace(match[0], "");
    const start = performance.now();
    const animate = (now) => {
      const progress = Math.min((now - start) / 1100, 1);
      entry.target.textContent = `${Math.round(target * (1 - Math.pow(1-progress, 4)))}${suffix}`;
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }), { threshold: .55 });
  $$(".number-card strong").forEach((counter) => observer.observe(counter));
}

function initYear() {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

menuBtn?.addEventListener("click", toggleMenu);
$$(".mobile-menu a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("scroll", updateHeader, { passive: true });

splitHeroTitle();
updateHeader();
initReveal();
initCursorGlow();
initMotion();
initCounters();
initYear();
initSectionDots();
initAnchorTransitions();
initTapBursts();
initScrollEnergy();

if (reduceMotion) finishLoader();
else window.addEventListener("load", () => setTimeout(finishLoader, 900), { once: true });

if (window.lucide) lucide.createIcons();
