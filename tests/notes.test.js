import test from "node:test";
import assert from "node:assert/strict";
import { CLEF, STEPS, candidates, cleanPicked, defaultPicked, draw, groupState, groups, noteName, setGroup } from "../site/notes.js";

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

test("groups: every note is in one zone and one octave", () => {
  const g = groups(["treble"]), zones = g.filter(x => x.octave === undefined), octaves = g.filter(x => x.octave !== undefined);
  for (const set of [zones, octaves]) assert.deepEqual(set.flatMap(x => x.notes.map(n => n.p)).sort((a, b) => a - b), STEPS);
  assert.deepEqual(octaves.map(x => x.octave), [3, 4, 5, 6]);
  assert.deepEqual(octaves[1].notes.map(n => noteName(30 + n.p, 0, "english", true)), ["C4", "D4", "E4", "F4", "G4", "A4", "B4"]);
});

test("a group switches on and off without touching the other notes", () => {
  const [staff, below] = groups(["treble", "bass"]), start = { ...defaultPicked(), treble: [12], bass: [] };
  const on = setGroup(start, below.notes, true);
  assert.equal(groupState(on, below.notes), "true");
  assert.equal(groupState(on, staff.notes), "false");
  assert.equal(groupState({ ...start, treble: [3] }, staff.notes), "mixed");
  assert.deepEqual(setGroup(on, below.notes, false), start);
});
