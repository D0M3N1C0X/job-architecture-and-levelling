// "Roles": the jobs to evaluate, one at a time or from a file, each with the profile the members will score from.
import { readTable, matchColumns, applyMapping, normalise } from "../design/table.js";
import { roles as staffRoles } from "../shelf/shelf.js";
import { shelfStrip } from "../shelf/strip.js";

const FIELDS = [
  { key: "title", required: true, aliases: ["role", "job title", "job", "position", "ruolo", "nome del ruolo", "mansione", "posizione", "profilo professionale", "titolo"] },
  { key: "family", aliases: ["job family", "department", "function", "famiglia", "reparto", "funzione", "area", "famiglia o reparto"] },
  { key: "level", aliases: ["current level", "grade", "job level", "livello", "inquadramento", "livello attuale", "grado"] },
  { key: "profile", aliases: ["description", "job description", "purpose", "job profile", "profilo", "descrizione", "scopo", "mansioni"] },
  { key: "accountabilities", aliases: ["responsibilities", "main responsibilities", "responsabilita", "responsabilita principali"] },
  { key: "women", aliases: ["women in the role", "f", "donne", "donne nel ruolo"] }, { key: "men", aliases: ["men in the role", "m", "uomini", "uomini nel ruolo"] },
];
export const roleKey = (title, level) => `${normalise(title)}|${normalise(level)}`;
export const people = (v) => { const s = String(v ?? "").trim(); return /^\d{1,6}([.,]0+)?$/.test(s) ? parseInt(s, 10) : null; };

