// "Meeting": one role at a time, the points where the members differ, the text of the levels, a decision with its reason.
// The levels come without names and no point or grade is shown, as Tool 5 asks.
import { easy } from "../committee.js";

export function meeting(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-meeting");
  let role = "", focus = -1, wide = new Set(), listed = false;
  const dec = (id = role) => ctx.state.decisions[id] || {}, code = (i) => D.subfactors[i].code;
  const cellOf = (i) => ctx.diff().cells[role][i];
  const easyOnes = () => ctx.state.roles.flatMap((r) => ctx.diff().cells[r.id].map((c, i) => (easy(c, dec(r.id)[code(i)]) ? { r, i, c } : null)).filter(Boolean));
  // the grade at stake first, then the widest gaps
  const order = (a, b) => { const x = cellOf(a), y = cellOf(b); return (y?.counts || 0) - (x?.counts || 0) || (y ? y.max - y.min : 0) - (x ? x.max - x.min : 0) || a - b; };

  function render() {
    if (!ctx.comparable() && !Object.keys(ctx.state.decisions).length) { root.innerHTML = `<div class="head"><h1>${esc(t("mTitle"))}</h1><p>${esc(t("dNeed"))}</p></div><div class="s-actions"><button type="button" class="s-btn is-primary" data-to="sheets">${esc(t("eBack"))}</button></div>`; return; }
    const fin = ctx.finals();
    if (!ctx.role(role)) role = (ctx.state.roles.find((r) => fin[r.id].open.some((i) => !dec(r.id)[code(i)]?.parked) && !fin[r.id].unscored) || ctx.state.roles.find((r) => !fin[r.id].closed) || ctx.state.roles[0]).id;
    root.innerHTML = `<div class="head"><h1>${esc(t("mTitle"))}</h1><p>${esc(t("mLead"))}</p></div><div class="progress" id="meet-meter"></div><div id="together"></div>
      <div class="meet"><nav class="agenda" aria-label="${esc(t("mPick"))}" id="agenda"></nav><div id="table"></div></div>`;
    frame(); drawRole();
    if (focus >= 0) { const el = root.querySelector(`[data-p="${focus}"]`); el?.closest("details")?.setAttribute("open", ""); el?.scrollIntoView({ block: "start" }); focus = -1; }
  }
  function frame() {
    const p = ctx.points(), fin = ctx.finals(), e = easyOnes();
    $("meet-meter").innerHTML = `<span>${esc(t("mDone", { a: ctx.number(p.done), b: ctx.number(p.all) }))}</span><span class="meter"><i style="width:${p.all ? (100 * p.done) / p.all : 100}%"></i></span>`;
    $("together").innerHTML = e.length ? `<section class="s-card together"><h2>${esc(t("mTogether"))}</h2><p>${esc(t(e.length === 1 ? "mTogether1" : "mTogetherD", { n: e.length }))}</p><details ${listed ? "open" : ""} id="easy-list"><summary>${esc(t("mTogetherSee"))}</summary><ul>${e.map(({ r, i, c }) => `<li>${esc(ctx.roleName(r))}, ${code(i)} ${esc(ctx.sf(D.subfactors[i]))}: <b>${esc(t("ePick", { l: c.majority }))}</b>, ${esc(ctx.level(D.subfactors[i], c.majority))}</li>`).join("")}</ul></details><div class="s-actions"><button type="button" class="s-btn" data-together>${esc(t("mTogetherDo"))}</button></div></section>` : "";
    const state = (r) => { const f = fin[r.id], left = f.open.filter((i) => !dec(r.id)[code(i)]?.parked).length; return f.closed ? ["is-closed", t("mClosed")] : f.unscored ? ["is-none", t("sNot")] : left ? ["is-left", `${left} ${t("mOpen")}`] : ["is-wait", t("mParked")]; };
    $("agenda").innerHTML = `<label class="s-field only-narrow"><span>${esc(t("eRole"))}</span><select id="agenda-pick">${ctx.state.roles.map((r) => `<option value="${r.id}" ${r.id === role ? "selected" : ""}>${esc(ctx.roleName(r))}: ${esc(state(r)[1])}</option>`).join("")}</select></label>
      <ol class="only-wide">${ctx.state.roles.map((r) => { const [c, l] = state(r); return `<li><button type="button" class="${c}" data-role="${r.id}" ${r.id === role ? 'aria-current="true"' : ""}><span>${esc(ctx.roleName(r))}</span><small>${esc(l)}</small></button></li>`; }).join("")}</ol>`;
    const cur = $("agenda").querySelector('ol [aria-current]'), box = $("agenda").querySelector("ol");
    if (cur && box.clientHeight) box.scrollTop = cur.offsetTop - box.clientHeight / 2;
  }

  const said = (c) => c.values.reduce((m, v) => m.set(v, (m.get(v) || 0) + 1), new Map());
  const notes = (i) => ctx.state.members.map((m) => [ctx.state.scores[m.id]?.[role]?.[i], ctx.state.notes[m.id]?.[role]?.[code(i)]]).filter(([v, n]) => n && v !== null && v !== undefined).sort((a, b) => a[0] - b[0]);
  function point(i) {
    const s = D.subfactors[i], c = cellOf(i), d = dec()[s.code], votes = c ? said(c) : new Map(), k = `p${i}`, lo = c ? c.min : 0, hi = c ? c.max : s.max_level, all = wide.has(`${role}.${i}`) || !c || (d && Number.isInteger(d.level) && (d.level < lo || d.level > hi));
    const settledNow = ctx.finals()[role].levels[i] !== null;
    const levels = s.levels.map((_, l) => l).filter((l) => all || (l >= lo && l <= hi)).map((l) => `<label class="${votes.has(l) ? "has" : ""}"><input type="radio" name="${k}" value="${l}" ${d?.level === l ? "checked" : ""}><span><b><i>${l}</i>${esc(ctx.level(s, l))}</b>${ctx.levelText(s, l) ? `<small>${esc(ctx.levelText(s, l))}</small>` : ""}</span><em class="votes" ${votes.has(l) ? `role="img" aria-label="${esc(votes.get(l) === 1 ? t("mSaid1", { l }) : t("mSaid", { n: votes.get(l), l }))}"` : ""}>${"<i></i>".repeat(votes.get(l) || 0)}</em></label>`).join("");
    const ns = notes(i), parked = d?.parked === true;
    return `<article class="point ${settledNow ? "is-done" : parked ? "is-wait" : ""}" data-p="${i}"><header><h3><b>${s.code}</b> ${esc(ctx.sf(s))}</h3>${c?.counts ? `<span class="tag">${esc(t("mCounts"))}</span>` : ""}</header><p class="def">${esc(ctx.sfDef(s))}</p>
      ${parked ? `<div class="s-field"><label for="${k}-r">${esc(t("mPark"))}</label><textarea id="${k}-r" data-f="reason" rows="2" maxlength="2000">${esc(d.reason)}</textarea><small>${esc(t("mParkH"))}</small></div><div class="s-actions"><button type="button" class="s-btn is-small" data-undo>${esc(t("mUnpark"))}</button></div>` : `
      <div class="levels" role="radiogroup" aria-label="${s.code} ${esc(ctx.sf(s))}">${levels}</div>${c && (lo > 0 || hi < s.max_level) && !(all && !wide.has(`${role}.${i}`)) ? `<button type="button" class="link" data-wide>${esc(t(all ? "mLess" : "mAll"))}</button>` : ""}
      ${ns.length ? `<div class="says"><h4>${esc(t("mNotes"))}</h4><ul>${ns.map(([v, n]) => `<li><b>${esc(t("ePick", { l: v }))}</b> ${esc(n)}</li>`).join("")}</ul></div>` : ""}
      ${Number.isInteger(d?.level) ? `<div class="s-field"><label for="${k}-r">${esc(t("mReason"))}</label><textarea id="${k}-r" data-f="reason" rows="2" maxlength="2000">${esc(d.reason || "")}</textarea><small>${esc(t("mReasonH"))}</small></div>
      <div class="how"><span>${esc(t("mHow"))}</span>${[["consensus", "hConsensus"], ["majority", "hMajority"]].map(([v, l]) => `<label class="tick"><input type="radio" name="${k}-h" data-how value="${v}" ${(d.how === "majority" ? "majority" : "consensus") === v ? "checked" : ""}>${esc(t(l))}</label>`).join("")}</div>
      ${d.how === "majority" ? `<div class="s-field"><label for="${k}-d">${esc(t("mDissent"))}</label><textarea id="${k}-d" data-f="dissent" rows="2" maxlength="2000">${esc(d.dissent || "")}</textarea><small>${esc(t("mDissentH"))}</small></div>` : ""}<p class="note" data-hint ${settledNow ? "hidden" : ""}>${esc(t("mNoReason"))}</p>` : ""}
      <div class="s-actions">${d ? `<button type="button" class="s-btn is-small" data-undo>${esc(t("mUndo"))}</button>` : ""}<button type="button" class="s-btn is-small" data-park>${esc(t("mPark"))}</button></div>`}</article>`;
  }
  // a settled point, in one line
  const line = (i) => { const s = D.subfactors[i], d = dec()[s.code], l = ctx.finals()[role].levels[i], how = d ? t({ consensus: "hConsensus", majority: "hMajority", together: "hTogether" }[d.how]) : t("hSame");
    return `<li data-p="${i}"><div><b>${s.code} ${esc(ctx.sf(s))}</b> <span class="lv"><i>${l}</i>${esc(ctx.level(s, l))}</span><small>${esc(how)}${d?.reason ? `. ${esc(d.reason)}` : ""}${d?.dissent ? ` <em>${esc(t("mDissent"))}: ${esc(d.dissent)}</em>` : ""}</small></div><button type="button" class="s-btn is-small" ${d ? "data-undo" : "data-reopen"}>${esc(t(d ? "mUndo" : "mReopen"))}</button></li>`; };

  let live = new Set();      // points decided while this role is on the table stay open, so the text does not vanish while it is written
  function drawRole() {
    const r = ctx.role(role), f = ctx.finals()[role], show = [...new Set([...f.open, ...[...live].filter((x) => x.startsWith(`${role}.`)).map((x) => Number(x.split(".")[1]))])].sort(order), rest = D.subfactors.map((_, i) => i).filter((i) => !show.includes(i));
    $("table").innerHTML = `<section class="s-card job"><h2>${esc(r.title)}</h2><p class="s-sub">${esc([r.family, r.level].filter(Boolean).join(" · "))}</p><p class="profile">${esc(r.profile)}</p></section>
      ${f.unscored ? `<p class="warn">${esc(t("mUnscored"))}</p>` : show.length ? "" : `<p class="info">${esc(t("mNothing"))}</p>`}${show.map(point).join("")}
      ${rest.length ? `<details class="s-card done" ${show.length ? "" : "open"}><summary>${esc(t("mSettled", { n: rest.length }))}</summary><ul class="settled">${rest.map(line).join("")}</ul></details>` : ""}<div id="after"></div>`;
    after();
  }
  function after() {
    const fin = ctx.finals(), rs = ctx.state.roles, at = rs.findIndex((r) => r.id === role), n = [...rs.slice(at + 1), ...rs.slice(0, at)].find((r) => !fin[r.id].unscored && fin[r.id].open.some((i) => !dec(r.id)[code(i)]?.parked)), all = ctx.closed().length === rs.length;
    $("after").innerHTML = `${all ? `<p class="info">${esc(t("mFinished"))}</p>` : ""}<div class="next">${n ? `<button type="button" class="s-btn is-primary" data-role="${n.id}">${esc(t("mNextRole", { x: ctx.roleName(n) }))}</button>` : `<button type="button" class="s-btn is-primary" data-to="result">${esc(t("mGo"))}</button>`}</div>`;
  }
  // redraws one point and the counts around it, keeping the person where they were
  function redraw(i) {
    const el = root.querySelector(`article[data-p="${i}"]`), id = document.activeElement?.id, name = document.activeElement?.name, value = document.activeElement?.value;
    if (el) el.outerHTML = point(i);
    frame(); after();
    if (id) $(id)?.focus({ preventScroll: true }); else if (name) root.querySelector(`input[name="${name}"][value="${value}"]`)?.focus({ preventScroll: true });
  }
  const set = (i, x) => { live.add(`${role}.${i}`); (ctx.state.decisions[role] ??= {})[code(i)] = x; ctx.changed(false); };

  root.addEventListener("change", (e) => {
    const el = e.target, i = Number(el.closest("[data-p]")?.dataset.p);
    if (el.id === "agenda-pick") { role = el.value; live.clear(); render(); $("agenda-pick").focus(); return; }
    if (Number.isNaN(i)) return;
    const d = dec()[code(i)];
    if (el.name === `p${i}`) { set(i, { reason: "", dissent: "", ...(d && !d.parked ? d : {}), level: Number(el.value), how: d?.how === "majority" ? "majority" : "consensus" }); redraw(i); }
    if ("how" in el.dataset) { set(i, { ...d, how: el.value }); redraw(i); }
  });
  root.addEventListener("input", (e) => {
    const f = e.target.dataset?.f, box = e.target.closest("[data-p]");
    if (!f || !box) return;
    const i = Number(box.dataset.p), before = ctx.finals()[role].levels[i] !== null;
    set(i, { ...dec()[code(i)], [f]: e.target.value });
    const now = ctx.finals()[role].levels[i] !== null;
    // only the marks change while the person writes; the text box is left alone
    if (before !== now) { box.classList.toggle("is-done", now); const h = box.querySelector("[data-hint]"); if (h) h.hidden = now; frame(); after(); }
  });
  root.addEventListener("click", (e) => {
    const on = (k) => e.target.closest(`[data-${k}]`), i = Number(on("p")?.dataset.p);
    if (e.target.closest("#easy-list summary")) listed = !$("easy-list").open;
    if (on("to")) ctx.go(on("to").dataset.to);
    if (on("role")) { role = on("role").dataset.role; live.clear(); frame(); drawRole(); const top = $("table").getBoundingClientRect().top; if (top < 0 || top > innerHeight / 2) $("table").scrollIntoView({ block: "start" }); $("agenda").querySelector("ol [aria-current]")?.focus({ preventScroll: true }); }
    if (on("together")) {
      const e2 = easyOnes();
      for (const x of e2) (ctx.state.decisions[x.r.id] ??= {})[code(x.i)] = { level: x.c.majority, how: "together", reason: "", dissent: "" };
      ctx.changed(); ctx.message(t("mTogetherOk", { n: e2.length }), "info");
    }
    if (Number.isNaN(i)) return;
    if (on("wide")) { const k = `${role}.${i}`; if (wide.has(k)) wide.delete(k); else wide.add(k); redraw(i); }
    if (on("park")) { set(i, { parked: true, reason: "" }); redraw(i); $(`p${i}-r`).focus(); }
    if (on("undo")) { delete dec()[code(i)]; live.add(`${role}.${i}`); ctx.changed(false); frame(); drawRole(); root.querySelector(`article[data-p="${i}"]`)?.scrollIntoView({ block: "nearest" }); }
    if (on("reopen")) { live.add(`${role}.${i}`); wide.add(`${role}.${i}`); drawRole(); root.querySelector(`article[data-p="${i}"]`)?.scrollIntoView({ block: "nearest" }); }
  });
  return { render, open: (r, i) => { role = r; focus = i; live.clear(); } };
}
