// Two languages, the island, the pictures you can press, and a film. Without this file the page still reads whole.
import { neighbourhood } from './scene.js?v=5e89a22943';

const PT = {
  skip: 'Ir para os jogos', studio: 'Estúdio', tag: 'Pequenos mundos, feitos à mão.', see: 'Ver os jogos',
  night: 'Fazer anoitecer', day: 'Fazer amanhecer', hint: 'Gire a ilha. Aperte os prédios.',
  island: 'Um pequeno bairro de prédios brancos e coloridos em uma ilha, no meio de um mar turquesa',
  large: 'Ver em tamanho grande', play: 'Ver o filme', pause: 'Pausar o filme', film: 'Filme de Sisifus, sem som',
  picture: 'Imagem', before: 'Anterior', after: 'Próxima', close: 'Fechar',
  agi1: 'Dois robôs acordam em um mundo vazio. Você o segura nas mãos, gira, e aos poucos ele ganha vida. Depois, o próximo.',
  a1: 'Um mundo inteiro', a1s: 'Cave, plante, dê a ele ar e chuva. Não há relógio, e nada se perde por esperar.',
  a2: 'O ninho', a2s: 'Os robôs são feitos aqui, um de cada vez, no chão do próprio planeta.',
  a4: 'O caderno de campo', a4s: 'Traga os animais, um elo da cadeia alimentar de cada vez. O caderno lembra quem come quem.',
  a3: '384 estrelas', a3s: 'Quando um mundo puder viver sem você, mande uma nave para outro. Quase nenhum foi visitado.',
  a5: 'Um buraco negro', a5s: 'Dá para construir em volta deste também.',
  a6: 'Um mundo vazio', a6s: 'É assim que cada um começa.',
  agi3: 'Um jogador, controle ou teclado. Em breve no itch.io, para Linux e Windows.',
  sis1: 'Uma pedra, uma onda de basalto sem fim e quatro caminhos de volta, sob um eclipse que nunca termina.',
  s1: 'A subida', s1s: 'Empurre a pedra por um dos lados da montanha. O filme é mudo enquanto a música é composta.',
  s3: 'O sino mais alto', s3s: 'Solte, e a pedra rola de volta até você. Segure, e ela passa para o outro lado.',
  s2: 'O portal', s2s: 'No vale, uma tábua espera por cada caminho de volta.',
  s4: 'A onda inteira', s4s: 'Afaste-se, e veja como você é pequeno.',
  s5: 'A noite', s5s: 'Os quatro caminhos encontrados.',
  s6: 'Tinta no papel', s6s: 'Um dos três jeitos de imprimir o jogo.',
  sis3: 'Um jogador, controle ou teclado. Em breve no itch.io, para Linux e Windows.',
  st1: 'Bela Vista é também o bairro onde estes jogos começaram.',
  st2: 'Somos um pequeno estúdio independente no Brasil. Nossos jogos levam o tempo de que precisam. O mar é imaginado: o de verdade fica bem longe daqui.',
  follow: 'Acompanhar os jogos no X', foot: 'Brasil, 2026', up: 'Voltar à ilha',
};
const EN = { day: 'Make it day', pause: 'Pause the film' };
const all = (what, where = document) => [...where.querySelectorAll(what)], one = (what, where = document) => where.querySelector(what);
for (const e of all('[data-t]')) EN[e.dataset.t] ??= e.textContent;
for (const e of all('[data-tl]')) EN[e.dataset.tl] ??= e.getAttribute('aria-label');

const keep = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch { /* private window */ } return null; };
const known = (l) => l === 'en' || l === 'pt';
let lang = [new URLSearchParams(location.search).get('lang'), keep('bv-lang'), (navigator.language || 'en').slice(0, 2)].find(known) || 'en';
const say = (key) => (lang === 'pt' ? PT : EN)[key] ?? EN[key];
function speak() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  for (const e of all('[data-t]')) e.textContent = say(e.dataset.t);
  for (const e of all('[data-tl]')) e.setAttribute('aria-label', say(e.dataset.tl));
  for (const e of all('.photo img:not([hidden])')) e.alt = one('[aria-expanded=true] b', e.closest('.game')).textContent;
  one('#lang').textContent = lang === 'pt' ? 'English' : 'Português';
  one('#lang').lang = lang === 'pt' ? 'en' : 'pt-BR';
}
one('#lang').addEventListener('click', () => { lang = lang === 'pt' ? 'en' : 'pt'; keep('bv-lang', lang); speak(); });

