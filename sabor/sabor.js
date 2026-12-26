// The sabor theme's page: one Form, four styles, each light or dark. Paper and Riso draw it (a print of the scene,
// and the same print in two inks); Sanctum and Ink model it (glazed porcelain, and the model cel-shaded with ink
// lines). The page's markup is the Form: the head (figure.head), the places it holds ([data-places] li, reached
// only through the head), the card's special places (Work, which links nowhere, and Social, which holds the
// links), its small lines ([data-card] lists) and the days (the activity grid, opened by the bubbles on the card).
// The scene (assets/<scene>/scene.json) says where each place stands in the head's rooms. No style adds a word
// of its own.

import { daysSection } from "./days.js?v=5fd794b6b1";
import { addAgenda } from "./agenda.js?v=25956f4fc3";

const root = document.documentElement;
const ROOT = new URL(".", import.meta.url);            // …/sabor/
const SITE = new URL("../", ROOT);                      // the site's root
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lang = (root.lang || "en").toLowerCase();
const L = (map) => map[lang.split("-")[0]] ?? map.en;

// ------------------------------------------------------------------ the theme's few words, in the page's language
const motto = L({
  en: "One thing, many styles.", pt: "Uma coisa, muitos estilos.", es: "Una cosa, muchos estilos.",
  fr: "Une chose, plusieurs styles.", de: "Ein Ding, viele Stile.", it: "Una cosa, molti stili.",
  nl: "Eén ding, veel stijlen.", pl: "Jedna rzecz, wiele stylów.", ru: "Одна вещь, много стилей.",
  uk: "Одна річ, багато стилів.", tr: "Tek şey, birçok üslup.", ar: "شيء واحد، أساليب كثيرة.",
  hi: "एक चीज़, कई शैलियाँ।", zh: "一样东西，许多风格。", ja: "ひとつのもの、たくさんの様式。", ko: "하나의 것, 여러 스타일.",
});
const WORDS = {
  style: L({ en: "Style", pt: "Estilo", es: "Estilo", fr: "Style", de: "Stil", it: "Stile", nl: "Stijl", pl: "Styl", ru: "Стиль",
    uk: "Стиль", tr: "Üslup", ar: "الأسلوب", hi: "शैली", zh: "风格", ja: "様式", ko: "스타일" }),
  light: L({ en: "Light", pt: "Claro", es: "Claro", fr: "Clair", de: "Hell", it: "Chiaro", nl: "Licht", pl: "Jasny", ru: "Светлый",
    uk: "Світлий", tr: "Açık", ar: "فاتح", hi: "हल्का", zh: "浅色", ja: "ライト", ko: "밝게" }),
  dark: L({ en: "Dark", pt: "Escuro", es: "Oscuro", fr: "Sombre", de: "Dunkel", it: "Scuro", nl: "Donker", pl: "Ciemny", ru: "Тёмный",
    uk: "Темний", tr: "Koyu", ar: "داكن", hi: "गहरा", zh: "深色", ja: "ダーク", ko: "어둡게" }),
  auto: L({ en: "Auto", pt: "Auto", es: "Auto", fr: "Auto", de: "Auto", it: "Auto", nl: "Auto", pl: "Auto", ru: "Авто",
    uk: "Авто", tr: "Otomatik", ar: "تلقائي", hi: "स्वतः", zh: "自动", ja: "自動", ko: "자동" }),
  design: L({ en: "Design", pt: "Design", es: "Diseño", fr: "Design", de: "Design", it: "Design", nl: "Ontwerp", pl: "Wygląd",
    ru: "Оформление", uk: "Оформлення", tr: "Tasarım", ar: "التصميم", hi: "डिज़ाइन", zh: "设计", ja: "デザイン", ko: "디자인" }),
  hint: L({ en: "Drag the clouds · touch a room", pt: "Arraste as nuvens · toque num quarto", es: "Arrastra las nubes · toca una sala",
    fr: "Déplacez les nuages · touchez une pièce", de: "Wolken ziehen · einen Raum berühren", it: "Trascina le nuvole · tocca una stanza",
    nl: "Sleep de wolken · raak een kamer aan", pl: "Przeciągaj chmury · dotknij pokoju", ru: "Двигайте облака · коснитесь комнаты",
    uk: "Рухайте хмарки · торкніться кімнати", tr: "Bulutları sürükle · bir odaya dokun", ar: "حرّك الغيوم · المس غرفة",
    hi: "बादलों को खींचें · किसी कमरे को छुएँ", zh: "拖动云朵 · 轻触一个房间", ja: "雲をドラッグ · 部屋に触れる", ko: "구름을 끌어보세요 · 방을 누르세요" }),
  close: L({ en: "Close", pt: "Fechar", es: "Cerrar", fr: "Fermer", de: "Schließen", it: "Chiudi", nl: "Sluiten", pl: "Zamknij", ru: "Закрыть",
    uk: "Закрити", tr: "Kapat", ar: "إغلاق", hi: "बंद करें", zh: "关闭", ja: "閉じる", ko: "닫기" }),
  agenda: L({ en: "Agenda & Calls", pt: "Agenda e Chamadas", es: "Agenda y Llamadas", fr: "Agenda et Appels", de: "Agenda & Anrufe", it: "Agenda e Chiamate",
    nl: "Agenda & Bellen", pl: "Agenda i Rozmowy", ru: "Расписание", uk: "Розклад", tr: "Ajanda", ar: "الجدول والمكالمات", hi: "एजेंडा और कॉल", zh: "日程与通话", ja: "予定と通話", ko: "일정 및 통화" }),
  bookCall: L({ en: "Schedule a call", pt: "Agendar uma chamada", es: "Agendar una llamada", fr: "Planifier un appel", de: "Gespräch vereinbaren", it: "Prenota una chiamata",
    nl: "Gesprek plannen", pl: "Umów rozmowę", ru: "Запланировать звонок", uk: "Запланувати дзвінок", tr: "Görüşme planla", ar: "جدولة مكالمة", hi: "कॉल शेड्यूल करें", zh: "预约通话", ja: "通話を予約", ko: "통화 예약" }),
  protoBadge: L({ en: "Monolito Calls · Prototype", pt: "Monolito Calls · Protótipo", es: "Monolito Calls · Prototipo", fr: "Monolito Calls · Prototype",
    de: "Monolito Calls · Prototyp", it: "Monolito Calls · Prototipo", nl: "Monolito Calls · Prototype", pl: "Monolito Calls · Prototyp", ru: "Monolito Calls · Прототип",
    uk: "Monolito Calls · Прототип", tr: "Monolito Calls · Prototip", ar: "Monolito Calls · نموذج أولي", hi: "Monolito Calls · प्रोटोटाइप", zh: "Monolito Calls · 原型", ja: "Monolito Calls · プロトタイプ", ko: "Monolito Calls · 프로토타입" }),
  openSlots: L({ en: "Open hours", pt: "Horários abertos", es: "Horarios disponibles", fr: "Créneaux ouverts", de: "Offene Zeiten", it: "Orari aperti",
    nl: "Open uren", pl: "Wolne godziny", ru: "Свободные часы", uk: "Вільні години", tr: "Açık saatler", ar: "الأوقات المتاحة", hi: "उपलब्ध समय", zh: "开放时段", ja: "空き時間", ko: "가능 시간" }),
  upcoming: L({ en: "Upcoming", pt: "Próximos", es: "Próximos", fr: "À venir", de: "Demnächst", it: "In arrivo",
    nl: "Binnenkort", pl: "Nadchodzące", ru: "Скоро", uk: "Незабаром", tr: "Yaklaşan", ar: "القادم", hi: "आगामी", zh: "近期日程", ja: "今後の予定", ko: "예정" }),
  prepareCall: L({ en: "Prepare call request", pt: "Preparar pedido de chamada", es: "Preparar solicitud", fr: "Préparer la demande", de: "Anfrage vorbereiten", it: "Prepara richiesta",
    nl: "Verzoek maken", pl: "Przygotuj prośbę", ru: "Создать запрос", uk: "Створити запит", tr: "İstek hazırla", ar: "تحضير الطلب", hi: "अनुरोध तैयार करें", zh: "生成预约请求", ja: "予約リクエストを作成", ko: "요청 생성" }),
  copied: L({ en: "Copied", pt: "Copiado", es: "Copiado", fr: "Copié", de: "Kopiert", it: "Copiato",
    nl: "Gekopieerd", pl: "Skopiowano", ru: "Скопировано", uk: "Скопійовано", tr: "Kopyalandı", ar: "تم النسخ", hi: "कॉपी किया गया", zh: "已复制", ja: "コピーしました", ko: "복사됨" }),
};
const m = document.querySelector("[data-motto]"); if (m) m.textContent = motto;
for (const w of document.querySelectorAll("[data-word]")) w.textContent = WORDS[w.dataset.word] || w.textContent;

