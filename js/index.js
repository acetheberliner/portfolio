const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $("#siteHeader");
const menuBtn = $("#menuBtn");
const mobileMenu = $("#mobileMenu");
const cursorGlow = $("#cursorGlow");
const loader = $(".page-loader");
const progressBar = $(".scroll-progress span");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

function toggleMenu() { mobileMenu?.classList.toggle("is-open"); }
function closeMenu() { mobileMenu?.classList.remove("is-open"); }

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
  if (reduceMotion || !matchMedia("(pointer:fine)").matches) return;
  $$(".hero-panel, .work-card, .service-card").forEach((card) => {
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

if (reduceMotion) finishLoader();
else window.addEventListener("load", () => setTimeout(finishLoader, 900), { once: true });

if (window.lucide) lucide.createIcons();
