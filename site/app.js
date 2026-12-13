// Notes scroll from right to left; a note's name appears once it crosses the bar, so the player names it first and
// then checks. Paused, the staff shows every note instead, and each can be switched on or off. Everything stays in
// this browser (localStorage).
import { CLEF, LEDGERS, NOTATION_LABEL, STEPS, candidates, cleanPicked, draw, groupState, groups, noteName, setGroup } from "./notes.js";
import { T, lang } from "./i18n.js";

const $ = id => document.getElementById(id);
const KEY = "notedrift";   // the origin is shared by every site under the same github.io name
const G = 12;           // staff space, px
const RX = G * 0.62, LEFT = 54, SPACING = 5.5 * G;
const GONE = LEFT + 14;   // where a scrolling note has fully faded out
const PAD = LEDGERS * G + 2.2 * G, STAFF_H = 4 * G + 2 * PAD + 18;

// ---------------------------------------------------------------- choices
function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* unreadable or blocked storage: the defaults */ }
  const one = (v, ok, dflt) => ok(v) ? v : dflt;
  const clefs = Object.keys(CLEF).filter(c => s.clefs?.includes?.(c));
  return {
    clefs: clefs.length ? clefs : ["treble"], picked: cleanPicked(s.picked),
    acc: one(s.acc, v => v in T.accO, "none"), speed: one(s.speed, v => v >= 6 && v <= 120, 30),
    bar: one(s.bar, v => v >= 0.15 && v <= 0.85, 0.3), octave: s.octave === true,
    notation: one(s.notation, v => v in NOTATION_LABEL, { fr: "latin", en: "english", ja: "ja" }[lang]),
  };
}
const cfg = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* kept for this visit only */ } };

// ---------------------------------------------------------------- staff
let playing = false, last = null, notes = [], prev = null, stale = true;   // stale: the choices changed, deal new notes
let W = 0, staves = [], barX = 0;
const y = (st, p) => st.top + 4 * G - p * G / 2;
const nameY = st => st.top + 4 * G + PAD + 12;
const hline = (cls, x1, x2, at) => `<line class="${cls}" x1="${x1}" x2="${x2}" y1="${at}" y2="${at}"/>`;

function ledgers(st, p, x, half = RX * 1.7) {
  let s = "";
  for (let q = -2; q >= p; q -= 2) s += hline("ledger", x - half, x + half, y(st, q));
  for (let q = 10; q <= p; q += 2) s += hline("ledger", x - half, x + half, y(st, q));
  return s;
}
const emptyStaves = list => list.map(st => [0, 2, 4, 6, 8].map(p => hline("st", 6, W - 6, y(st, p))).join("")
  + `<text class="clef" data-clef="${st.clef}" data-top="${st.top}">${CLEF[st.clef].glyph}</text>`).join("");
const brace = list => list.length > 1 ? `<line class="st" x1="6" x2="6" y1="${list[0].top}" y2="${list.at(-1).top + 4 * G}"/>` : "";
const head = (x, cy) => `<ellipse cx="${x}" cy="${cy}" rx="${RX}" ry="${G * 0.45}" transform="rotate(-20 ${x} ${cy})"/>`;

function build() {
  W = $("mus").clientWidth;
  const H = STAFF_H * cfg.clefs.length;
  staves = cfg.clefs.map((clef, i) => ({ clef, top: i * STAFF_H + PAD }));
  barX = LEFT + (W - LEFT) * cfg.bar;
  const svg = $("staff");
  svg.setAttribute("width", W); svg.setAttribute("height", H);
  svg.innerHTML = emptyStaves(staves) + brace(staves)
    + `<g id="run"><line class="bar" x1="${barX}" x2="${barX}" y1="4" y2="${H - 4}"/><g id="notes"></g></g>`;
  buildPicker();
  buildGroups();
  placeClefs();
  notes = []; stale = true;
  show();
}

// fit each clef sign to the box it has in engraved music, from the ink the canvas measures
function placeClefs() {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `100px "Clefs"`;
  for (const el of document.querySelectorAll("#mus .clef")) {
    const c = CLEF[el.dataset.clef], m = ctx.measureText(c.glyph);
    const asc = m.actualBoundingBoxAscent, ink = asc + m.actualBoundingBoxDescent;
    if (!(ink > 0)) continue;
    const size = 100 * (c.up + c.down) * G / ink;
    el.setAttribute("font-size", size);
    el.setAttribute("x", 10 + m.actualBoundingBoxLeft * size / 100);
    el.setAttribute("y", y({ top: +el.dataset.top }, c.at) - c.up * G + asc * size / 100);
  }
}

