// The role leveller's arithmetic, the same as src/model.py: points = level / top level x subfactor points, grades
// are equal-width bands, a role closer than `boundary` points to a break goes back to the committee. Another
// weighting rescales each subfactor's points inside its factor, as model.subfactor_points does.
// No page code here: tests/js/check_engine.mjs runs it in Node against the vectors Python wrote.

// Points per subfactor under a factor weighting, in the order of D.subfactors.
export function subfactorPoints(D, weights) {
  return D.subfactors.map((s) => {
    const inFactor = D.subfactors.filter((x) => x.factor === s.factor).reduce((a, x) => a + x.points, 0);
    return s.points / inFactor * weights[s.factor] * D.total / 100;
  });
}

export const grade = (p, b) => Math.min(b.n, Math.max(1, Math.floor((p - b.start) / b.width) + 1));
export const toBreak = (p, b) => Math.min(...b.breaks.map((x) => Math.abs(p - x)));

const sum = (xs) => xs.reduce((a, x) => a + x, 0);
const euWeights = (D) => Object.fromEntries(D.factors.map((f) => [f.name, f.weight]));

// Everything the page shows for one set of levels.
export function score(D, levels) {
  const sp = subfactorPoints(D, euWeights(D));
  const points = levels.map((l, i) => l / D.subfactors[i].max_level * sp[i]);
  const total = sum(points);
  const byFactor = Object.fromEntries(D.factors.map((f) => [f.name,
    sum(points.filter((_, i) => D.subfactors[i].factor === f.name))]));
  const edge = toBreak(total, D.bands);
  const weightings = Object.fromEntries(D.weightings.map((w) => {
    const wp = subfactorPoints(D, w.weights);
    const t = sum(levels.map((l, i) => l / D.subfactors[i].max_level * wp[i]));
    return [w.name, { total: t, grade: grade(t, D.bands) }];
  }));
  return { points, total, byFactor, grade: grade(total, D.bands), toBreak: edge, nearBreak: edge < D.bands.boundary, weightings };
}

// The reference roles in a grade: the roles of equal value.
export const peers = (D, g, except) => D.roles.filter((r) => r.grade === g && r.role !== except);

// ---- A file of roles ------------------------------------------------------------------------------------------
// One row per role: a name, optionally a family, and a level on each of the 14 subfactors. A column matches a
// subfactor by its code ("1.1"), its name ("Knowledge"), both ("1.1 Knowledge"), or the Italian name.
export function fields(D) {
  const it = D.it?.subfactors || {};
  return [
    { key: "role", required: true, aliases: ["role", "title", "job", "job title", "position", "ruolo", "posizione", "mansione", "profilo"] },
    { key: "family", required: false, aliases: ["family", "job family", "department", "function", "famiglia", "area", "funzione", "reparto"] },
    ...D.subfactors.map((s) => ({
      key: s.code, required: true,
      aliases: [s.code, s.name, `${s.code} ${s.name}`, it[s.code]?.name, it[s.code] ? `${s.code} ${it[s.code].name}` : null].filter(Boolean),
    })),
  ];
}

// Reads a level the way spreadsheets write it: 3, "3", "3.0", "3,0". Anything else, or out of range, is an error.
export function parseLevel(v, max) {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!/^\d+(\.0+)?$/.test(s)) return undefined;
  const n = Number(s);
  return n >= 0 && n <= max ? n : undefined;
}

// Scores every readable row; unreadable ones come back as errors with the row number as the file shows it
// (header = row 1), never silently dropped.
export function levelRows(D, rows) {
  const out = [], errors = [];
  rows.forEach((r, i) => {
    const name = String(r.role ?? "").trim();
    if (!name) { errors.push({ row: i + 2, field: "role", value: "" }); return; }
    const levels = [];
    for (const s of D.subfactors) {
      const l = parseLevel(r[s.code], s.max_level);
      if (l === undefined) { errors.push({ row: i + 2, field: s.code, value: String(r[s.code] ?? ""), max: s.max_level }); return; }
      levels.push(l);
    }
    out.push({ role: name, family: String(r.family ?? "").trim(), levels, ...score(D, levels) });
  });
  return { roles: out, errors };
}

// Summary of a scored file: grades used, near-break roles, roles another weighting would move.
export function summarise(D, roles) {
  const moved = (r) => D.weightings.some((w) => r.weightings[w.name].grade !== r.grade);
  const byGrade = Array.from({ length: D.bands.n }, (_, k) => roles.filter((r) => r.grade === k + 1).length);
  return {
    roles: roles.length,
    gradesUsed: byGrade.filter((n) => n > 0).length,
    nearBreak: roles.filter((r) => r.nearBreak).length,
    moved: roles.filter(moved).length,
    byGrade,
  };
}

// The job architecture: grades down (highest first), families across, role names in the cells.
export function matrix(D, roles) {
  const families = [...new Set(roles.map((r) => r.family || "—"))];
  const order = D.families.filter((f) => families.includes(f)).concat(families.filter((f) => !D.families.includes(f)));
  const grades = Array.from({ length: D.bands.n }, (_, k) => D.bands.n - k);
  return { families: order, grades, cells: grades.map((g) => order.map((f) =>
    roles.filter((r) => r.grade === g && (r.family || "—") === f).map((r) => r.role))) };
}
