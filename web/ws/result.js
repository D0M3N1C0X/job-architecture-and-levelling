// "Result": the grades of equal value, once the levels are settled. Until then a gate says why, as Tool 5 asks not to
// chase a total; whoever wants to look can.
import { stepPoints, total, grade, toBreak, overlooked, BOUNDARY } from "../committee.js";

export function result(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-result");
  let peek = false;

  // the closed roles with their points and grade, highest first; also what the documents use
  function rows() {
    const b = ctx.diff().bands, fin = ctx.finals(), dom = ctx.dominance(), others = D.weightings.filter((w) => D.factors.some((f) => w.weights[f.name] !== ctx.weights()[f.name])).slice(0, 2).map((w) => ({ name: w.name, steps: stepPoints(D.subfactors, w.weights) }));
    return ctx.closed().map((r) => {
      const levels = fin[r.id].levels, { points, grade: g } = ctx.score(r.id), edge = toBreak(points, b);
      return { r, levels, points, grade: g, edge, near: edge < BOUNDARY, first: ctx.first(r.id), others: others.map((o) => ({ name: o.name, grade: grade(total(levels, o.steps), b) })), dom: dom[r.id] };
    }).sort((x, y) => y.points - x.points || x.r.title.localeCompare(y.r.title));
  }
  ctx.rows = rows;
  ctx.otherName = (n) => t(n === "EU guidelines" ? "tEu" : n.startsWith("Kit") ? "tKit" : "tEqual");
  const from = (g, b) => (g === 1 ? 0 : b.start + (g - 1) * b.width);

  function render() {
    const all = ctx.state.roles.length, closed = ctx.closed().length;
    const head = `<div class="head"><h1>${esc(t("oTitle"))}</h1></div>`;
    if (closed < all && !peek) {
      root.innerHTML = `${head}<section class="s-card gate"><h2>${esc(t("oGateT"))}</h2><p>${esc(t("oGate", { a: closed, b: all }))}</p><div class="s-actions"><button type="button" class="s-btn is-primary" data-to="meeting">${esc(t("oBack"))}</button>${closed ? `<button type="button" class="s-btn" data-peek>${esc(t("oPeek"))}</button>` : ""}</div></section>`;
      return;
    }
    const rs = rows();
    if (!rs.length) { root.innerHTML = `${head}<p class="note">${esc(t("oNothing"))}</p>`; return; }
    const used = new Set(rs.map((x) => x.grade)).size, near = rs.filter((x) => x.near).length, moved = rs.filter((x) => x.first !== null && x.first !== x.grade).length, weigh = rs.filter((x) => x.others.some((o) => o.grade !== x.grade)).length;
    root.innerHTML = `${head}${closed < all ? `<p class="warn">${esc(t("oPartial", { a: closed, b: all }))}</p>` : ""}
      <p class="answer">${esc(t(used === 1 ? "oAnswer1" : "oAnswer", { a: rs.length, b: used }))}</p>
      <div class="s-kpis">${[["oNear", near, t("oNearD", { n: BOUNDARY })], ["oMoved", moved, t("oMovedD")], ["oWeights", weigh, t("oWeightsD")]].map(([k, v, d]) => `<div class="s-kpi"><div class="k">${esc(t(k))}</div><div class="v">${v}</div><div class="note">${esc(d)}</div></div>`).join("")}</div>
      <section class="s-card"><h2>${esc(t("oMap"))}</h2><p class="s-sub">${esc(t("oMapD"))}</p><div class="s-table-wrap" tabindex="0" role="region" aria-label="${esc(t("oMap"))}">${map(rs)}</div></section>
      <section class="s-card"><h2>${esc(t("oTable"))}</h2><div class="s-table-wrap" tabindex="0" role="region" aria-label="${esc(t("oTable"))}"><table class="s-table"><thead><tr><th class="l">${esc(t("tRole"))}</th><th>${esc(t("tPoints"))}</th><th>${esc(t("tGrade"))}</th><th>${esc(t("tFirst"))}</th><th>${esc(t("tEdge"))}</th>${rs[0].others.map((o) => `<th>${esc(ctx.otherName(o.name))}</th>`).join("")}<th class="l">${esc(t("tCheck"))}</th></tr></thead><tbody>${rs.map((x) => `<tr><td class="l">${esc(x.r.title)}<div class="s-why">${esc([x.r.family, x.r.level].filter(Boolean).join(" · "))}</div></td><td>${ctx.number(x.points)}</td><td><b>${x.grade}</b></td><td>${x.first ?? ""}</td><td>${Number.isFinite(x.edge) ? ctx.number(x.edge) : ""}</td>${x.others.map((o) => `<td>${o.grade}</td>`).join("")}<td class="l">${check(x)}</td></tr>`).join("")}</tbody></table></div></section>
      ${bias(rs)}
      <div class="next"><button type="button" class="s-btn is-primary" data-to="documents">${esc(t("oGo"))}</button></div>`;
  }
  const check = (x) => (x.near ? `<span class="s-pill is-high">${esc(t("cNear"))}</span>` : x.others.some((o) => o.grade !== x.grade) ? `<span class="s-pill is-medium">${esc(t("cMoves"))}</span>` : `<span class="s-pill is-ok">${esc(t("cStable"))}</span>`);

  // ---- the map: a line per family, a stop per role, the bands behind. The highest points are at the top.
  function map(rs) {
    const b = ctx.diff().bands, fams = [...new Set(ctx.state.roles.map((r) => r.family))].filter((f) => rs.some((x) => x.r.family === f)), col = 172, left = 118, top = 64;
    const grades = [...new Set(rs.map((x) => x.grade))], gLow = Math.min(...grades), gHigh = Math.max(...grades);
    const lo = Math.min(gLow > 1 ? from(gLow, b) : Infinity, Math.min(...rs.map((x) => x.points)) - 30), hi = Math.max(b.start + gHigh * b.width, Math.max(...rs.map((x) => x.points)) + 15);
    const scale = Math.max(0.75, 74 / b.width), H = top + (hi - lo) * scale + 20, W = left + fams.length * col + 10, y = (p) => top + (hi - p) * scale;
    const stripes = Array.from({ length: gHigh - gLow + 1 }, (_, k) => gLow + k).map((g) => { const y1 = y(g === gHigh ? hi : b.start + g * b.width), y2 = y(g === gLow ? lo : from(g, b)); return `<g class="band ${g % 2 ? "" : "is-alt"}"><rect x="0" y="${y1}" width="${W}" height="${y2 - y1}"/><text class="g" x="14" y="${y1 + 24}">${esc(t("oGrade", { g }))}</text>${g > 1 ? `<text class="p" x="14" y="${y1 + 42}">${esc(t("oFrom", { p: ctx.number(from(g, b)) }))}</text>` : ""}</g>`; }).join("");
    const wrap = (s) => { const out = [""]; for (const w of s.split(/\s+/)) { if ((`${out.at(-1)} ${w}`).trim().length > 19 && out.at(-1)) out.push(w); else out[out.length - 1] = `${out.at(-1)} ${w}`.trim(); } return out.length > 2 ? [out[0], `${out[1].slice(0, 17)}…`] : out; };
    const lines = fams.map((f, k) => {
      const x = left + k * col + 26, on = rs.filter((r) => r.r.family === f), ys = on.map((r) => y(r.points));
      let floor = -Infinity;       // labels go down a little when two stops are close, and stay tied to their stop
      const stops = on.map((r) => { const cy = y(r.points), ls = wrap(r.r.title), ly = Math.max(cy - (ls.length - 1) * 7.5 + 4.5, floor); floor = ly + ls.length * 15 + 3;
        return `<g class="stop ${r.near ? "is-near" : ""}"><title>${esc(`${ctx.roleName(r.r)}: ${ctx.number(r.points)}, ${t("oGrade", { g: r.grade })}${r.near ? `, ${t("cNear")}` : ""}`)}</title><circle cx="${x}" cy="${cy}" r="8"/><text>${ls.map((s, n) => `<tspan x="${x + 16}" y="${ly + n * 15}">${esc(s)}</tspan>`).join("")}</text></g>`; }).join("");
      return `<g class="fam l${k % 8}"><path d="M${x} ${top - 22}V${Math.max(...ys)}"/><text class="name" x="${x - 8}" y="${top - 34}">${esc((f || t("oNoFamily")).slice(0, 20))}</text>${stops}</g>`;
    }).join("");
    return `<svg class="ladder" viewBox="0 0 ${W} ${H}" style="min-width:${Math.min(W, 1040)}px" role="img" aria-label="${esc(t("oMapD"))}">${stripes}${lines}</svg>`;
  }

  function bias(rs) {
    const head = `<section class="s-card"><h2>${esc(t("oBias"))}</h2><p class="s-sub">${esc(t("oBiasD"))}</p>`, dom = ctx.dominance(), w = rs.filter((x) => x.dom === "women").length, m = rs.filter((x) => x.dom === "men").length;
    if (!w || !m) return `${head}<p class="note">${esc(t("oBiasNo"))}</p></section>`;
    const o = overlooked(Object.fromEntries(rs.map((x) => [x.r.id, x.levels])), D.subfactors, ctx.weights(), ctx.diff().bands, dom);
    return `${head}<div class="s-table-wrap" tabindex="0" role="region" aria-label="${esc(t("oBias"))}"><table class="s-table"><thead><tr><th class="l">${esc(t("bCrit"))}</th><th>${esc(t("bW"))}</th><th>${esc(t("bWd"))}</th><th>${esc(t("bM"))}</th><th>${esc(t("bWd"))}</th></tr></thead><tbody>${o.map((x) => `<tr><td class="l">${x.code} ${esc(ctx.sf(D.subfactors.find((s) => s.code === x.code)))}</td><td>${ctx.percent(x.women, 1)}</td><td>${x.women_down}</td><td>${ctx.percent(x.men, 1)}</td><td>${x.men_down}</td></tr>`).join("")}</tbody></table></div><p class="note">${esc(t("bN", { w, m }))}</p></section>`;
  }
  root.addEventListener("click", (e) => {
    const to = e.target.closest("[data-to]");
    if (to) ctx.go(to.dataset.to);
    if (e.target.closest("[data-peek]")) { peek = true; render(); }
  });
  return { render };
}