// the bar's menus (language, design): one open at a time, closed by a click elsewhere or Escape
const menus = () => document.querySelectorAll("details.language-menu[open], details.design-menu[open]");
document.addEventListener("click", (e) => menus().forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
addEventListener("keydown", (e) => { if (e.key === "Escape") menus().forEach((d) => { d.open = false; d.querySelector("summary")?.focus(); }); });
for (const d of document.querySelectorAll("details.language-menu, details.design-menu"))
  d.addEventListener("toggle", () => { if (d.open) menus().forEach((o) => { if (o !== d) o.open = false; }); });

// ------------------------------------------------------------------ the design: a style and a mode
const STYLES = { paper: "2d", riso: "2d", sanctum: "3d", ink: "3d" };
const NAMES = { paper: "Paper", riso: "Riso", sanctum: "Sanctum", ink: "Ink" };
const menu = document.querySelector("details.design-menu");
let style = STYLES[root.dataset.style] ? root.dataset.style : "paper";
let pref = root.dataset.pref || "auto";
const dark = matchMedia("(prefers-color-scheme: dark)");
const modeOf = (p) => (p === "auto" ? (dark.matches ? "dark" : "light") : p);
function markMenu() {
  if (!menu) return;
  menu.querySelector(".design-name").textContent = NAMES[style];
  menu.querySelector("summary").setAttribute("aria-label", `${WORDS.design}: ${NAMES[style]}, ${WORDS[modeOf(pref)]}`);
  for (const b of menu.querySelectorAll("[data-style]")) b.setAttribute("aria-checked", String(b.dataset.style === style));
  for (const b of menu.querySelectorAll("[data-mode]")) b.setAttribute("aria-checked", String(b.dataset.mode === pref));
  // each style's chip shows its colours in the mode in use
  for (const b of menu.querySelectorAll(".design-styles [data-style]")) b.querySelector(".chip").className = `chip look-${b.dataset.style}-${root.dataset.mode}`;
}
markMenu();

const figure = document.querySelector("figure.head[data-scene]");
let scene = null, engine = null, enginePromise = null, plate = null, busy = false;
const webgl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();

// the card's two special places draw their own icons (they are not links): a folder with a paper and a brick in it,
// and a ring of friends
const FOLDER = `<svg viewBox="0 0 76 64" aria-hidden="true"><path class="f-back" d="M6 11a5 5 0 0 1 5-5h14a5 5 0 0 1 4 2l3 4h30a5 5 0 0 1 5 5v33a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z"/>
  <g class="f-paper"><rect x="14" y="10" width="48" height="36" rx="3"/><path d="M21 19h22M21 25h30M21 31h16"/><g class="f-brick"><rect x="43" y="30" width="10" height="5" rx="1"/><rect x="48" y="35" width="10" height="5" rx="1"/></g></g>
  <path class="f-front" d="M4 24a5 5 0 0 1 5-5h58a5 5 0 0 1 5 5l-3 29a5 5 0 0 1-5 4.5H12a5 5 0 0 1-5-4.5z"/><path class="f-shine" d="M12 25h52"/><circle class="f-clip" cx="38" cy="26" r="2.4"/></svg>`;
const SOCIAL = `<svg viewBox="0 0 76 64" aria-hidden="true"><path class="s-ring" d="M38 12a22 22 0 1 1-.1 0z"/><circle class="s-a" cx="38" cy="12" r="7"/><circle class="s-b" cx="16" cy="44" r="7"/><circle class="s-c" cx="60" cy="44" r="7"/><circle class="s-d" cx="38" cy="34" r="4"/></svg>`;

// the head on the card: its drawing, the frame the model is drawn in, the door into the head
if (figure) {
  root.classList.add("has-head");
  const base = new URL(`assets/${figure.dataset.scene}/`, SITE);
  scene = fetch(new URL("scene.json", base), { cache: "no-cache" }).then((r) => r.json()).then((s) => ({ ...s, base }));
  const frame = document.createElement("button");
  frame.type = "button"; frame.className = "head-frame";
  frame.setAttribute("aria-label", figure.querySelector("figcaption")?.textContent || "Open");
  const img = document.createElement("img");
  img.className = "art"; img.alt = ""; img.decoding = "async";
  scene.then((s) => { img.src = new URL(s.head.art, s.base).href; new Image().src = new URL(s.head.art_open, s.base).href; });
  frame.append(img);
  figure.prepend(frame);
  frame.addEventListener("click", () => openPlate());
  frame.addEventListener("pointerenter", () => engine?.peek(true));
  frame.addEventListener("pointerleave", () => engine?.peek(false));
  // the card: the page's first lines and the head, side by side. Under them two special places, Work (a folder,
  // no link: only what is being done) and Social (the links), then the small lines. The places of the head
  // (Monolito, Post Linux, the blog) have no link out here: only the head leads to them.
  const main = document.querySelector("main");
  const cardEl = document.createElement("section"); cardEl.className = "card";
  const info = document.createElement("div"); info.className = "card-info";
  for (const el of [...main.children]) { if (el === figure) break; info.append(el); }
  const links = document.querySelector(".bar .links");
  const work = document.querySelector("[data-card='work']"), social = document.querySelector("[data-card='social']");
  const spots = document.createElement("div"); spots.className = "card-places";
  const tile = (kind, title, icon) => {
    const t = document.createElement("div"); t.className = `place ${kind}`;
    const ic = document.createElement("span"); ic.className = "place-icon"; ic.innerHTML = icon;
    const body = document.createElement("div"); body.className = "place-body";
    const h = document.createElement("small"); h.textContent = title; body.append(h);
    t.append(ic, body); spots.append(t); return body;
  };
  if (work) {
    const body = tile("work", headingOf(work), FOLDER);
    const w = document.createElement("b"); w.textContent = work.textContent.trim(); body.append(w);
  }
  if (links && social) tile("social", headingOf(social), SOCIAL).append(links);
  else if (links) info.append(links);
  if (spots.children.length) info.append(spots);
  const fine = document.createElement("dl"); fine.className = "card-fine";
  for (const ul of document.querySelectorAll("ul[data-card]")) {
    const dt = document.createElement("dt"); dt.textContent = headingOf(ul);
    const dd = document.createElement("dd");
    for (const a of ul.querySelectorAll("a")) {
      const l = document.createElement("a"); l.href = a.href; l.rel = "noopener";
      const t = a.querySelector(".row-title")?.textContent || a.textContent;
      const sub = a.querySelector(".row-subtitle")?.textContent || "";
      l.title = sub ? `${t} · ${sub}` : t;
      l.innerHTML = `<span></span><small></small>`;
      l.firstChild.textContent = t; l.lastChild.textContent = a.querySelector(".suffix")?.textContent || new URL(a.href).host;
      dd.append(l);
    }
    fine.append(dt, dd);
  }
  if (fine.children.length) info.append(fine);
  cardEl.append(figure, info);
  main.prepend(cardEl);
  daysSection(cardEl);
  addAgenda({ cardEl, info, words: WORDS, site: SITE, lang, reduced });
  // a card in depth: it leans toward the pointer
  if (!reduced) cardEl.addEventListener("pointermove", (e) => {
    const r = cardEl.getBoundingClientRect();
    cardEl.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -2.4 + "deg");
    cardEl.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 3.2 + "deg");
  });
  cardEl.addEventListener("pointerleave", () => { cardEl.style.setProperty("--rx", "0deg"); cardEl.style.setProperty("--ry", "0deg"); });
}

