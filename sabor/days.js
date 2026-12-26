// The days: one card a season (or one grid on a site without seasons), each a grid of bubbles, a bubble a day of
// work. They swell under the pointer, burst at a touch and say their day; the card on the page opens them.

const root = document.documentElement;
const lang = (root.lang || "en").toLowerCase();
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const grids = [...document.querySelectorAll(".activity.bubbles")];
const card = document.querySelector(".day-card");
const hero = document.querySelector("[data-lately]");
const dayf = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" });
const num = new Intl.NumberFormat(lang);
const at = (s) => new Date(s + "T12:00");
const glyph = (i) => (i.querySelector("svg") ? i.querySelector("svg").outerHTML : "");

function showDay(d, pinned = false) {
  if (!card) return;
  if (!d) { if (!card.dataset.pinned) card.hidden = true; return; }
  if (card.dataset.pinned && !pinned) return;
  card.innerHTML = "";
  card.dataset.pinned = pinned ? "1" : "";
  const head = document.createElement("div"); head.className = "day-card-head";
  if (d.dataset.f) {
    const b = document.createElement("i"); b.className = "l4"; b.style.cssText = d.style.cssText; b.innerHTML = glyph(d);
    head.append(b);
  }
  const words = document.createElement("div");
  const t = document.createElement("strong"); t.textContent = d.dataset.t || "·";
  const when = document.createElement("span"); when.textContent = dayf.format(at(d.dataset.d));
  words.append(t, when); head.append(words); card.append(head);
  const n = document.createElement("p"); n.className = "day-card-n";
  n.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M2 12h6.4M15.6 12H22"/></svg><b>${num.format(+d.dataset.n)}</b>`;
  card.append(n);
  card.hidden = false;
  const c = card.getBoundingClientRect(), r = d.getBoundingClientRect();
  const x = Math.min(Math.max(8, r.left + r.width / 2 - c.width / 2), innerWidth - c.width - 8);
  const y = r.top - c.height - 14 < 8 ? r.bottom + 14 : r.top - c.height - 14;
  card.style.left = x + scrollX + "px"; card.style.top = y + scrollY + "px";
}

