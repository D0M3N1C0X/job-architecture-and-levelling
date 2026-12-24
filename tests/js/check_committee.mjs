// The committee's arithmetic in the browser gives Python's answers (src/committee.py), on the sample and on random
// committees of one to seven members, some with sheets left unfinished. Run: node tests/js/check_committee.mjs
import { readFileSync } from "node:fs";
import { stepPoints, differences, grade, toBreak, TOOL5, agreement, dominance, leaning, overlooked, settled, easy, spread } from "../../web/committee.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const V = read("../fixtures/committee_vectors.json"), D = read("../../web/data.json");
let checks = 0, failures = 0;
function same(a, b, where) {
  if (b !== null && typeof b === "object") {
    const ka = Object.keys(a ?? {}).sort(), kb = Object.keys(b).sort();
    if (ka.join() !== kb.join()) { failures++; checks++; console.error(`${where}: keys ${ka} != ${kb}`); return; }
    for (const k of kb) same(a[k], b[k], `${where}.${k}`);
    return;
  }
  checks++;
  const ok = typeof b === "number" && typeof a === "number" ? Math.abs(a - b) < 2e-6 : a === b;
  if (!ok) { failures++; if (failures < 20) console.error(`${where}: ${a} != ${b}`); }
}
for (const c of V.cases) {
  const w = c.want, steps = stepPoints(D.subfactors, c.weights), d = differences(c.roles, c.members, c.scores, steps), each = (f) => Object.fromEntries(Object.entries(d.first).map(([r, p]) => [r, f(p)]));
  const dom = Object.fromEntries(c.roles.map((r) => [r, dominance(c.women[r], c.men[r])]));
  same({ steps, cells: d.cells, first: d.first, bands: d.bands, grades: each((p) => grade(p, d.bands)), tool5: each((p) => grade(p, TOOL5)),
    to_break: each((p) => (d.bands.n < 2 ? null : toBreak(p, d.bands))), agreement: agreement(d.cells), by_subfactor: D.subfactors.map((_, i) => agreement(d.cells, i)),
    dominance: dom, leaning: leaning(c.roles, c.members, c.scores, steps, dom),
    overlooked: overlooked(Object.fromEntries(Object.keys(d.first).map((r) => [r, d.cells[r].map((x) => x.median)])), D.subfactors, c.weights, d.bands, dom) }, w, c.name);
}
// What settles a level, and what does not
const agreed = spread([3, 3, 3]), near = { ...spread([3, 3, 4]), counts: false }, apart = { ...spread([1, 3, 3]), counts: false };
same(settled(agreed), 3, "everybody gave 3");
same(settled(near), null, "a difference is never settled by itself");
same(settled(near, { level: 4, how: "consensus", reason: " " }), null, "no reason, no level");
same(settled(near, { level: 4, how: "consensus", reason: "the text says so" }), 4, "a decision with its reason");
same(settled(agreed, { parked: true, level: 3, how: "consensus", reason: "x" }), null, "parked");
same(settled(null, { level: 0, how: "consensus", reason: "x" }), 0, "level 0 is a level");
same([easy(near), easy(apart), easy({ ...near, counts: true }), easy(spread([3, 4])), easy(near, { parked: true })], [true, false, false, false, false], "what can be confirmed together");

console.log(`${checks - failures} of ${checks} values agree with Python in ${V.cases.length} committees`);
process.exit(failures ? 1 : 0);
