/* Natrux website: the pattern board, the app tabs and the copy buttons.
   Without JavaScript the page stays complete: every tab is shown one after the other. */
import { patterns } from "./patterns.js";
import { slide, uncover } from "./motion.js";

/* ---------- Pattern board ---------- */
const board = document.querySelector("[data-board]");
if (board) {
  const COLS = 26, ROWS = 24, SPEED = 11;           // tiles per second
  const canvas = board.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const toggle = document.querySelector("[data-toggle]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let path, length, walked, lit, last = 0, frame = 0, onScreen = true, cell = 10;
  let paused = reduced.matches;

  const label = () => { toggle.textContent = paused ? toggle.dataset.play : toggle.dataset.pause; };

  function load(name) {
    const flat = patterns[name], pts = [];
    for (let i = 0; i < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const ox = COLS / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
    const oy = ROWS / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
    path = []; length = 0;
    pts.forEach(([x, y], i) => {
      if (i) length += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
      path.push([x + ox, y + oy, length]);
    });
    walked = 0; lit = new Map(); last = 0;
    mark(0);
    if (paused) advance(length);                    // paused: show the whole walk
  }

  function at(d) {
    for (let i = 1; i < path.length; i++) {
      const [x1, y1, d1] = path[i], [x0, y0, d0] = path[i - 1];
      if (d <= d1 && d1 > d0) { const k = (d - d0) / (d1 - d0); return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]; }
    }
    return path[path.length - 1];
  }
  function mark(d) {
    const [x, y] = at(d);
    lit.set(Math.floor(x) + Math.floor(y) * COLS, d);
  }
  function advance(to) {
    const end = Math.min(to, length);
    for (let d = walked; d < end; d += 0.35) mark(d);
    mark(end);
    walked = to;
  }

  function draw() {
    const gap = Math.max(1, cell * 0.11);
    ctx.fillStyle = "#15471f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = lit.get(c + r * COLS);
      if (d === undefined) ctx.fillStyle = (c * 7 + r * 13) % 5 ? "#1b5527" : "#1f5f2c";
      else {                                         // the flowers just walked on are the brightest
        const age = Math.min(1, (Math.min(walked, length) - d) / 70);
        ctx.fillStyle = `rgb(${166 - 76 * age} ${236 - 66 * age} ${106 - 40 * age})`;
      }
      ctx.fillRect(c * cell + gap / 2, r * cell + gap / 2, cell - gap, cell - gap);
    }
    const [x, y] = at(Math.min(walked, length)), s = cell * 1.7;
    ctx.fillStyle = "#09090b";
    ctx.fillRect(x * cell - s / 2, y * cell - s / 2, s, s);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(x * cell - s / 2 + gap * 1.5, y * cell - s / 2 + gap * 1.5, s - gap * 3, s - gap * 3);
  }

  function tick(now) {
    frame = 0;
    if (last) advance(walked + Math.min(0.1, (now - last) / 1000) * SPEED);
    last = now;
    if (walked > length + SPEED * 1.5) { walked = 0; lit.clear(); }   // a short rest, then again
    draw();
    play();
  }
  function play() {
    if (!frame && !paused && onScreen) frame = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }

  function size() {
    cell = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2) / COLS);
    if (cell < 1) return;
    canvas.width = cell * COLS; canvas.height = cell * ROWS;
    draw();
  }

  load("CornerXSnake");
  label();
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? play() : stop(); }).observe(canvas);
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    paused = !paused;
    if (paused) stop(); else { if (walked >= length) { walked = 0; lit.clear(); } play(); }
    label();
  });
  const picker = document.querySelector("[data-picker]");
  picker.hidden = false;
  const move = slide(picker.querySelector(".pills"), () => picker.querySelector("input:checked").parentElement);
  picker.addEventListener("change", e => {
    move();
    load(e.target.value);
    e.target.closest("label").scrollIntoView({ block: "nearest", inline: "center" });
    draw();
    play();
  });
}

/* ---------- App tabs ---------- */
const tabs = document.querySelector("[data-tabs]");
if (tabs) {
  const buttons = [...tabs.querySelectorAll("button")];
  const panels = buttons.map(b => document.getElementById(b.getAttribute("aria-controls")));
  let move = () => {};
  const select = (i, focus) => {
    buttons.forEach((b, n) => {
      b.setAttribute("aria-selected", String(n === i));
      b.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
    move();
    if (focus) {
      uncover(panels[i]);
      buttons[i].focus({ preventScroll: true });
      tabs.scrollTo({ left: buttons[i].offsetLeft - (tabs.clientWidth - buttons[i].offsetWidth) / 2 });
    }
  };
  panels.forEach(p => { p.setAttribute("role", "tabpanel"); p.tabIndex = 0; });
  buttons.forEach((b, i) => b.addEventListener("click", () => select(i, true)));
  tabs.addEventListener("keydown", e => {
    const i = buttons.indexOf(document.activeElement), n = buttons.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (i >= 0 && to !== undefined) { e.preventDefault(); select(to, true); }
  });
  tabs.hidden = false;
  select(0);
  move = slide(tabs, () => tabs.querySelector('[aria-selected="true"]'));
}

/* ---------- Copy buttons ---------- */
for (const button of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard) continue;
  button.hidden = false;
  const text = button.textContent;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.parentElement.querySelector("code").textContent);
      button.textContent = button.dataset.copy;
    } catch { button.textContent = button.dataset.failed; }
    setTimeout(() => { button.textContent = text; }, 2000);
  });
}
