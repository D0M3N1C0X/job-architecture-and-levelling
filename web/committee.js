// The committee's arithmetic, the same as src/committee.py: where the members differ, whether a difference counts for
// the grade, how far they agree, and the bias tests on the levels they settle. Tool 5 of the EU guidelines sets the
// rules: members score alone, equal levels are agreed, every difference is discussed.
// No page code here: tests/js/check_committee.mjs runs it in Node against the vectors Python wrote.
export const TOTAL = 1200, GRADE_WIDTH = 90, GRADE_FROM = 240, BOUNDARY = 12, DOMINATED = 0.6;
export const OVERLOOKED = ["1.2", "1.5", "2.1", "3.2", "3.3", "4.1"];
export const TOOL5 = { start: 0, width: 120, n: 10, closed: true };

const tidy = (x) => Math.floor(x * 1e6 + 0.5) / 1e6;
const sum = (xs) => xs.reduce((a, x) => a + x, 0);

// Points of one level on each subfactor under a factor weighting; a dropped subfactor's points go to its factor.
export function stepPoints(subfactors, weights, drop = null) {
  return subfactors.map((s) => {
    const inFactor = sum(subfactors.filter((x) => x.factor === s.factor && x.code !== drop).map((x) => x.points));
    return (s.code === drop ? 0 : s.points / inFactor * weights[s.factor] * TOTAL / 100) / s.max_level;
  });
}
export const total = (levels, steps) => tidy(levels.reduce((t, l, i) => t + l * steps[i], 0));

export function median(values) {
  const v = [...values].sort((a, b) => a - b), n = v.length;
  return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2;
}

// What the chair reads out for one subfactor of one role: how many members gave each level, never who.
export function spread(given) {
  const values = [...given].sort((a, b) => a - b), n = values.length, min = values[0], max = values[n - 1];
  const majority = values.find((v) => values.filter((x) => x === v).length * 2 > n) ?? null;
  return { values, n, min, max, median: median(values), majority, state: min === max ? "agreed" : max - min === 1 ? "near" : "apart" };
}

// ---- grades ----------------------------------------------------------------------------------------------------------
export const bands = (start, width, highest) => ({ start, width, n: Math.max(1, Math.floor((highest - start) / width) + 1) });
export function placeBands(points) {
  const low = Math.min(...points), high = Math.max(...points);
  const first = GRADE_FROM + Math.floor((low - GRADE_FROM) / GRADE_WIDTH) * GRADE_WIDTH;
  let best = null, fewest = Infinity;
  for (let start = first; start < first + GRADE_WIDTH; start += 5) {
    const b = bands(start, GRADE_WIDTH, high), near = points.filter((p) => toBreak(p, b) < BOUNDARY).length;
    if (near < fewest) { fewest = near; best = b; }
  }
  return best;
}
export function grade(p, b) {
  const x = (p - b.start) / b.width;
  return Math.min(b.n, Math.max(1, b.closed ? Math.ceil(x) : Math.floor(x) + 1));
}
export function toBreak(p, b) {
  let near = Infinity;
  for (let k = 1; k < b.n; k++) near = Math.min(near, Math.abs(p - (b.start + k * b.width)));
  return near === Infinity ? near : tidy(near);
}

// ---- the committee ---------------------------------------------------------------------------------------------------
const scored = (scores, members, role, i) => members.map((m) => scores[m]?.[role]?.[i]).filter((v) => v !== null && v !== undefined);

// Every subfactor of every role: the spread, and whether settling it at one end or the other, with every other subfactor
// at its median, would put the role in another grade. The bands come from the medians, before any decision.
export function differences(roles, members, scores, steps, rule = null) {
  const cells = Object.fromEntries(roles.map((r) => [r, steps.map((_, i) => { const v = scored(scores, members, r, i); return v.length ? spread(v) : null; })]));
  const first = {};
  for (const r of roles) if (cells[r].every(Boolean)) first[r] = total(cells[r].map((c) => c.median), steps);
  const points = Object.values(first), b = rule || (points.length ? placeBands(points) : bands(GRADE_FROM, GRADE_WIDTH, TOTAL));
  for (const r of roles) cells[r].forEach((c, i) => {
    if (!c) return;
    c.counts = r in first && c.state !== "agreed" && [c.min, c.max].some((v) => grade(tidy(first[r] + (v - c.median) * steps[i]), b) !== grade(first[r], b));
  });
  return { cells, first, bands: b };
}

// Of every pair of members on every role: how many gave the same level, and how many within one level.
export function agreement(cells, i = null) {
  let pairs = 0, same = 0, close = 0;
  for (const row of Object.values(cells)) for (const c of i === null ? row : [row[i]]) {
    if (!c) continue;
    for (let a = 0; a < c.n; a++) for (let z = a + 1; z < c.n; z++) { pairs++; same += c.values[a] === c.values[z]; close += c.values[z] - c.values[a] <= 1; }
  }
  return { pairs, same, close };
}

// Tool 5: women-dominated from 60% women, men-dominated from 60% men.
export function dominance(women, men) {
  const n = (women || 0) + (men || 0);
  return !n ? "" : women / n >= DOMINATED ? "women" : men / n >= DOMINATED ? "men" : "mixed";
}

// Each member's points against the average of the others on the same roles, women- and men-dominated roles apart.
export function leaning(roles, members, scores, steps, dom) {
  const full = (m, r) => { const v = scores[m]?.[r]; return v && v.every((x) => x !== null && x !== undefined) ? v : null; };
  return Object.fromEntries(members.map((m) => {
    const gaps = { women: [], men: [] };
    for (const r of roles) {
      const mine = full(m, r), others = members.filter((x) => x !== m).map((x) => full(x, r)).filter(Boolean);
      if (gaps[dom[r]] && mine && others.length) gaps[dom[r]].push(total(mine, steps) - sum(others.map((v) => total(v, steps))) / others.length);
    }
    return [m, Object.fromEntries(Object.entries(gaps).map(([k, g]) => [k, g.length ? tidy(sum(g) / g.length) : null]))];
  }));
}

// Leave one out: the share of a role's points that rests on each often overlooked subfactor, and the roles that would
// fall a grade without it, by who holds them.
export function overlooked(levels, subfactors, weights, b, dom) {
  const base = stepPoints(subfactors, weights);
  return OVERLOOKED.map((code) => {
    const i = subfactors.findIndex((s) => s.code === code), without = stepPoints(subfactors, weights, code), row = { code };
    for (const who of ["women", "men"]) {
      const rs = Object.keys(levels).filter((r) => dom[r] === who && total(levels[r], base) > 0);
      row[who] = rs.length ? tidy(sum(rs.map((r) => levels[r][i] * base[i] / total(levels[r], base))) / rs.length) : null;
      row[`${who}_down`] = rs.filter((r) => grade(total(levels[r], without), b) < grade(total(levels[r], base), b)).length;
    }
    return row;
  });
}

// ---- the meeting -----------------------------------------------------------------------------------------------------
// The level the committee settled on, or null: a decision wins; without one, only a level everybody gave stands.
// A decision counts once its reason is written; the ones confirmed together carry theirs by definition.
export function settled(cell, decision) {
  if (decision) return !decision.parked && Number.isInteger(decision.level) && (decision.how === "together" || String(decision.reason || "").trim()) ? decision.level : null;
  return cell?.state === "agreed" ? cell.min : null;
}
// What the committee can confirm in one go: one level apart, most members on the same level, and no grade at stake.
export const easy = (cell, decision) => !decision && cell?.state === "near" && cell.majority !== null && !cell.counts;
