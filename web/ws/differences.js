// "Differences": where the members disagree, before anything is decided. Levels and counts only, never names, and no
// points: what could move a grade is marked, not in which direction.
import { agreement, leaning } from "../committee.js";

export function gaps(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-differences");
  let only = true;
  const LEAN = 12;          // a sheet stands out when it is this many points (1% of the scale) harder on women-dominated roles

  function render() {
    const s = ctx.state;
    if (!ctx.comparable()) { root.innerHTML = `<div class="head"><h1>${esc(t("dTitle"))}</h1><p>${esc(t("dNeed"))}</p></div><div class="s-actions"><button type="button" class="s-btn is-primary" data-to="sheets">${esc(t("eBack"))}</button></div>`; return; }
    const { cells } = ctx.diff(), flat = Object.values(cells).flat().filter(Boolean), talk = flat.filter((c) => c.state !== "agreed"), counts = talk.filter((c) => c.counts).length, a = agreement(cells);
    const wait = s.members.filter((m) => !ctx.progress(m.id).complete).length;
    root.innerHTML = `<div class="head"><h1>${esc(t("dTitle"))}</h1></div>${wait ? `<p class="warn">${esc(t(wait === 1 ? "dMissing1" : "dMissing", { n: wait }))}</p>` : ""}
      <p class="answer">${esc(!talk.length ? t("dNone") : talk.length === 1 ? t("dOne", { b: ctx.number(flat.length) }) : t(counts ? "dAnswer" : "dAnswer0", { a: ctx.number(talk.length), b: ctx.number(flat.length), c: counts }))}</p>
      <div class="s-kpis">${[["kSame", ctx.percent(a.same / a.pairs), "kSameD"], ["kClose", ctx.percent(a.close / a.pairs), ""], ["kToDiscuss", ctx.number(talk.length), "kToDiscussD"], ["kCounts", ctx.number(counts), "kCountsD"]].map(([k, v, d]) => `<div class="s-kpi"><div class="k">${esc(t(k))}</div><div class="v">${esc(v)}</div>${d ? `<div class="note">${esc(t(d, { n: ctx.number(flat.length) }))}</div>` : ""}</div>`).join("")}</div>
      <section class="s-card"><h2>${esc(t("dMap"))}</h2><p class="s-sub">${esc(t("dMapD"))}</p>
        <div class="legend">${[["is-same", "lSame"], ["is-near", "lNear"], ["is-apart", "lApart"], ["is-near is-count", "lCounts"], ["is-near is-decided", "lDecided"], ["is-none", "lEmpty"]].map(([c, k]) => `<span><i class="sq ${c}"></i>${esc(t(k))}</span>`).join("")}</div>
        <label class="tick"><input type="checkbox" id="only" ${only ? "checked" : ""}>${esc(t("dOnly"))}</label>
        <div class="s-table-wrap" id="grid-wrap" tabindex="0" role="region" aria-label="${esc(t("dMap"))}">${grid()}</div></section>
      <section class="s-card"><h2>${esc(t("dBy"))}</h2><p class="s-sub">${esc(t("dByD"))}</p><ul class="agree">${D.subfactors.map((x, i) => [x, agreement(cells, i)]).filter(([, g]) => g.pairs).sort(([, p], [, q]) => p.same / p.pairs - q.same / q.pairs).map(([x, g]) => `<li><span>${x.code} ${esc(ctx.sf(x))}</span><span class="meter"><i style="width:${(100 * g.same) / g.pairs}%"></i></span><b>${ctx.percent(g.same / g.pairs)}</b></li>`).join("")}</ul></section>
      ${lean()}
      <div class="next"><button type="button" class="s-btn is-primary" data-to="meeting">${esc(t("dGo"))}</button></div>`;
  }
  function grid() {
    const { cells } = ctx.diff(), fin = ctx.finals(), rs = ctx.state.roles.filter((r) => !only || cells[r.id].some((c) => c && c.state !== "agreed"));
    if (!rs.length) return `<p class="note">${esc(t("dNone"))}</p>`;
    const cell = (r, x, i) => {
      const c = cells[r.id][i];
      if (!c) return `<td><i class="sq is-none" title="${esc(t("lEmpty"))}"></i></td>`;
      const done = ctx.state.decisions[r.id]?.[x.code] && fin[r.id].levels[i] !== null, what = t({ agreed: "lSame", near: "lNear", apart: "lApart" }[c.state]);
      const label = `${ctx.roleName(r)}, ${x.code} ${ctx.sf(x)}: ${what}${c.counts ? `, ${t("lCounts")}` : ""}${done ? `, ${t("lDecided")}` : ""}`;
      return c.state === "agreed" ? `<td><i class="sq is-same" title="${esc(label)}"></i></td>` : `<td><button type="button" class="sq is-${c.state} ${c.counts ? "is-count" : ""} ${done ? "is-decided" : ""}" data-r="${r.id}" data-i="${i}" title="${esc(label)}" aria-label="${esc(label)}"></button></td>`;
    };
    return `<table class="grid"><thead><tr><th class="l" scope="col">${esc(t("tRole"))}</th>${D.subfactors.map((x) => `<th scope="col"><abbr title="${esc(ctx.sf(x))}">${x.code}</abbr></th>`).join("")}</tr></thead><tbody>${rs.map((r) => `<tr><th class="l" scope="row">${esc(ctx.roleName(r))}</th>${D.subfactors.map((x, i) => cell(r, x, i)).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function lean() {
    const s = ctx.state, dom = ctx.dominance(), head = `<section class="s-card"><h2>${esc(t("dLean"))}</h2><p class="s-sub">${esc(t("dLeanD"))}</p>`;
    // ordered by the figures, so the letters say nothing about who sits where in the committee
    const rows = Object.values(leaning(s.roles.map((r) => r.id), s.members.map((m) => m.id), s.scores, ctx.steps(), dom)).filter((x) => x.women !== null).sort((a, b) => a.women - b.women);
    if (rows.length < 2) return `${head}<p class="note">${esc(t("dLeanNo"))}</p></section>`;
    const say = (v) => (v === null ? "" : Math.abs(v) < 0.5 ? t("equal") : t(v > 0 ? "more" : "less", { n: ctx.number(Math.abs(v), 0) })), w = rows[0], flag = w.women <= -LEAN && (w.men === null || w.men - w.women >= LEAN);
    const top = Math.max(30, ...rows.flatMap((x) => [Math.abs(x.women), Math.abs(x.men ?? 0)])), bar = (v) => (v === null ? "" : `<span class="dev"><i class="${v < 0 ? "is-less" : ""}" style="${v < 0 ? "right" : "left"}:50%;width:${(Math.abs(v) / top) * 50}%"></i></span><small>${esc(say(v))}</small>`);
    return `${head}<p class="${flag ? "warn" : "info"}">${esc(flag ? t("dLeanFlag", { a: ctx.number(-w.women, 0), b: w.men === null ? "" : say(w.men) }) : t("dLeanFine"))}</p>
      <div class="s-table-wrap"><table class="s-table lean"><thead><tr><th class="l"></th><th class="l">${esc(t("dWomen"))}</th><th class="l">${esc(t("dMen"))}</th></tr></thead><tbody>${rows.map((x, i) => `<tr><th class="l" scope="row">${esc(t("dSheet", { x: String.fromCharCode(65 + (i % 26)) }))}</th><td class="l">${bar(x.women)}</td><td class="l">${bar(x.men)}</td></tr>`).join("")}</tbody></table></div></section>`;
  }
  root.addEventListener("change", (e) => { if (e.target.id === "only") { only = e.target.checked; $("grid-wrap").innerHTML = grid(); } });
  root.addEventListener("click", (e) => {
    const c = e.target.closest("[data-r]"), to = e.target.closest("[data-to]");
    if (c) ctx.openPoint(c.dataset.r, Number(c.dataset.i));
    if (to) ctx.go(to.dataset.to);
  });
  return { render };
}