export function roles(ctx) {
  const { $, t, esc } = ctx, form = $("role-form");
  let editing = null, find = "", pending = null;

  function render() {
    const s = ctx.state, any = s.roles.length > 0;
    $("sample-note").hidden = !s.sample;
    $("role-find").hidden = s.roles.length < 9;
    if ($("find").value !== find) $("find").value = find;
    drawList();
    $("sample").hidden = any;
  }
  function drawList() {
    const q = normalise(find), rs = ctx.state.roles.filter((r) => !q || normalise(`${r.title} ${r.family} ${r.level}`).includes(q));
    $("role-list").innerHTML = rs.length ? `<ul class="sys">${rs.map((r) => `<li><span class="n">${esc(r.title)}<small>${esc([r.family, r.level].filter(Boolean).join(" · "))}${r.profile.trim() ? "" : `${r.family || r.level ? " · " : ""}<b class="late">${esc(t("rNoProfile"))}</b>`}</small></span>
      <span class="act"><button type="button" class="s-btn is-small" data-edit="${r.id}" aria-label="${esc(`${t("edit")}: ${ctx.roleName(r)}`)}">${esc(t("edit"))}</button><button type="button" class="s-btn is-small" data-del="${r.id}" aria-label="${esc(`${t("remove")}: ${ctx.roleName(r)}`)}">${esc(t("remove"))}</button></span></li>`).join("")}</ul>` : "";
  }

  function drawForm() {
    const r = editing, field = (k, label, max, extra = "") => `<div class="s-field"><label for="f-${k}">${esc(t(label))}</label><input id="f-${k}" maxlength="${max}" value="${esc(r[k] ?? "")}" autocomplete="off" ${extra}></div>`;
    form.innerHTML = `<section class="s-card"><h2>${esc(r.id ? r.title : t("fNew"))}</h2>
      <div class="s-fields">${field("title", "fTitle", 200, "required")}${field("family", "fFamily", 120, 'list="families"')}${field("level", "fLevel", 60)}</div><datalist id="families">${[...new Set(ctx.state.roles.map((x) => x.family).filter(Boolean))].map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
      <div class="s-field" style="margin-top:16px"><label for="f-profile">${esc(t("fProfile"))}</label><textarea id="f-profile" rows="6" maxlength="6000" aria-describedby="h-profile">${esc(r.profile)}</textarea><small id="h-profile">${esc(t("fProfileH"))}</small></div>
      <div class="s-fields">${field("women", "fWomen", 6, 'inputmode="numeric"')}${field("men", "fMen", 6, 'inputmode="numeric"')}</div><p class="s-why">${esc(t("fHoldersH"))}</p>
      <div class="s-msg is-error" id="form-error" role="alert"></div>
      <div class="s-actions"><button type="submit" class="s-btn is-primary">${esc(t("fSave"))}</button><button type="button" class="s-btn" data-cancel>${esc(t("cancel"))}</button></div></section>`;
  }
  function open(r) { editing = { ...r }; $("intro").hidden = true; form.hidden = false; drawForm(); scrollTo({ top: 0 }); $("f-title").focus(); }
  function close() { editing = null; form.hidden = true; form.innerHTML = ""; $("intro").hidden = false; pending = null; $("import-ask").innerHTML = ""; find = ""; }
  const read = () => { for (const k of ["title", "family", "level", "profile", "women", "men"]) editing[k] = $(`f-${k}`).value.trim(); };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    read();
    const s = ctx.state, fail = (k) => { $("form-error").textContent = t(k); $("form-error").classList.add("is-shown"); $("f-title").focus(); };
    if (!editing.title) return fail("fNeed");
    if (s.roles.some((r) => r.id !== editing.id && roleKey(r.title, r.level) === roleKey(editing.title, editing.level))) return fail("fTwice");
    const r = { ...editing, women: people(editing.women), men: people(editing.men) };
    if (r.id) s.roles[s.roles.findIndex((x) => x.id === r.id)] = r;
    else s.roles.push({ ...r, id: `R${s.next++}` });
    close(); ctx.changed();
  });
  form.addEventListener("click", (e) => { if (e.target.closest("[data-cancel]")) { close(); render(); } });

  $("add").addEventListener("click", () => {
    if (ctx.state.roles.length >= ctx.MAX_ROLES) return ctx.message(t("rTooMany", { n: ctx.MAX_ROLES }));
    open({ id: "", title: "", family: "", level: "", profile: "", women: "", men: "" });
  });
  $("sample").addEventListener("click", () => ctx.sample());
  $("find").addEventListener("input", (e) => { find = e.target.value; drawList(); });
  $("role-list").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]"), s = ctx.state;
    if (ed) open(ctx.role(ed.dataset.edit));
    if (del) {
      const r = ctx.role(del.dataset.del);
      if (!confirm(t("rRemoveAsk", { x: ctx.roleName(r) }))) return;
      s.roles = s.roles.filter((x) => x !== r);
      delete s.decisions[r.id];
      for (const m of s.members) { delete s.scores[m.id]?.[r.id]; delete s.notes[m.id]?.[r.id]; s.skip[m.id] = (s.skip[m.id] || []).filter((x) => x !== r.id); }
      ctx.changed();
    }
  });

  // ---- a list from a file
  $("load").addEventListener("change", async (e) => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    ctx.message(""); $("import-ask").innerHTML = "";
    let table;
    try { table = await readTable(file, { fields: FIELDS }); } catch (x) { ctx.message(t("rRead", { e: x.message })); return; }
    if (!table.rows.length) { ctx.message(t("rNoRows")); return; }
    const { mapping } = matchColumns(table.headers, FIELDS);
    if (mapping.title) return take(file.name, table, mapping);
    pending = { name: file.name, table, mapping };
    $("import-ask").innerHTML = `<div class="warn"><label for="ask-col">${esc(t("rNoTitle", { f: file.name }))}</label><div class="s-actions" style="margin-top:8px"><select class="s-select" id="ask-col" style="width:auto">${table.headers.map((h) => `<option>${esc(h)}</option>`).join("")}</select><button type="button" class="s-btn is-small is-primary" id="ask-go">${esc(t("rUse"))}</button></div></div>`;
    $("ask-col").focus();
  });
  $("import-ask").addEventListener("click", (e) => {
    if (e.target.id !== "ask-go" || !pending) return;
    const { name, table, mapping } = pending;
    take(name, table, { ...mapping, title: $("ask-col").value });
    pending = null; $("import-ask").innerHTML = "";
  });
  function take(name, table, mapping) {
    const { added, out, first } = add(applyMapping(table.rows, mapping).map((x) => ({ ...x, profile: [x.profile, x.accountabilities].map((v) => String(v ?? "").trim()).filter(Boolean).join("\n") })));
    ctx.message([t("rLoaded", { n: added, f: name }), out ? t("rSkipped", { n: out, r: table.lines?.[first] ?? first + 2 }) : ""].join(" "), added ? "info" : "error");
  }
  // The one way a list of roles comes in, from a file or from anywhere else on this device: [{ title, family, level,
  // profile, women, men }], where only the title is needed. A role already in the list, same title and level, stays out.
  function add(list) {
    ctx.leaveSample();
    const s = ctx.state, seen = new Set(s.roles.map((r) => roleKey(r.title, r.level))), text = (v, n) => String(v ?? "").trim().slice(0, n);
    let added = 0, out = 0, first = 0;
    list.forEach((x, i) => {
      const title = text(x.title, 200), level = text(x.level, 60), k = roleKey(title, level);
      if (!title || seen.has(k) || s.roles.length >= ctx.MAX_ROLES) { if (!out++) first = i; return; }
      seen.add(k); added++;
      s.roles.push({ id: `R${s.next++}`, title, family: text(x.family, 120), level, profile: text(x.profile, 6000), women: people(x.women), men: people(x.men) });
    });
    ctx.changed();
    return { added, out, first };
  }
  ctx.addRoles = add;
  // The staff list kept on this device for the HR tools: one role for each title and level, no person.
  shelfStrip({ at: $("shelf"), i18n: ctx.i18n, current: () => null, use: (staff) => {
    const found = staffRoles(staff);
    if (!found.length) { ctx.message(t("rStaffNone")); return false; }
    const { company } = staff, { added, out } = add(found);
    if (company && !ctx.state.company) $("company").value = ctx.state.company = company;
    ctx.message([t("rStaff", { n: added }), out ? t("rStaffOut", { n: out, m: ctx.MAX_ROLES }) : ""].join(" "), added ? "info" : "error");
  } });
  return { render, close, language: () => { if (editing) { read(); drawForm(); } } };
}
