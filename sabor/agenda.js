// The public agenda and the call request (a prototype of Monolito Calls), opened from the card. Only on a site with
// an agenda.json beside its pages; Calendar writes that file.

import { FORM } from "./agenda-words.js?v=3c5b62bc21";

export function addAgenda({ cardEl, info, words, site, lang, reduced }) {
  const short = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" });
  const at = (s) => new Date(s + "T12:00");
  const say = Object.fromEntries(Object.entries(FORM).map(([k, v]) => [k, v[lang.split("-")[0]] ?? v.en]));
  // "Tue" as the page's language writes it (January 4 2026 was a Sunday)
  const dayName = (d) => {
    const i = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(String(d).slice(0, 3).toLowerCase());
    return i < 0 ? d : new Intl.DateTimeFormat(lang, { weekday: "short" }).format(new Date(2026, 0, 4 + i));
  };
  const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // public agenda & Monolito Calls prototype booking drawer (loaded when agenda.json is present)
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
      const slotsHtml = (data.availability || []).map((av) =>
        `<li class="ag-slot"><b>${esc(dayName(av.weekday))} · ${esc(av.start)}–${esc(av.end)}</b><small>${esc(av.label)}</small></li>`
      ).join("");
      const now = new Date(), today = day(now), tomorrow = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
      panel.innerHTML = `
        <header class="ag-head">
          <div><h2>${esc(words.agenda)}</h2><p>${esc(data.timezone || "America/Sao_Paulo (UTC-3)")}</p></div>
          <span class="ag-badge">${esc(words.protoBadge)}</span>
        </header>
        <div class="ag-grid">
          <div class="ag-col">
            ${itemsHtml && `<h3>${esc(words.upcoming)}</h3><ul class="ag-list">${itemsHtml}</ul>`}
            <h3>${esc(words.openSlots)}</h3>
            <ul class="ag-slots">${slotsHtml}</ul>
          </div>
          <form class="ag-form">
            <h3>${esc(words.bookCall)}</h3>
            <p class="ag-proto-note">${esc(say.about)}</p>
            <div class="ag-topics" role="radiogroup">
              <button type="button" class="ag-topic on" data-topic="Research">${esc(say.research)}</button>
              <button type="button" class="ag-topic" data-topic="Monolito">Monolito</button>
              <button type="button" class="ag-topic" data-topic="Quick Chat">${esc(say.chat)}</button>
            </div>
            <div class="ag-row">
              <input name="guest" type="text" placeholder="${esc(say.name)}" aria-label="${esc(say.name)}" required autocomplete="name">
              <input name="contact" type="text" placeholder="${esc(say.contact)}" aria-label="${esc(say.contact)}">
            </div>
            <div class="ag-row">
              <input name="date" type="date" value="${tomorrow}" min="${today}" aria-label="${esc(say.day)}" required>
              <select name="time" aria-label="${esc(say.time)}">
                <option value="14:00">14:00 (UTC-3)</option>
                <option value="15:00" selected>15:00 (UTC-3)</option>
                <option value="16:00">16:00 (UTC-3)</option>
                <option value="10:30">10:30 (UTC-3)</option>
              </select>
            </div>
            <input name="note" type="text" placeholder="${esc(say.note)}" aria-label="${esc(say.note)}">
            <button type="submit" class="ag-submit">${esc(words.prepareCall)}</button>
            <div class="ag-result" hidden>
              <code class="ag-token"></code>
              <div class="ag-actions">
                <a class="ag-native" href="#">${esc(say.open)}</a>
                <button type="button" class="ag-copy">${esc(say.copy)}</button>
              </div>
            </div>
          </form>
        </div>`;
      const anchor = document.querySelector("#days") || cardEl;
      anchor.after(panel);

      let chosenTopic = "Research";
      panel.querySelectorAll(".ag-topic").forEach((b) => b.addEventListener("click", () => {
        panel.querySelectorAll(".ag-topic").forEach((o) => o.classList.remove("on"));
        b.classList.add("on"); chosenTopic = b.dataset.topic;
      }));
      const form = panel.querySelector(".ag-form");
      const resBox = panel.querySelector(".ag-result");
      const tokEl = panel.querySelector(".ag-token");
      const nativeLink = panel.querySelector(".ag-native");
      const copyBtn = panel.querySelector(".ag-copy");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const params = new URLSearchParams({
          guest: String(fd.get("guest") || "").trim(),
          contact: String(fd.get("contact") || "").trim(),
          date: String(fd.get("date") || "").trim(),
          time: String(fd.get("time") || "").trim(),
          topic: chosenTopic,
          note: String(fd.get("note") || "").trim(),
        });
        const uri = `monolito-call://book?${params.toString()}`;
        tokEl.textContent = uri;
        nativeLink.href = uri;
        resBox.hidden = false;
      });
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(tokEl.textContent || "");
          copyBtn.textContent = words.copied;
          setTimeout(() => { copyBtn.textContent = say.copy; }, 1800);
        } catch {}
      });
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
