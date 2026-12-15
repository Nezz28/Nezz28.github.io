/* Small pixel animations. They follow the scroll or play once, and stay still for people
   who ask their system for less motion. Nothing here is needed to read the page. */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const noise = (c, r) => { const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453; return n - Math.floor(n); };
const clamp = v => Math.max(0, Math.min(1, v));
const FIELD = ["#1b5527", "#1f5f2c"], SOIL = "#15471f", LEAF = "#a6ec6a", HONEY = "#facc15", INK = "#09090b";

/* ---------- One scroll loop for everything that follows the scroll ---------- */
const followers = [];
let queued = false;
const run = () => { queued = false; for (const f of followers) if (f.visible) f.update(); };
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
const watcher = new IntersectionObserver(entries => {
  for (const e of entries) followers.find(f => f.el === e.target).visible = e.isIntersecting;
  queue();
}, { rootMargin: "10% 0px" });
function follow(el, update) {
  followers.push({ el, update, visible: false });
  watcher.observe(el);
}
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);

/* A canvas of square cells that keeps its size in step with the page */
function grid(canvas, rows) {
  const ctx = canvas.getContext("2d"), g = { ctx, rows, cols: 0, cell: 0 };
  g.fit = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), h = Math.round(canvas.clientHeight * dpr), w = Math.round(canvas.clientWidth * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    g.cell = h / rows; g.cols = Math.ceil(w / g.cell);
    ctx.clearRect(0, 0, w, h);
  };
  return g;
}
function walker(ctx, x, y, cell) {
  const s = cell * 1.5, b = Math.max(1, cell * 0.17);
  ctx.fillStyle = INK; ctx.fillRect(x - s / 2, y - s / 2, s, s);
  ctx.fillStyle = HONEY; ctx.fillRect(x - s / 2 + b, y - s / 2 + b, s - 2 * b, s - 2 * b);
}

/* ---------- Bands crumble into the next one ---------- */
for (const band of document.querySelectorAll("[data-edge]")) {
  const canvas = document.createElement("canvas");
  canvas.className = "edge";
  canvas.setAttribute("aria-hidden", "true");
  band.append(canvas);
  const g = grid(canvas, 3), colour = band.dataset.edge;
  follow(canvas, () => {
    g.fit();
    const p = still ? 0.7 : clamp(1.15 - canvas.getBoundingClientRect().top / innerHeight);
    for (let r = 0; r < 3; r++) for (let c = 0; c < g.cols; c++) {
      const size = clamp((p * [1.5, 1, 0.62][r] - noise(c, r)) * 5);
      if (!size) continue;
      const s = Math.ceil(g.cell * size);
      g.ctx.fillStyle = r && noise(c + 50, r) > 0.95 ? LEAF : colour;
      g.ctx.fillRect(Math.floor(c * g.cell + (g.cell - s) / 2), r ? Math.floor(r * g.cell + (g.cell - s) / 2) : 0, s, s);
    }
  });
}

/* ---------- A strip of field, walked as you scroll ---------- */
for (const section of document.querySelectorAll("[data-strip]")) {
  const canvas = document.createElement("canvas");
  canvas.className = "strip";
  canvas.setAttribute("aria-hidden", "true");
  section.prepend(canvas);
  const ROWS = 5, g = grid(canvas, ROWS);
  follow(canvas, () => {
    g.fit();
    const box = canvas.getBoundingClientRect();
    const p = still ? 0.6 : clamp(1 - (box.top + box.height) / (innerHeight + box.height));
    // up and down the rows, two columns at a time, like Natro's Snake pattern
    const legs = Math.ceil(g.cols / 2), d = p * 1.1 * legs * (ROWS + 1);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < g.cols; c++) {
      const leg = c >> 1, along = leg % 2 ? ROWS - 1 - r : r;
      const at = c % 2 ? leg * (ROWS + 1) + ROWS : leg * (ROWS + 1) + along;
      const walked = c % 2 ? r === (leg % 2 ? 0 : ROWS - 1) && d > at : d > at;
      const age = clamp((d - at) / 60), gap = Math.max(1, g.cell * 0.1);
      g.ctx.fillStyle = SOIL;
      g.ctx.fillRect(c * g.cell, r * g.cell, g.cell + 1, g.cell + 1);
      g.ctx.fillStyle = walked ? `rgb(${166 - 76 * age} ${236 - 66 * age} ${106 - 40 * age})` : FIELD[(c * 7 + r * 13) % 5 ? 0 : 1];
      g.ctx.fillRect(c * g.cell + gap / 2, r * g.cell + gap / 2, g.cell - gap, g.cell - gap);
    }
    const leg = Math.floor(d / (ROWS + 1)), rest = d - leg * (ROWS + 1), down = Math.min(rest, ROWS - 1);
    const x = leg * 2 + Math.max(0, rest - (ROWS - 1)), y = leg % 2 ? ROWS - 1 - down : down;
    walker(g.ctx, (x + 0.5) * g.cell, (y + 0.5) * g.cell, g.cell);
  });
}

/* ---------- The trail along the steps ---------- */
for (const list of document.querySelectorAll(".steps")) {
  list.classList.add("trail");
  const items = [...list.children], tracks = items.slice(0, -1).map(li => {
    const t = document.createElement("span");
    t.className = "track";
    t.setAttribute("aria-hidden", "true");
    t.innerHTML = "<i></i><b></b>";
    li.append(t);
    return t;
  });
  follow(list, () => {
    const line = still ? Infinity : innerHeight * 0.62;
    items.forEach(li => li.classList.toggle("reached", li.getBoundingClientRect().top < line));
    tracks.forEach(t => {
      const box = t.getBoundingClientRect(), step = box.width * 1.5;                    // one pixel and its gap
      const h = Math.round(clamp((line - box.top) / box.height) * box.height / step) * step;
      t.firstChild.style.height = `${h}px`;
      t.lastChild.style.top = `${h - step / 2}px`;
      t.classList.toggle("walking", h > 0 && h < box.height - step);
    });
  });
}

