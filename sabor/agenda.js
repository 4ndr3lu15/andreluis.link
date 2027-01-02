// The public agenda, opened from the card, and the door to a call: postlinux.com, where the people who were invited sign
// in and see the free hours. Only on a site with an agenda.json beside its pages; Calendar writes that file.

import { INVITED } from "./agenda-words.js?v=11621fb705";

export function addAgenda({ cardEl, info, words, site, lang, reduced }) {
  const short = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" });
  const at = (s) => new Date(s + "T12:00");
  const invited = INVITED[lang.split("-")[0]] ?? INVITED.en;
  fetch(new URL("agenda.json", site))
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;
      const lately = info.querySelector("[data-lately]");
      const barRow = document.createElement("div"); barRow.className = "hero-pills";
      if (lately) { lately.before(barRow); barRow.append(lately); } else info.prepend(barRow);
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "agenda-pill"; btn.setAttribute("aria-controls", "agenda"); btn.setAttribute("aria-expanded", "false");
      btn.innerHTML = `<span class="agenda-dot" aria-hidden="true"></span><span></span><svg class="caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
      btn.querySelector("span:nth-child(2)").textContent = words.agenda;
      barRow.append(btn);

      const panel = document.createElement("section"); panel.className = "agenda-panel"; panel.id = "agenda"; panel.hidden = true;
      const itemsHtml = (data.items || []).map((it) => {
        const dStr = it.date ? short.format(at(it.date)) : "";
        return `<li class="ag-item"><i class="ag-orb" style="--c:${it.color || "#ea8c2c"}"></i><div><b>${esc(it.title)}</b><small>${esc(dStr)}${it.time ? " · " + esc(it.time) : ""}${it.detail ? " — " + esc(it.detail) : ""}</small></div></li>`;
      }).join("");
      panel.innerHTML = `
        <header class="ag-head"><h2>${esc(words.agenda)}</h2></header>
        <div class="ag-grid${itemsHtml ? "" : " one"}">
          ${itemsHtml && `<div class="ag-col"><h3>${esc(words.upcoming)}</h3><ul class="ag-list">${itemsHtml}</ul></div>`}
          <div class="ag-door">
            <h3>${esc(words.bookCall)}</h3>
            <p>${esc(invited)}</p>
            <a class="ag-go" href="https://postlinux.com/#ligar">${esc(words.bookCall)}</a>
          </div>
        </div>`;
      const anchor = document.querySelector("#days") || cardEl;
      anchor.after(panel);

      const toggleAgenda = () => {
        const open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        btn.classList.toggle("open", open);
        if (open) requestAnimationFrame(() => panel.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }));
      };
      btn.addEventListener("click", toggleAgenda);
    })
    .catch(() => {});
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
