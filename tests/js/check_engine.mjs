// Recomputes with web/engine.js every case src/tool_reference.py computed with model.py, and fails at the first
// difference. The 36 roles also go through the tool's own file path: web/sample_roles.csv, column matching and
// level parsing, as a user's file would.
import { readFileSync } from "node:fs";
import { score, levelRows, fields, parseLevel, summarise, matrix } from "../../web/engine.js";
import { parseCsv, matchColumns, applyMapping } from "../../web/design/table.js";

const root = new URL("../../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const D = JSON.parse(read("web/data.json"));
const V = JSON.parse(read("tests/fixtures/js_vectors.json"));
let checks = 0, failures = 0;
const fail = (what) => { failures++; if (failures <= 25) console.error("difference:", what); };
const near = (a, b, what) => { checks++; if (!(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)))) fail(`${what}: ${a} vs ${b}`); };
const same = (a, b, what) => { checks++; if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${what}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`); };

same(D.bands.breaks, V.bands.breaks, "bands");
for (const c of V.cases) {
  const s = score(D, c.levels);
  c.points.forEach((p, i) => near(s.points[i], p, `${c.name} ${D.subfactors[i].code}`));
  near(s.total, c.total, `${c.name} total`);
  for (const [f, v] of Object.entries(c.by_factor)) near(s.byFactor[f], v, `${c.name} ${f}`);
  same(s.grade, c.grade, `${c.name} grade`);
  near(s.toBreak, c.to_break, `${c.name} to break`);
  same(s.nearBreak, c.near_break, `${c.name} near break`);
  for (const [w, v] of Object.entries(c.weightings)) {
    near(s.weightings[w].total, v.total, `${c.name} ${w} total`);
    same(s.weightings[w].grade, v.grade, `${c.name} ${w} grade`);
  }
}

// The example file, read the way the page reads a user's file
const { headers, rows } = parseCsv(read("web/sample_roles.csv"));
const { mapping, missing } = matchColumns(headers, fields(D));
same(missing, [], "sample columns all matched");
const { roles, errors } = levelRows(D, applyMapping(rows, mapping));
same(errors, [], "sample rows all readable");
same(roles.length, D.roles.length, "sample roles");
roles.forEach((r, i) => { same(r.grade, D.roles[i].grade, `${r.role} grade from the file`); near(r.total, D.roles[i].points, `${r.role} points from the file`); });
const sm = summarise(D, roles);
same(sm.nearBreak, V.cases.slice(0, D.roles.length).filter((c) => c.near_break).length, "near-break count");
same(sm.byGrade.reduce((a, x) => a + x, 0), D.roles.length, "every role in a grade");
const mx = matrix(D, roles);
same(mx.families, D.families, "matrix families");
same(mx.cells.flat(2).length, D.roles.length, "every role in the matrix once");

// Italian headers match too
const itHeaders = ["Ruolo", "Famiglia", ...D.subfactors.map((s) => `${s.code} ${D.it.subfactors[s.code].name}`)];
same(matchColumns(itHeaders, fields(D)).missing, [], "Italian headers");

// Levels the way spreadsheets write them, and the ones that must be refused
for (const [v, want] of [["3", 3], [3, 3], ["3.0", 3], ["3,0", 3], [" 2 ", 2], ["0", 0], ["5", 5]]) same(parseLevel(v, 5), want, `level ${v}`);
for (const v of ["6", "-1", "2.5", "two", "", null, undefined]) same(parseLevel(v, 5), undefined, `refused ${v}`);
const bad = levelRows(D, [{ role: "", "1.1": "1" }, { role: "X", ...Object.fromEntries(D.subfactors.map((s) => [s.code, "1"])), "2.1": "9" }]);
same(bad.roles.length, 0, "bad rows scored");
same(bad.errors.map((e) => [e.row, e.field]), [[2, "role"], [3, "2.1"]], "bad rows reported");

// Every piece of text has its Italian
for (const s of D.subfactors) {
  same(D.it.levels[s.code]?.length, s.levels.length, `Italian levels for ${s.code}`);
  same(typeof D.it.subfactors[s.code]?.name, "string", `Italian name for ${s.code}`);
}
for (const r of D.roles) same(typeof D.it.roles[r.role]?.title, "string", `Italian title for ${r.role}`);
for (const f of D.families) same(typeof D.it.families[f], "string", `Italian family ${f}`);
for (const f of D.factors) same(typeof D.it.factors[f.name], "string", `Italian factor ${f.name}`);

console.log(`${checks - failures} of ${checks} values agree with Python in ${V.cases.length} cases`);
process.exit(failures ? 1 : 0);