/* ---------- Screenshots and lists ---------- */
function show(shot) {                                                                  // once the picture is there
  const img = shot.querySelector("img"), done = () => shot.classList.replace("waiting", "shown");
  img.loading = "eager";                                                               // a covered picture would never load by itself
  img.decode().then(done, done);
  setTimeout(done, 1500);                                                              // slow connection: never stay covered
}
export function uncover(panel) {
  if (still) return;
  for (const shot of panel.querySelectorAll(".reveal")) {
    shot.classList.remove("shown");
    shot.classList.add("waiting");
    once.unobserve(shot);
    show(shot);
  }
  for (const list of panel.querySelectorAll("ul")) {
    list.classList.remove("grow");
    void list.offsetWidth;
    list.classList.add("grow");
  }
}
const once = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) {
    once.unobserve(e.target);
    show(e.target);
    e.target.closest(".panel")?.querySelector("ul")?.classList.add("grow");
  }
}, { rootMargin: "0px 0px -15% 0px" });
if (!still) {
  document.querySelectorAll(".shot").forEach(shot => {
    shot.classList.add("reveal");
    if (shot.getBoundingClientRect().top > innerHeight) { shot.classList.add("waiting"); once.observe(shot); }
  });
  document.querySelectorAll(".panel ul").forEach(ul => [...ul.children].forEach((li, i) => li.style.setProperty("--i", i)));
}

/* ---------- The white pill of a segmented control ---------- */
export function slide(box, current) {
  const thumb = document.createElement("span");
  thumb.className = "thumb";
  thumb.setAttribute("aria-hidden", "true");
  thumb.style.cssText = "min-height:0;padding:0;transition:none";
  box.prepend(thumb);
  box.classList.add("slides");
  const place = () => {
    const el = current();
    thumb.style.width = `${el.offsetWidth}px`;
    thumb.style.height = `${el.offsetHeight}px`;
    thumb.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
  };
  new ResizeObserver(place).observe(box);
  document.fonts?.ready.then(() => { place(); requestAnimationFrame(() => { thumb.style.transition = ""; }); });
  place();
  return place;
}

/* ---------- The smile at the bottom of the page ---------- */
const foot = document.querySelector(".foot .wrap");
if (foot) {
  const eye = c => [[c + 1, 4], [c + 2, 4], [c + 3, 5], [c + 3, 6], [c + 2, 7], [c + 1, 7], [c, 6], [c, 5], [c + 1, 5], [c + 2, 5], [c + 2, 6], [c + 1, 6]];
  const mouth = [[3, 11], [4, 11], [4, 12], [3, 12], [5, 12], [4, 13], [5, 13], [6, 13], [6, 14], [7, 14], [7, 13], [8, 13], [8, 14], [9, 14], [9, 13], [10, 13], [10, 14], [11, 14], [11, 13], [12, 13], [12, 12], [13, 13], [13, 12], [13, 11], [14, 11], [14, 12]];
  const cells = [...eye(3), ...eye(11), ...mouth], eyes = 24;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "smile";
  button.setAttribute("aria-label", document.documentElement.lang === "fr" ? "Redessiner le sourire de Natrux" : "Draw the Natrux smile again");
  const canvas = document.createElement("canvas");
  button.append(canvas);
  foot.prepend(button);
  const g = grid(canvas, 18);
  let start = 0, playing = false;
  const draw = t => {                                                                  // t in seconds
    g.fit();
    const n = Math.min(cells.length, t * 24), gap = Math.max(1, g.cell * 0.12), done = t * 24 - cells.length;
    const shut = [[8, 11], [14, 17]].some(([a, b]) => done > a && done < b);             // two blinks at the end
    for (let r = 0; r < 18; r++) for (let c = 0; c < 18; c++) {
      g.ctx.fillStyle = FIELD[(c * 7 + r * 13) % 5 ? 0 : 1];
      g.ctx.fillRect(c * g.cell + gap / 2, r * g.cell + gap / 2, g.cell - gap, g.cell - gap);
    }
    g.ctx.fillStyle = LEAF;
    cells.slice(0, Math.floor(n)).forEach(([c, r], i) => {
      if (shut && i < eyes && r !== 6) return;
      g.ctx.fillRect(c * g.cell + gap / 2, r * g.cell + gap / 2, g.cell - gap, g.cell - gap);
    });
    if (n < cells.length) { const [c, r] = cells[Math.floor(n)]; walker(g.ctx, (c + 0.5) * g.cell, (r + 0.5) * g.cell, g.cell); }
    return done < 20;
  };
  const tick = now => {
    start ||= now;
    playing = draw((now - start) / 1000);
    if (playing) requestAnimationFrame(tick);
  };
  const play = () => { if (!playing) { start = 0; playing = true; requestAnimationFrame(tick); } };
  new ResizeObserver(() => { if (!playing) draw(still || start ? 99 : 0); }).observe(canvas);
  if (!still) {
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); play(); } }, { threshold: 0.6 }).observe(button);
    button.addEventListener("click", play);
  } else button.disabled = true;
}
