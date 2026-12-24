// "Committee": who evaluates, measured against what the guidelines recommend, and the rules agreed before anyone scores.
export function committee(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-committee");
  const sel = (id, k, value, options, label) => `<select id="${id}" data-f="${k}" ${label ? `aria-label="${esc(label)}"` : ""}>${options.map(([v, l]) => `<option value="${v}" ${v === value ? "selected" : ""}>${esc(t(l))}</option>`).join("")}</select>`;

  function checks() {
    const m = ctx.state.members, f = m.filter((x) => x.gender === "F").length, h = m.filter((x) => x.gender === "M").length;
    const balanced = !m.length ? false : m.some((x) => !x.gender) ? null : Math.abs(f - h) <= 1 && f > 0 && h > 0;
    return [["kSize", m.length >= 2 && m.length <= 5], ["kChair", m.filter((x) => x.part === "chair").length === 1], ["kRep", m.some((x) => x.rep)], ["kGender", balanced], ["kDevil", m.some((x) => x.part === "devil")]];
  }
  ctx.committeeChecks = checks;
  const drawChecks = () => checks().map(([k, ok]) => `<li class="${ok ? "is-yes" : "is-no"}"><span>${esc(t(k))}</span><b>${esc(t(ok === null ? "kUnknown" : ok ? "kYes" : "kNo"))}</b></li>`).join("");

  function render() {
    const s = ctx.state, r = s.rules;
    const row = (m, i) => `<li class="person" data-m="${m.id}"><div class="s-field"><label for="n-${m.id}">${esc(t("cName"))}</label><input id="n-${m.id}" data-f="name" maxlength="120" value="${esc(m.name)}" placeholder="${esc(t("cUnnamed", { n: i + 1 }))}" autocomplete="off"></div>
      <div class="s-field"><label for="j-${m.id}">${esc(t("cJob"))}</label><input id="j-${m.id}" data-f="job" maxlength="120" value="${esc(m.job)}" autocomplete="off"></div>
      <div class="s-field"><label for="p-${m.id}">${esc(t("cPart"))}</label>${sel(`p-${m.id}`, "part", m.part, [["", "cMember"], ["chair", "cChair"], ["devil", "cDevil"]])}</div>
      <div class="s-field"><label for="g-${m.id}">${esc(t("cGender"))}</label>${sel(`g-${m.id}`, "gender", m.gender, [["", "gNo"], ["F", "gF"], ["M", "gM"], ["X", "gX"]])}</div>
      <label class="tick"><input type="checkbox" data-f="rep" ${m.rep ? "checked" : ""}>${esc(t("cRep"))}</label><button type="button" class="s-btn is-small" data-del="${m.id}" aria-label="${esc(`${t("remove")}: ${ctx.memberName(m)}`)}">${esc(t("remove"))}</button></li>`;
    const opt = (v, label, note, more = "") => `<label class="opt"><input type="radio" name="bands" value="${v}" ${r.bands === v ? "checked" : ""}><span>${esc(t(label))}<small>${esc(t(note))}</small></span></label>${more}`;
    root.innerHTML = `<div class="head"><h1>${esc(t("cTitle"))}</h1><p>${esc(t("cLead"))}</p></div>
      <section class="s-card"><h2>${esc(t("cMembers"))}</h2><ul class="people">${s.members.map(row).join("")}</ul><div class="s-actions"><button type="button" class="s-btn ${s.members.length < 2 ? "is-primary" : ""}" data-add>${esc(t("cAdd"))}</button></div>
        ${s.members.length ? `<h3>${esc(t("cCheck"))}</h3><ul class="checks" id="checks">${drawChecks()}</ul><p class="note">${esc(t("kNote"))}</p>` : ""}</section>
      <section class="s-card"><h2>${esc(t("pTitle"))}</h2><p class="s-sub">${esc(t("pLead"))}</p>
        <h3>${esc(t("pWeights"))}</h3><div class="weights">${D.factors.map((f, i) => `<div class="s-field"><label for="w-${i}">${esc(ctx.factor(f.name))}</label><input id="w-${i}" data-w="${esc(f.name)}" type="number" min="0" max="100" step="1" inputmode="decimal" value="${r.weights[f.name]}"></div>`).join("")}</div><div class="split" id="split" aria-hidden="true"></div><div id="weights-note"></div>
        <h3 id="h-bands">${esc(t("pGrades"))}</h3><div class="opts" role="radiogroup" aria-labelledby="h-bands">${opt("rule", "bRule", "bRuleD")}${opt("tool5", "bTool5", "bTool5D")}${opt("own", "bOwn", "bOwnD")}</div>
        <div id="own" class="s-fields" ${r.bands === "own" ? "" : "hidden"}><div class="s-field"><label for="b-start">${esc(t("bStart"))}</label><input id="b-start" data-b="start" type="number" min="0" max="1100" value="${r.start}"></div><div class="s-field"><label for="b-width">${esc(t("bWidth"))}</label><input id="b-width" data-b="width" type="number" min="20" max="600" value="${r.width}"></div></div><div id="bands-note"></div></section>
      <div class="next"><button type="button" class="s-btn is-primary" data-go>${esc(t("cGo"))}</button></div>`;
    notes();
  }
  function notes() {
    const r = ctx.state.rules, sum = Object.values(r.weights).reduce((a, b) => a + b, 0), own = !ctx.weightsOk() ? "" : ctx.isEu() ? null : r.reason;
    const typing = document.activeElement?.id === "w-reason";
    if (!typing) $("weights-note").innerHTML = !ctx.weightsOk() ? `<p class="warn">${esc(t("pSum", { n: ctx.number(sum) }))}</p><button type="button" class="s-btn is-small" data-eu>${esc(t("pDefault"))}</button>`
      : own === null ? "" : `<div class="s-field" style="margin-top:14px"><label for="w-reason">${esc(t("pReason"))}</label><textarea id="w-reason" rows="2" maxlength="1000">${esc(r.reason)}</textarea><small>${esc(t("pReasonH"))}</small></div><button type="button" class="s-btn is-small" data-eu style="margin-top:10px">${esc(t("pDefault"))}</button>`;
    $("split").innerHTML = D.factors.map((f, i) => `<i class="f${i}" style="flex:${ctx.weights()[f.name]}"></i>`).join("");
    $("own").hidden = r.bands !== "own";
    $("bands-note").innerHTML = r.bands === "own" && !ctx.ownOk() ? `<p class="warn" style="margin-top:12px">${esc(t("bBad"))}</p>` : "";
  }
  root.addEventListener("click", (e) => {
    const s = ctx.state, del = e.target.closest("[data-del]");
    if (e.target.closest("[data-add]")) {
      const id = `M${Math.max(0, ...s.members.map((m) => Number(m.id.slice(1)))) + 1}`;
      s.members.push({ id, name: "", job: "", part: s.members.some((m) => m.part === "chair") ? "" : "chair", rep: false, gender: "" });
      ctx.changed(); $(`n-${id}`).focus();
    }
    if (del) {
      const m = ctx.member(del.dataset.del);
      if (ctx.progress(m.id).some && !confirm(t("cRemoveAsk", { x: ctx.memberName(m) }))) return;
      s.members = s.members.filter((x) => x !== m);
      for (const k of ["scores", "notes", "skip"]) delete s[k][m.id];
      s.meeting.absent = s.meeting.absent.filter((x) => x !== m.id);
      ctx.changed();
    }
    if (e.target.closest("[data-eu]")) { s.rules.weights = { ...ctx.EU }; s.rules.reason = ""; ctx.changed(); }
    if (e.target.closest("[data-go]")) ctx.go("sheets");
  });
  root.addEventListener("input", (e) => {
    const el = e.target, r = ctx.state.rules, id = el.closest("[data-m]")?.dataset.m;
    if (id && el.dataset.f) {
      const m = ctx.member(id);
      m[el.dataset.f] = el.type === "checkbox" ? el.checked : el.value.slice(0, 120);
      // one chair at a time
      if (el.dataset.f === "part" && el.value === "chair") for (const x of ctx.state.members) if (x !== m && x.part === "chair") { x.part = ""; $(`p-${x.id}`).value = ""; }
      ctx.changed(false); $("checks").innerHTML = drawChecks();
    } else if (el.dataset.w) { r.weights[el.dataset.w] = el.value === "" ? 0 : Number(el.value); ctx.changed(false); notes(); }
    else if (el.id === "w-reason") { r.reason = el.value.trim(); ctx.changed(false); }
    else if (el.name === "bands") { r.bands = el.value; ctx.changed(false); notes(); }
    else if (el.dataset.b) { r[el.dataset.b] = el.value === "" ? 0 : Number(el.value); ctx.changed(false); notes(); }
  });
  return { render };
}
