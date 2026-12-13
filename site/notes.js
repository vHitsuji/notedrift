// Pitch model, with no DOM. A note is a diatonic number d (C0 = 0, D0 = 1 … C1 = 7); a clef is the number of its
// staff's bottom line; a staff step p = d - bottom counts lines and spaces up from that line (0 = bottom line, 8 = top).

export const NOTE_NAMES = {
  latin: ["Do", "Ré", "Mi", "Fa", "Sol", "La", "Si"], english: ["C", "D", "E", "F", "G", "A", "B"],
  german: ["C", "D", "E", "F", "G", "A", "H"], ja: ["ド", "レ", "ミ", "ファ", "ソ", "ラ", "シ"],
  iroha: ["ハ", "ニ", "ホ", "ヘ", "ト", "イ", "ロ"] };
export const NOTATION_LABEL = { latin: "Do Ré Mi", english: "C D E", german: "C D E … H", ja: "ドレミ", iroha: "ハニホ（日本音名）" };

// at: the step of the line the clef names (G, F or C line); up/down: how far its ink reaches above and below that
// line, in staff spaces, as engraved (Bravura's bounding boxes)
export const CLEF = {
  treble: { bottom: 30, glyph: "\u{1D11E}", at: 2, up: 4.39, down: 2.63 },
  bass: { bottom: 18, glyph: "\u{1D122}", at: 6, up: 1.02, down: 2.54 },
  alto: { bottom: 24, glyph: "\u{1D121}", at: 4, up: 2, down: 2 },
  tenor: { bottom: 22, glyph: "\u{1D121}", at: 6, up: 2, down: 2 } };

// every step that can be picked: up to three ledger lines on each side
export const LEDGERS = 3, LOW = -2 * LEDGERS - 1, HIGH = 8 + 2 * LEDGERS + 1;
export const STEPS = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);
const DEFAULT_STEPS = STEPS.filter(p => p >= -3 && p <= 11);   // one ledger line

// picked: { clef: [steps] }, each clef on its own, so one G can be on while the G an octave above is off
export const defaultPicked = () => Object.fromEntries(Object.keys(CLEF).map(c => [c, [...DEFAULT_STEPS]]));

export function cleanPicked(saved) {
  const out = defaultPicked();
  for (const c of Object.keys(CLEF)) if (Array.isArray(saved?.[c])) out[c] = STEPS.filter(p => saved[c].includes(p));
  return out;
}

export const candidates = (clefs, picked) => clefs.flatMap(clef => picked[clef].map(p => ({ clef, p })));

// one of the picked notes, not the same twice in a row when there is a choice
export function draw(pool, prev, random = Math.random) {
  const rest = pool.length > 1 && prev ? pool.filter(n => n.clef !== prev.clef || n.p !== prev.p) : pool;
  return rest[Math.floor(random() * rest.length)];
}

export function noteName(d, acc, notation, octave) {
  const base = NOTE_NAMES[notation][d % 7], iroha = notation === "iroha";
  const a = acc === 1 ? (iroha ? "嬰" : "♯") : acc === -1 ? (iroha ? "変" : "♭") : "";
  return (iroha ? a + base : base + a) + (octave ? Math.floor(d / 7) : "");
}

// the shortcuts: notes without ledger lines, those below, those above, then each octave the clefs reach
export function groups(clefs) {
  const all = clefs.flatMap(clef => STEPS.map(p => ({ clef, p, octave: Math.floor((CLEF[clef].bottom + p) / 7) })));
  return [
    { id: "staff", notes: all.filter(n => n.p > -2 && n.p < 10) },
    { id: "below", notes: all.filter(n => n.p <= -2) },
    { id: "above", notes: all.filter(n => n.p >= 10) },
    ...[...new Set(all.map(n => n.octave))].sort((a, b) => a - b)
      .map(octave => ({ id: `octave-${octave}`, octave, notes: all.filter(n => n.octave === octave) })),
  ];
}
// "true" when every note of the group is on, "false" when none is, "mixed" in between (as aria-pressed has it)
export function groupState(picked, notes) {
  const on = notes.filter(n => picked[n.clef].includes(n.p)).length;
  return on === notes.length ? "true" : on ? "mixed" : "false";
}
export function setGroup(picked, notes, on) {
  const out = { ...picked };
  for (const { clef, p } of notes) out[clef] = STEPS.filter(q => q === p ? on : out[clef].includes(q));
  return out;
}