// ---------------------------------------------------------------- paused: pick the notes
// All of them at once. On a phone one line would make them too narrow to touch, so each clef takes two staves there:
// the lower notes, then the higher ones.
function buildPicker() {
  const split = (W - LEFT) / STEPS.length < 24, half = Math.ceil(STEPS.length / 2), rows = [];
  let H = 0;
  for (const clef of cfg.clefs) for (const steps of split ? [STEPS.slice(0, half), STEPS.slice(half)] : [STEPS]) {
    // room above and below: ledger lines where this staff has some, else just the clef sign
    const above = steps.at(-1) === STEPS.at(-1) ? PAD : 2.2 * G, below = steps[0] === STEPS[0] ? PAD : 2 * G;
    rows.push({ clef, steps, top: H + above, nameY: H + above + 4 * G + below + 12 });
    H += above + 4 * G + below + 18;
  }
  const left = split ? 50 : LEFT, step = (W - left - 8) / (split ? half : STEPS.length);
  document.querySelector("main").classList.toggle("split", split);
  const svg = $("picker");
  svg.setAttribute("width", W); svg.setAttribute("height", H);
  svg.classList.toggle("tight", step < 28 && cfg.octave);
  svg.innerHTML = emptyStaves(rows) + (split ? "" : brace(rows)) + rows.map(st => st.steps.map((p, i) => {
    const x = left + step * (i + 0.5), cy = y(st, p), d = CLEF[st.clef].bottom + p;
    return `<g class="pick" role="checkbox" tabindex="0" data-clef="${st.clef}" data-p="${p}" aria-checked="${cfg.picked[st.clef].includes(p)}"
        aria-label="${T.clef[st.clef]} – ${noteName(d, 0, cfg.notation, true)}">
      <rect class="hit" x="${x - step / 2}" y="${cy - 22}" width="${step}" height="44" rx="8"/>
      ${ledgers(st, p, x, Math.min(RX * 1.7, step / 2 - 1))}${head(x, cy)}<text class="name" x="${x}" y="${st.nameY}">${noteName(d, 0, cfg.notation, cfg.octave)}</text></g>`;
  }).join("")).join("");
}

function changed() { stale = true; save(); show(); }
function toggle(el) {
  const { clef } = el.dataset, p = +el.dataset.p, on = !cfg.picked[clef].includes(p);
  cfg.picked[clef] = STEPS.filter(q => q === p ? on : cfg.picked[clef].includes(q));
  el.setAttribute("aria-checked", on);
  changed();
}
function setNotes(list, on) {
  cfg.picked = setGroup(cfg.picked, list, on);
  for (const el of document.querySelectorAll(".pick")) el.setAttribute("aria-checked", cfg.picked[el.dataset.clef].includes(+el.dataset.p));
  changed();
}
const setAll = on => setNotes(cfg.clefs.flatMap(clef => STEPS.map(p => ({ clef, p }))), on);

// shortcuts: a group goes on, or off when all of it is on already
let chips = [];
function buildGroups() {
  $("zones").replaceChildren(); $("octaves").replaceChildren();
  chips = groups(cfg.clefs).map(g => {
    const el = Object.assign(document.createElement("button"), { className: "chip", textContent: g.octave === undefined ? T.zone[g.id] : T.group(g.octave) });
    el.dataset.group = g.id;
    el.onclick = () => setNotes(g.notes, groupState(cfg.picked, g.notes) !== "true");
    $(g.octave === undefined ? "zones" : "octaves").append(el);
    return { el, notes: g.notes };
  });
}

// ---------------------------------------------------------------- playing
const pool = () => candidates(cfg.clefs, cfg.picked);

function spawn(x) {
  prev = draw(pool(), prev);
  const { clef, p } = prev, st = staves.find(s => s.clef === clef), cy = y(st, p);
  const acc = cfg.acc === "none" || Math.random() > 0.35 ? 0
    : cfg.acc === "sharp" ? 1 : cfg.acc === "flat" ? -1 : Math.random() < 0.5 ? 1 : -1;
  const stem = p < 4 ? [RX - 0.7, cy - 3.5 * G] : [0.7 - RX, cy + 3.5 * G];
  const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
  el.setAttribute("class", "note");
  el.innerHTML = ledgers(st, p, 0) + head(0, cy)
    + `<line class="stem" x1="${stem[0]}" x2="${stem[0]}" y1="${cy}" y2="${stem[1]}"/>`
    + (acc ? `<text class="acc" x="${-RX * 3.4}" y="${cy + (acc > 0 ? 0.75 : 0.45) * G}" font-size="${2.5 * G}">${acc > 0 ? "♯" : "♭"}</text>` : "")
    + `<text class="name" y="${nameY(st)}">${noteName(CLEF[clef].bottom + p, acc, cfg.notation, cfg.octave)}</text>`;
  $("notes").appendChild(el);
  notes.push({ el, x });
  move(notes.at(-1), 0);
}
function move(n, dx) {
  n.x -= dx;
  n.el.setAttribute("transform", `translate(${n.x} 0)`);
  if (n.x <= barX) n.el.classList.add("shown");
  // fades out before its sign or name can touch the clef; starts after the bar, so the name is read first
  const from = Math.min(GONE + 48, barX - 12);
  n.el.setAttribute("opacity", Math.max(0, Math.min(1, (n.x - GONE) / (from - GONE))));
}
function deal() {   // the first note comes soon after the bar, instead of from the far edge
  $("notes").replaceChildren(); notes = []; prev = null; stale = false;
  for (let x = barX + 2 * SPACING; x <= W + 2 * SPACING; x += SPACING) spawn(x);
}
function frame(t) {
  if (!playing) return;
  const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000);
  last = t;
  for (const n of notes) move(n, cfg.speed / 60 * SPACING * dt);
  while (notes.length && notes[0].x <= GONE) notes.shift().el.remove();
  while (!notes.length || notes.at(-1).x <= W + SPACING) spawn(notes.length ? notes.at(-1).x + SPACING : W + SPACING);
  requestAnimationFrame(frame);
}