function headingOf(el) {
  let n = el.previousElementSibling;
  while (n && !/^H[1-6]$/.test(n.tagName)) n = n.previousElementSibling;
  return n ? n.textContent.trim() : "";
}

const frameRect = () => {
  const f = figure?.querySelector(".head-frame");
  const r = f ? f.getBoundingClientRect() : { x: innerWidth / 2 - 150, y: 100, width: 300, height: 375 };
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};

function getEngine() {
  if (!enginePromise) enginePromise = Promise.all([scene, import("./sanctum.js?v=41929bb528")]).then(([s, mod]) =>
    mod.create({ base: s.base, scene: s, draco: new URL("draco/", ROOT).href, frameOf: frameRect, reduced }))
    .then((e) => (engine = e));
  return enginePromise;
}

// the tide: the new look's sky, spreading from the menu (or the head) out
function wash(to, mode, ms, from) {
  const w = document.createElement("div"); w.className = `wash look-${to}-${mode}`;
  const r = from || (() => { const b = (menu?.querySelector("summary") || document.body).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })();
  const cx = r.x + r.w / 2, cy = r.y + r.h * .45;
  document.body.append(w);
  w.animate([{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(150vmax at ${cx}px ${cy}px)` }],
    { duration: reduced ? 1 : ms, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
  return new Promise((ok) => setTimeout(() => ok(w), reduced ? 1 : ms));
}
const relook = () => requestAnimationFrame(() => engine?.setLook());

async function setDesign(toStyle = style, toPref = pref, animate = true) {
  const toMode = modeOf(toPref);
  if (busy || (toStyle === style && toMode === root.dataset.mode && toPref === pref) || !STYLES[toStyle]) return;
  busy = true;
  try { localStorage.setItem("sabor-style", toStyle); localStorage.setItem("sabor-mode", toPref); } catch {}
  const from = STYLES[style], kind = STYLES[toStyle];
  const apply = () => { root.dataset.style = toStyle; root.dataset.mode = toMode; root.dataset.pref = toPref; relook(); };
  pref = toPref;
  try {
    if (kind === "3d" && from === "2d" && figure && webgl) {
      if (plate) await closePlate();
      const e = await getEngine();
      e.resume(); e.state.alpha = 1; e.state.ink = 1;
      const w = animate ? wash(toStyle, toMode, 1200) : null;
      setTimeout(() => { apply(); root.classList.add("model-ready"); e.fromInk(animate ? 1300 : 0); }, animate ? 450 : 0);
      if (w) (await w).remove(); else apply();
    } else if (kind === "2d" && from === "3d" && engine) {
      if (plate) await closePlate();
      root.classList.remove("model-ready");               // the drawing comes back under the model
      await engine.toInk(animate ? 800 : 0);
      const w = animate ? wash(toStyle, toMode, 900) : null;
      if (w) { setTimeout(apply, 450); (await w).remove(); }
      apply();
      engine.pause();
    } else {
      const w = animate ? wash(toStyle, toMode, 900) : null;
      if (w) { setTimeout(apply, 450); (await w).remove(); }
      apply();
    }
    style = toStyle;
  } finally { busy = false; markMenu(); }
}
menu?.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-style], button[data-mode]"); if (!b) return;
  if (b.dataset.style) setDesign(b.dataset.style, pref); else setDesign(style, b.dataset.mode);
});
dark.addEventListener("change", () => { if (pref === "auto") { root.dataset.mode = modeOf("auto"); relook(); markMenu(); } });
// a reader who left in 3D comes back in 3D, the model drawn straight away
if (STYLES[style] === "3d") {
  if (figure && webgl) { const s = style; style = "paper"; root.dataset.style = s; requestAnimationFrame(() => { busy = false; setDesign(s, pref, false); }); }
}

// ------------------------------------------------------------------ the open head: its places, touchable
// Each place is a thing in the model (Sanctum, Ink) or in the print (Paper, Riso); its label floats beside it and
// is the link. Paper projects the places through the drawing's camera; the 3D styles ask the model.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
function project2d(c, p, rect) {
  const e = c.position, t = c.target;
  const f = norm(sub(t, e)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const d = sub(p, e), x = dot(d, r), y = dot(d, u), z = dot(d, f);
  const k = 1 / Math.tan((c.fov * Math.PI) / 360);
  return { x: rect.x + rect.w / 2 + (x / z) * k * rect.h / 2, y: rect.y + rect.h / 2 - (y / z) * k * rect.h / 2 };
}
// the open stage: a square in the middle of the window, a little wider than a phone's (sanctum.js keeps the same one)
function stageFrame() {
  const W = innerWidth, H = innerHeight, narrow = W < 760, top = narrow ? 56 : 0, foot = narrow ? 96 : 40;
  const s = Math.min(W * (narrow ? 1.24 : 1), H - top - foot);
  return { x: (W - s) / 2, y: top + (H - top - foot - s) / 2, w: s, h: s };
}
const closeIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

function tags(S) {
  const out = [];
  for (const li of document.querySelectorAll("[data-places] li[data-place]")) {
    const a = li.querySelector("a"), id = li.dataset.place, it = S.items?.[id];
    if (!a || !it) continue;
    const el = document.createElement("a");
    el.className = "tag"; el.href = a.href; el.target = "_blank"; el.rel = "noopener noreferrer";
    el.dataset.id = id; el.style.setProperty("--h", it.hue ?? 40);
    el.innerHTML = `<b></b><small></small><span></span>`;
    el.querySelector("b").textContent = li.querySelector(".row-title")?.textContent || "";
    el.querySelector("small").textContent = li.querySelector(".suffix")?.textContent || "";
    el.querySelector("span").textContent = li.querySelector(".row-subtitle")?.textContent || "";
    out.push({ id, el, it });
  }
  return out.sort((a, b) => a.it.at[0] - b.it.at[0]);          // as the rooms stand, from the left
}

async function openPlate() {
  if (plate || !scene || busy) return;
  const S = await scene;
  const three = STYLES[style] === "3d" && engine;
  const el = document.createElement("div");
  el.className = "plate"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", figure.querySelector("figcaption")?.textContent || "");
  el.innerHTML = `<div class="plate-stage"></div><div class="tags"></div>
    <div class="plate-bar"><span class="plate-name"></span><span class="plate-hint"></span><button type="button" class="plate-close">${closeIcon}</button></div>`;
  el.querySelector(".plate-name").textContent = document.querySelector(".card h1")?.firstChild?.textContent.trim() || "";
  el.querySelector(".plate-hint").textContent = WORDS.hint;
  el.querySelector(".plate-close").setAttribute("aria-label", WORDS.close);
  document.body.append(el);
  const stageEl = el.querySelector(".plate-stage"), box = el.querySelector(".tags");
  const items = tags(S);
  items.forEach((it, i) => { it.el.style.setProperty("--i", i); box.append(it.el); });
  plate = { el, items };
  root.classList.add("plate-open");
  requestAnimationFrame(() => el.classList.add("in"));
  // the rooms are a hand's width apart and the labels wider: each stands off its room by the scene's `label` (in
  // heights of the stage), clear of its neighbours, on a thread. On a phone they are a row under the head (style.css).
  const putTags = (ends) => {
    const size = stageFrame().h, mid = Math.floor(items.length / 2);
    const at = items.map(({ el, it }, i) => ends[i] && { el, end: ends[i], half: el.offsetWidth / 2, x: ends[i].x + it.label[0] * size, y: ends[i].y + it.label[1] * size });
    for (let i = mid - 1; i >= 0; i--) if (at[i] && at[i + 1]) at[i].x = Math.min(at[i].x, at[i + 1].x - at[i + 1].half - at[i].half - 8);
    for (let i = mid + 1; i < at.length; i++) if (at[i] && at[i - 1]) at[i].x = Math.max(at[i].x, at[i - 1].x + at[i - 1].half + at[i].half + 8);
    for (const t of at) {
      if (!t) continue;
      const x = Math.min(Math.max(t.x, t.half + 10), innerWidth - t.half - 10), dx = t.end.x - x, dy = t.end.y - t.y;
      t.el.style.transform = `translate(${x.toFixed(1)}px, ${t.y.toFixed(1)}px)`;
      t.el.style.setProperty("--thread", Math.hypot(dx, dy).toFixed(1) + "px");
      t.el.style.setProperty("--lean", Math.atan2(-dx, dy).toFixed(3) + "rad");
    }
  };
  const go = (href) => { window.open(href, "_blank", "noopener,noreferrer"); };
  if (three) {
    engine.expand();
    engine.onFrame(() => {
      if (!plate) return;
      const ends = items.map((it) => engine.project(it.id));
      putTags(ends);
      items.forEach((it, i) => {
        if (!ends[i]) return;
        it.el.style.setProperty("--shown", ends[i].shown > .6 ? 1 : 0);
        it.el.classList.toggle("hot", engine.hot === it.id);
        it.el.classList.toggle("behind", ends[i].front < -.2);
      });
    });
    engine.onActivate((id) => { const it = items.find((x) => x.id === id); if (it) go(it.el.href); });
    for (const it of items) {
      it.el.addEventListener("pointerenter", () => { engine.pin(it.id); engine.nudge(it.id); });
      it.el.addEventListener("pointerleave", () => engine.pin(null));
      it.el.addEventListener("focus", () => engine.pin(it.id));
      it.el.addEventListener("blur", () => engine.pin(null));
    }
  } else {
    // the print: the open drawing, each place a spot to touch, its label above it
    const img = document.createElement("img"); img.className = "plate-art"; img.alt = "";
    img.src = new URL(S.head.art_open, S.base).href; stageEl.append(img);
    const spots = items.map((it) => {
      const a = document.createElement("a"); a.className = "spot"; a.href = it.el.href; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.tabIndex = -1; a.setAttribute("aria-hidden", "true");
      a.style.setProperty("--h", it.it.hue ?? 40);
      a.addEventListener("pointerenter", () => it.el.classList.add("hot")); a.addEventListener("pointerleave", () => it.el.classList.remove("hot"));
      it.el.addEventListener("pointerenter", () => a.classList.add("hot")); it.el.addEventListener("pointerleave", () => a.classList.remove("hot"));
      stageEl.append(a); return a;
    });
    const place2d = () => {
      const r = stageFrame();
      Object.assign(img.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
      // the places stand on the stage (tilted as the hat was), and the print is drawn with the head bowed
      const tip = (p, at, deg) => {
        const t = (deg * Math.PI) / 180, y = p[1], z = p[2];
        return [at[0] + p[0], at[1] + y * Math.cos(t) - z * Math.sin(t), at[2] + y * Math.sin(t) + z * Math.cos(t)];
      };
      const bowed = (p) => tip(sub(tip(p, S.stage.at, S.stage.tilt), S.bow.pivot), S.bow.pivot, S.bow.deg);
      putTags(items.map(({ it }) => project2d(S.open, bowed([it.at[0], ...S.stage.tie]), r)));
      items.forEach(({ el, it }, i) => {
        const c = project2d(S.open, bowed([it.at[0], it.at[1] + .1, it.at[2]]), r), top = project2d(S.open, bowed([it.at[0], it.at[1] + .24, it.at[2]]), r);
        const rr = Math.max(Math.abs(top.y - c.y) * 1.15, 22);
        el.style.setProperty("--shown", 1);
        Object.assign(spots[i].style, { left: c.x - rr + "px", top: c.y - rr + "px", width: rr * 2 + "px", height: rr * 2 + "px" });
      });
    };
    requestAnimationFrame(place2d);
    plate.onResize = place2d; addEventListener("resize", place2d);
    stageEl.addEventListener("click", (e) => { if (e.target === stageEl || e.target === img) closePlate(); });
  }
  el.querySelector(".plate-close").addEventListener("click", () => closePlate());
  plate.onKey = (e) => { if (e.key === "Escape") closePlate(); };
  addEventListener("keydown", plate.onKey);
  el.querySelector(".plate-close").focus({ preventScroll: true });
}

async function closePlate() {
  if (!plate) return;
  const p = plate;
  p.el.classList.remove("in"); p.el.classList.add("out");
  removeEventListener("keydown", p.onKey);
  if (p.onResize) removeEventListener("resize", p.onResize);
  if (engine && STYLES[style] === "3d") {
    engine.onFrame(null); engine.onActivate(null); engine.pin(null);
    await engine.collapse();
  } else await new Promise((r) => setTimeout(r, reduced ? 1 : 420));
  plate = null;
  p.el.remove(); root.classList.remove("plate-open");
  figure?.querySelector(".head-frame")?.focus({ preventScroll: true });
}
// coming back from a place (the browser's back button), the page is whole again
addEventListener("pageshow", (e) => { if (e.persisted && plate) { plate.el.remove(); plate = null; root.classList.remove("plate-open"); engine?.collapse(0); } });

// widget cards (like About me on a blog) lean toward the pointer the way the main card does
if (!reduced) {
  for (const w of document.querySelectorAll(".about-widget")) {
    w.addEventListener("pointermove", (e) => {
      const r = w.getBoundingClientRect();
      w.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -3 + "deg");
      w.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 4 + "deg");
    });
    w.addEventListener("pointerleave", () => { w.style.setProperty("--rx", "0deg"); w.style.setProperty("--ry", "0deg"); });
  }
}
