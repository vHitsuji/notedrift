import test from "node:test";
import assert from "node:assert/strict";
import { CLEF, STEPS, candidates, cleanPicked, defaultPicked, draw, noteName } from "../site/notes.js";

test("the line each clef names carries the right note", () => {
  const at = c => noteName(CLEF[c].bottom + CLEF[c].at, 0, "english", true);
  assert.deepEqual(["treble", "bass", "alto", "tenor"].map(at), ["G4", "F3", "C4", "C4"]);
});

test("the same letter in another octave is picked on its own", () => {
  const picked = { ...defaultPicked(), treble: [2] };
  assert.deepEqual(candidates(["treble"], picked).map(n => noteName(30 + n.p, 0, "latin", true)), ["Sol4"]);
  assert.ok(STEPS.includes(2) && STEPS.includes(9));
});

test("draw avoids repeats, and still works with a single note", () => {
  const a = { clef: "treble", p: 0 }, b = { clef: "bass", p: 0 };
  for (const r of [0, 0.5, 0.99]) assert.equal(draw([a, b], a, () => r), b);
  assert.equal(draw([a], a), a);
  assert.equal(draw([], null), undefined);
});

test("saved choices: unknown steps dropped, an empty clef stays empty, missing clefs get the default", () => {
  const p = cleanPicked({ treble: [3, 99, "x"], bass: [] });
  assert.deepEqual(p.treble, [3]);
  assert.deepEqual(p.bass, []);
  assert.deepEqual(p.alto, defaultPicked().alto);
  assert.deepEqual(cleanPicked(null), defaultPicked());
});

test("accidentals go before the name in iroha, after it elsewhere", () => {
  assert.equal(noteName(32, 1, "latin", false), "Sol♯");
  assert.equal(noteName(32, -1, "iroha", false), "変ト");
});