// a bubble bursts: droplets fly, a ring spreads, and a new one is blown into its place
function burst(d) {
  const r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const hue = d.style.getPropertyValue("--h") || 300;
  d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop");
  setTimeout(() => d.classList.remove("pop"), 1400);
  if (reduced) return;
  const fx = document.createElement("div"); fx.className = "burst"; fx.style.cssText = `left:${cx}px;top:${cy}px;--h:${hue}`;
  const ring = document.createElement("b"); fx.append(ring);
  ring.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: .9 }, { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 }],
    { duration: 650, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
  for (let i = 0; i < 12; i++) {
    const s = document.createElement("i"), a = (i / 12) * Math.PI * 2 + Math.random() * .4, dist = 26 + Math.random() * 30;
    const size = 3 + Math.random() * 4; s.style.width = s.style.height = size + "px";
    fx.append(s);
    s.animate([{ transform: "translate(-50%,-50%)", opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist + 18}px)) scale(.3)`, opacity: 0 }],
      { duration: 600 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
  }
  document.body.append(fx); setTimeout(() => fx.remove(), 1000);
}

function wire(grid) {
  const scroll = grid.querySelector(".activity-scroll");
  const cells = [...grid.querySelectorAll("i[data-d]")];
  const weeks = [...grid.querySelectorAll(".week")];
  for (const d of cells) if (d.title) { d.dataset.title = d.title; d.removeAttribute("title"); }
  // each bubble knows its place in time: the wave that blows them in, the glint that runs over them, their drift
  weeks.forEach((w, wi) => w.querySelectorAll("i[data-d]").forEach((d) => {
    const dow = at(d.dataset.d).getDay();
    d.style.setProperty("--wave", (wi * 34 + dow * 22) + "ms");
    d.style.setProperty("--wi", wi);
    d.style.setProperty("--drift", (5 + Math.random() * 4).toFixed(2) + "s");
    d.style.setProperty("--phase", (-Math.random() * 8).toFixed(2) + "s");
  }));
  // they are blown in when the days come into view
  const wake = () => grid.classList.add("awake");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { wake(); io.disconnect(); } }, { threshold: .25 });
    io.observe(grid);
  } else wake();
  // under the pointer the bubbles swell like a lens, and their neighbours make room
  let lensRaf = 0, lensAt = null;
  const lens = () => {
    lensRaf = 0;
    const R = 110;
    for (const d of cells) {
      if (!lensAt) { d.style.removeProperty("--mag"); d.style.removeProperty("--px"); d.style.removeProperty("--py"); continue; }
      const r = d.getBoundingClientRect(), dx = r.left + r.width / 2 - lensAt.x, dy = r.top + r.height / 2 - lensAt.y, dist = Math.hypot(dx, dy);
      if (dist > R) { d.style.removeProperty("--mag"); d.style.removeProperty("--px"); d.style.removeProperty("--py"); continue; }
      const k = 1 - dist / R, k2 = k * k;
      d.style.setProperty("--mag", (1 + .6 * k2).toFixed(3));
      const push = dist > 1 ? 7 * k * (1 - k) * 2 : 0;
      d.style.setProperty("--px", (dx / (dist || 1) * push).toFixed(1) + "px");
      d.style.setProperty("--py", (dy / (dist || 1) * push).toFixed(1) + "px");
    }
  };
  if (!reduced && matchMedia("(hover: hover)").matches) {
    grid.addEventListener("pointermove", (e) => { lensAt = { x: e.clientX, y: e.clientY }; if (!lensRaf) lensRaf = requestAnimationFrame(lens); }, { passive: true });
    grid.addEventListener("pointerleave", () => { lensAt = null; if (!lensRaf) lensRaf = requestAnimationFrame(lens); });
  }
  grid.addEventListener("pointerover", (e) => { const d = e.target.closest("i[data-d]"); if (d && +d.dataset.n) showDay(d); });
  grid.addEventListener("pointerout", (e) => { if (e.target.closest("i[data-d]")) showDay(null); });
  scroll?.addEventListener("scroll", () => { if (card) { card.hidden = true; card.dataset.pinned = ""; } }, { passive: true });
  // a touch bursts the bubble and keeps its card open
  grid.addEventListener("click", (e) => {
    const d = e.target.closest("i[data-f]"); if (!d) return;
    burst(d); showDay(d, true); e.stopPropagation();
  });
  // the key: a topic under the pointer lifts its days and lets the others fade
  const key = grid.querySelector(".activity-key");
  if (key) {
    const focus = (f) => { if (f) grid.dataset.focus = f; else delete grid.dataset.focus;
      for (const d of cells) d.classList.toggle("lit", !!f && d.dataset.f === f); };
    key.addEventListener("pointerover", (e) => { const li = e.target.closest("li[data-f]"); if (li) focus(li.dataset.f); });
    key.addEventListener("pointerleave", () => focus(grid.dataset.pin || null));
    key.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-f]"); if (!li) return;
      grid.dataset.pin = grid.dataset.pin === li.dataset.f ? "" : li.dataset.f; focus(grid.dataset.pin || null);
    });
    for (const li of key.querySelectorAll("li[data-f]")) { li.tabIndex = 0; li.addEventListener("focus", () => focus(li.dataset.f)); li.addEventListener("blur", () => focus(grid.dataset.pin || null)); }
  }
}

// the last five days of work, whatever their season, the newest named
function lately() {
  const byDay = new Map([...grids].reverse().flatMap((g) => [...g.querySelectorAll("i[data-f]")]).map((d) => [d.dataset.d, d]));
  const recent = [...byDay.keys()].sort().slice(-5).map((k) => byDay.get(k));
  if (!recent.length || !hero) return;
  const stack = document.createElement("span"); stack.className = "stack";
  for (const d of recent) {
    const b = document.createElement("i"); b.className = "l4"; b.style.cssText = d.style.cssText; b.innerHTML = glyph(d); b.title = d.dataset.t;
    stack.append(b);
  }
  const latest = recent[recent.length - 1];
  const label = document.createElement("span"); label.textContent = latest.dataset.t;
  const when = document.createElement("small"); when.textContent = short.format(at(latest.dataset.d));
  hero.append(stack, label, when); hero.hidden = false;
}

grids.forEach(wire);
lately();
document.addEventListener("click", () => { if (card?.dataset.pinned) { card.dataset.pinned = ""; card.hidden = true; } });

// their own part of the page, under the card, shut until the bubbles on the card are touched
export function daysSection(cardEl) {
  const block = document.querySelector(".seasons") || grids[0];
  if (!block) return;
  const days = document.createElement("section"); days.className = "days"; days.id = "days"; days.hidden = true;
  const h = /^H[1-6]$/.test(block.previousElementSibling?.tagName || "") ? block.previousElementSibling : null;
  let p = block.nextElementSibling; while (p && p.tagName !== "P") p = p.nextElementSibling;
  const head = document.createElement("header");
  if (h) head.append(h);
  if (p) head.append(p);
  days.append(head, block);
  cardEl.after(days);
  if (!hero) return;
  hero.setAttribute("role", "button"); hero.tabIndex = 0; hero.setAttribute("aria-controls", "days"); hero.setAttribute("aria-expanded", "false");
  hero.title = h?.textContent.trim() || "";
  hero.insertAdjacentHTML("beforeend", `<svg class="caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`);
  const toggle = () => {
    const open = days.hidden;
    days.hidden = !open; hero.setAttribute("aria-expanded", String(open)); hero.classList.toggle("open", open);
    if (open) {
      grids[0].classList.add("awake");
      requestAnimationFrame(() => days.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }));
    }
  };
  hero.addEventListener("click", toggle);
  hero.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
}
