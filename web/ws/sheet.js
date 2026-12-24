// One member's sheet: a role at a time, the 14 criteria, the guidelines' text of every level. The same view serves a
// member who opened a file and one who fills it in on the chair's computer. It never shows points, grades, the others'
// levels or who holds the role.
export const SHEET_FORMAT = "job-levels-sheet";

export function writeSheet(ctx, m) {
  const s = ctx.state, name = ctx.slug(m.name) || m.id.toLowerCase();
  ctx.download(JSON.stringify({ format: SHEET_FORMAT, version: 1, round: s.round, company: s.company, member: m,
    roles: s.roles.map(({ id, title, family, level, profile }) => ({ id, title, family, level, profile })), scores: s.scores[m.id] || {}, notes: s.notes[m.id] || {}, skip: s.skip[m.id] || [] }), `${ctx.t("vSheets").toLowerCase()}_${name}.jlsheet`, "application/json");
}

export function sheet(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-sheet");
  let who = "", role = "", open = 0;
  const row = () => ctx.state.scores[who]?.[role] || D.subfactors.map(() => null);
  const isDone = (id) => (ctx.state.skip[who] || []).includes(id) || (ctx.state.scores[who]?.[id] || [null]).every((v) => v !== null);
  const firstOpen = () => row().findIndex((v) => v === null);
  const nextRole = () => { const rs = ctx.state.roles, i = rs.findIndex((r) => r.id === role); return [...rs.slice(i + 1), ...rs.slice(0, i)].find((r) => !isDone(r.id)); };

  function start(id) { who = id; const r = ctx.state.roles.find((x) => !isDone(x.id)) || ctx.state.roles[0]; pick(r.id); }
  function pick(id) { role = id; open = firstOpen(); }

  const item = (s, i) => {
    const v = row()[i], note = ctx.state.notes[who]?.[role]?.[s.code] || "", name = `<b>${s.code}</b> ${esc(ctx.sf(s))}`;
    if (i !== open) return `<div class="crit ${v === null ? "" : "is-set"}"><button type="button" data-open="${i}" aria-expanded="false"><span class="nm">${name}</span><span class="lv">${v === null ? "" : `<i>${v}</i>${esc(ctx.level(s, v))}`}${note ? ` <em>${esc(t("eNote"))}</em>` : ""}</span></button></div>`;
    return `<fieldset class="crit is-open" data-i="${i}"><legend class="nm">${name}</legend><p class="def">${esc(ctx.sfDef(s))}</p><div class="levels">${s.levels.map((_, l) => `<label><input type="radio" name="lv" value="${l}" ${v === l ? "checked" : ""}><span><b><i>${l}</i>${esc(ctx.level(s, l))}</b>${ctx.levelText(s, l) ? `<small>${esc(ctx.levelText(s, l))}</small>` : ""}</span></label>`).join("")}</div>
      <div class="s-field"><label for="why">${esc(t("eWhy"))}</label><input id="why" maxlength="1000" value="${esc(note)}" autocomplete="off"><small>${esc(t("eWhyH"))}</small></div><div class="s-actions"><button type="button" class="s-btn is-small" data-next>${esc(t("next"))}</button></div></fieldset>`;
  };
  function criteria() {
    let last = "";
    return D.subfactors.map((s, i) => { const h = s.factor === last ? "" : `<h3 class="fac f${D.factors.findIndex((f) => f.name === s.factor)}">${esc(ctx.factor(s.factor))}</h3>`; last = s.factor; return h + item(s, i); }).join("");
  }
  function render() {
    const s = ctx.state, m = ctx.member(who), r = ctx.role(role);
    if (!m || !r) { ctx.go("sheets"); return; }
    const skipped = (s.skip[who] || []).includes(role);
    root.innerHTML = `<div class="head"><h1>${esc(t("eTitle", { x: ctx.memberName(m) }))}</h1><p>${esc(t("eLead"))}</p></div>
      <div class="progress" id="sheet-meter"></div>
      <div class="tools"><div class="s-field"><label for="which">${esc(t("eRole"))}</label><select id="which">${s.roles.map((x) => `<option value="${x.id}" ${x.id === role ? "selected" : ""}>${isDone(x.id) ? "✓ " : ""}${esc(ctx.roleName(x))}</option>`).join("")}</select></div></div>
      <section class="s-card job"><h2>${esc(r.title)}</h2><p class="s-sub">${esc([r.family, r.level].filter(Boolean).join(" · "))}</p>${r.profile.trim() ? `<p class="profile">${esc(r.profile)}</p>` : `<p class="warn">${esc(t("eNoProfile"))}</p>`}
        <label class="tick"><input type="checkbox" id="skip" ${skipped ? "checked" : ""}><span>${esc(t("eSkip"))}<small>${esc(t("eSkipH"))}</small></span></label></section>
      <div id="criteria" ${skipped ? "hidden" : ""}>${criteria()}</div>
      <div id="sheet-end"></div>`;
    end();
  }
  function end() {
    const s = ctx.state, done = s.roles.filter((r) => isDone(r.id)).length, all = s.roles.length, n = nextRole(), here = isDone(role), finished = done === all;
    $("sheet-meter").innerHTML = `<span>${esc(t("eOf", { a: done, b: all }))}</span><span class="meter"><i style="width:${(100 * done) / all}%"></i></span>`;
    const file = `<button type="button" class="s-btn ${finished ? "is-primary" : ""}" data-down>${esc(t("eDown"))}</button>`;
    $("sheet-end").innerHTML = `${finished ? `<p class="info">${esc(t(ctx.alone ? "eAll" : "eAllHere"))}</p>` : ""}<div class="s-actions">${here && n ? `<button type="button" class="s-btn is-primary" data-role="${n.id}">${esc(t("eNextRole", { x: ctx.roleName(n) }))}</button>` : ""}${ctx.alone ? `${file}<button type="button" class="s-btn is-quiet" data-exit>${esc(t("eExit"))}</button>` : `<button type="button" class="s-btn ${finished ? "is-primary" : ""}" data-back>${esc(t("eBack"))}</button>`}</div>${ctx.alone && !finished ? `<p class="note">${esc(t("eDownH"))}</p>` : ""}`;
  }
  // redraws the criteria and brings the open one under the eyes
  function move(i, focus) {
    open = i; $("criteria").innerHTML = criteria(); end();
    const el = i >= 0 ? root.querySelector(".crit.is-open") : $("sheet-end");
    el.scrollIntoView({ block: "start" });
    if (focus && i >= 0) (el.querySelector("input:checked") || el.querySelector("input")).focus({ preventScroll: true });
    if (focus && i < 0) el.querySelector("button")?.focus({ preventScroll: true });
  }
  const following = () => { const r = row(), after = r.findIndex((v, i) => i > open && v === null); return after >= 0 ? after : r.findIndex((v) => v === null); };
  function note(v) { const n = ((ctx.state.notes[who] ??= {})[role] ??= {}); if (v) n[D.subfactors[open].code] = v; else delete n[D.subfactors[open].code]; ctx.changed(false); }

  root.addEventListener("change", (e) => {
    const el = e.target, s = ctx.state;
    if (el.name === "lv") { const r = [...row()]; r[open] = Number(el.value); (s.scores[who] ??= {})[role] = r; ctx.changed(false); end(); }
    if (el.id === "which") { pick(el.value); render(); $("which").focus(); }
    if (el.id === "skip") { s.skip[who] = (s.skip[who] || []).filter((x) => x !== role); if (el.checked) s.skip[who].push(role); if (el.checked) { delete s.scores[who]?.[role]; open = 0; } ctx.changed(false); render(); $("skip").focus(); }
  });
  root.addEventListener("input", (e) => { if (e.target.id === "why") note(e.target.value.trim()); });
  root.addEventListener("click", (e) => {
    const on = (k) => e.target.closest(`[data-${k}]`);
    // a pointer's choice moves on by itself; the arrow keys only choose, and Next moves on
    if (e.target.name === "lv" && e.detail > 0) setTimeout(() => move(following()), 160);
    if (on("open")) move(Number(on("open").dataset.open), true);
    if (on("next")) move(following(), true);
    if (on("role")) { pick(on("role").dataset.role); render(); scrollTo({ top: 0 }); $("which").focus({ preventScroll: true }); }
    if (on("back")) ctx.go("sheets");
    if (on("down")) { writeSheet(ctx, ctx.member(who)); ctx.sheetSaved(); }
    if (on("exit") && confirm(t("eLeave"))) ctx.leaveSheet();
  });
  return { render, start };
}