function show() {
  const empty = !pool().length;
  if (empty) playing = false;
  $("mus").classList.toggle("playing", playing);
  if (playing && stale) deal();
  $("staff").style.display = playing ? "" : "none";
  $("picker").style.display = playing ? "none" : "";
  $("bulk").hidden = playing;
  for (const c of chips) c.el.setAttribute("aria-pressed", groupState(cfg.picked, c.notes));
  $("play").textContent = playing ? `⏸︎ ${T.pause}` : `▶︎ ${T.play}`;
  $("play").disabled = empty;
  $("hint").textContent = playing ? T.hintPlay : empty ? T.hintNone : T.hintPick;
}
let lock = null;   // the screen stays on while the notes scroll
async function keepAwake() {
  if (!playing) { lock?.release(); lock = null; return; }
  try { const l = await navigator.wakeLock?.request("screen"); if (playing) lock = l; else l?.release(); } catch { /* not allowed: no matter */ }
}
function setPlaying(on) {
  if (on === playing || (on && !pool().length)) return;
  playing = on; last = null;
  show(); keepAwake();
  if (playing) requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- settings
function buildSettings() {
  const tog = (type, name, value, label, on) =>
    `<label><input type="${type}" name="${name}" value="${value}" ${on ? "checked" : ""}>${label}</label>`;
  const row = (label, html) => `<div class="row"><span class="label">${label}</span>${html}</div>`;
  $("settings").innerHTML = `<h2>${T.set}</h2>`
    + row(T.clefs, `<div class="toggles">${Object.keys(CLEF).map(c => tog("checkbox", "clef", c, T.clef[c], cfg.clefs.includes(c))).join("")}</div>`)
    + row(T.acc, `<div class="toggles">${Object.entries(T.accO).map(([k, l]) => tog("radio", "acc", k, l, cfg.acc === k)).join("")}</div>`)
    + row(T.names, `<select name="notation" aria-label="${T.names}">${Object.entries(NOTATION_LABEL).map(([k, l]) =>
        `<option value="${k}" ${cfg.notation === k ? "selected" : ""}>${l}</option>`).join("")}</select>`)
    + `<div class="row"><div class="toggles">${tog("checkbox", "octave", 1, T.octave, cfg.octave)}</div></div>`
    + row(T.bar, `<input type="range" name="bar" aria-label="${T.bar}" min="0.15" max="0.85" step="0.05" value="${cfg.bar}">`);
  $("settings").onchange = ({ target: t }) => {
    if (t.name === "clef") {
      const clefs = [...document.querySelectorAll("[name=clef]:checked")].map(x => x.value);
      if (!clefs.length) { t.checked = true; return; }
      cfg.clefs = clefs;
    } else if (t.name === "octave") cfg.octave = t.checked;
    else if (t.name === "bar") cfg.bar = +t.value;
    else cfg[t.name] = t.value;
    save(); build();
  };
}

// ---------------------------------------------------------------- install
function setupInstall() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
  let ask = null;
  $("install").textContent = T.install;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; $("install").hidden = false; });
  addEventListener("appinstalled", () => { $("install").hidden = true; });
  $("install").onclick = () => { ask?.prompt(); ask = null; $("install").hidden = true; };
  // iOS has no such prompt, in any browser: the share menu is the only way
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && !matchMedia("(display-mode: standalone)").matches) { $("ios").textContent = T.ios; $("ios").hidden = false; }
}

// ---------------------------------------------------------------- start
document.documentElement.lang = lang;
$("all").textContent = T.all; $("none").textContent = T.none;
$("all").onclick = () => setAll(true); $("none").onclick = () => setAll(false);
$("play").onclick = () => setPlaying(!playing);
$("mus").onclick = e => { const el = e.target.closest(".pick"); if (playing) setPlaying(false); else if (el) toggle(el); };
$("speed").value = cfg.speed; $("speed-label").textContent = T.speed(cfg.speed);
$("speed").oninput = e => { cfg.speed = +e.target.value; $("speed-label").textContent = T.speed(cfg.speed); save(); };
addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches?.(".pick")) toggle(e.target);
  // space plays and pauses, except on a control that already has its own use for it
  if (e.key !== " " || e.repeat || e.target.closest?.("button, select, .toggles")) return;
  e.preventDefault(); setPlaying(!playing);
});
document.addEventListener("visibilitychange", () => { if (document.hidden) setPlaying(false); });
new ResizeObserver(() => { if ($("mus").clientWidth !== W) build(); }).observe($("mus"));
buildSettings(); build(); setupInstall();
document.fonts.load(`40px "Clefs"`, "\u{1D11E}").then(placeClefs);