const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---- the games: a list to press, and what it shows
const large = one('#large');
let open = null; // the game whose pictures are large, and which one
for (const game of all('.game')) {
  const items = all('.menu button', game), film = one('video', game), picture = one('.photo img', game), play = one('.play', game);
  const me = { now: 0, items, shot: (n) => `./media/${items[n].dataset.show === 'film' ? 'sisifus-1' : items[n].dataset.show}.webp` };
  let stopped = calm.matches, seen = false;
  const run = () => { if (film) { if (seen && !stopped && !film.hidden) film.play().catch(() => {}); else film.pause(); } };
  me.pick = (n) => {
    me.now = n;
    items.forEach((e, i) => e.setAttribute('aria-expanded', i === n));
    const filming = items[n].dataset.show === 'film';
    if (film) { film.hidden = play.hidden = !filming; picture.hidden = filming; run(); }
    if (!filming) { picture.src = me.shot(n); picture.classList.remove('turn'); void picture.offsetWidth; picture.classList.add('turn'); }
    speak();
  };
  items.forEach((e, n) => {
    e.addEventListener('click', () => me.pick(n));
    e.addEventListener('pointerenter', () => { new Image().src = me.shot(n); }, { once: true });
  });
  const enlarge = () => { open = me; show(me.now); large.showModal(); };
  one('.large', game).addEventListener('click', enlarge);
  one('.paper', game).addEventListener('click', enlarge);
  if (film) {
    const name = () => { play.dataset.t = film.paused ? 'play' : 'pause'; play.textContent = say(play.dataset.t); };
    film.addEventListener('play', name); film.addEventListener('pause', name);
    play.addEventListener('click', () => { stopped = !film.paused; run(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: .3 }).observe(one('.paper', game));
  }
}
function show(n) {
  const count = open.items.length, m = (n + count) % count, words = open.items[m];
  open.pick(m);
  one('img', large).src = open.shot(m); one('img', large).alt = one('b', words).textContent;
  one('p', large).textContent = one('b', words).textContent;
}
one('.before').addEventListener('click', () => show(open.now - 1));
one('.after').addEventListener('click', () => show(open.now + 1));
one('.close').addEventListener('click', () => large.close());
large.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(open.now - 1); if (e.key === 'ArrowRight') show(open.now + 1); });

// ---- the island
const canvas = one('#island'), hero = one('.hero'), night = one('#night'), hint = one('.hint');
const signs = [[one('#sign-agi'), 'agi'], [one('#sign-sis'), 'sis']];
const town = neighbourhood(canvas, { onFrame: (me) => {
  for (const [sign, where] of signs) {
    const [x, y] = me.see(me[where]), w = canvas.clientWidth, half = sign.offsetWidth / 2 + 10;
    sign.style.transform = `translate(${Math.max(half, Math.min(w - half, x * w)).toFixed(1)}px, ${(y * canvas.clientHeight).toFixed(1)}px) translate(-50%, -100%)`;
  }
} });
if (town) {
  let sharp = Math.min(devicePixelRatio || 1, 1.75), rest = calm.matches, visible = true, last = 0, slow = 0, waiting = 0, lost = false;
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, narrow = w <= 860;
    canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp);
    // Beside the words on a wide page, under them on a narrow one.
    town.view = narrow ? { x: 0, y: -.36, half: Math.max(9.4, 7.6 * h / w) } : { x: Math.min(.36, .2 + .09 * w / h), y: -.03, half: Math.max(6.7, 11.4 * h / w) };
  };
  const ask = () => { if (!waiting && !lost && visible && !document.hidden) waiting = requestAnimationFrame(frame); };
  let held = null;
  function frame(now) {
    waiting = 0;
    if (lost) return;
    const step = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!rest) {
      town.time += step;
      if (!held) { town.spin += (.045 - town.spin) * Math.min(1, step * 1.6); town.yaw += town.spin * step; }
      // Too much for this computer: draw fewer points, and in the end hold still until someone turns it.
      slow = step > .030 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40) { slow = 0; if (sharp > .6) { sharp *= .8; fit(); } else rest = true; }
    }
    town.night += (town.wantNight - town.night) * (rest ? 1 : Math.min(1, step * 2.6));
    town.draw(); canvas.classList.add('on');
    if (!rest) ask();
  }
  const place = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  canvas.addEventListener('pointerdown', (e) => { held = { x: e.clientX, y: e.clientY, last: e.clientX, at: e.timeStamp, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!held) return;
    const by = e.clientX - held.last, gap = Math.max(8, e.timeStamp - held.at);
    if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 6) held.moved = true;
    town.yaw -= by * .006; town.spin = Math.max(-3, Math.min(3, -by * 6 / gap)); held.last = e.clientX; held.at = e.timeStamp;
    if (held.moved) hint.classList.add('gone');
    ask();
  });
  const release = (e, press) => { if (held && !held.moved && press) { town.touch(...place(e)); hint.classList.add('gone'); town.spin = 0; } held = null; ask(); };
  canvas.addEventListener('pointerup', (e) => release(e, true));
  canvas.addEventListener('pointercancel', (e) => release(e, false));
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.classList.remove('on'); // the still picture behind it stays
    for (const [sign] of signs) sign.hidden = true; night.hidden = hint.hidden = true; });
  for (const [sign, where] of signs) { sign.hidden = false; for (const how of ['pointerenter', 'focus']) sign.addEventListener(how, () => { town.hops[town.town[where].group].at = town.time; }); }
  night.hidden = false; hint.hidden = calm.matches;
  night.addEventListener('click', () => {
    town.wantNight = 1 - town.wantNight; night.setAttribute('aria-pressed', !!town.wantNight); hero.classList.toggle('dark', !!town.wantNight);
    const words = one('span', night); words.dataset.t = town.wantNight ? 'day' : 'night'; words.textContent = say(words.dataset.t); ask();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); ask(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { last = performance.now(); ask(); });
  addEventListener('resize', () => { fit(); ask(); });
  fit(); ask();
}
speak();
