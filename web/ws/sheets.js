// "Sheets": one per member, to send, to fill in here, and to load back. Only progress shows here, never a level.
import { readTable, matchColumns, applyMapping, normalise } from "../design/table.js";
import { readXlsx, writeXlsx } from "../design/xlsx.js";
import { SHEET_FORMAT, writeSheet } from "./sheet.js";
import { roleKey } from "./roles.js";

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", INFO = "Sheet info";

export function sheets(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-sheets");
  let news = [], asking = [];
  const fields = [{ key: "id", aliases: ["role id"] }, { key: "title", required: true, aliases: ["role", "job title", "job", "position", "ruolo", "nome del ruolo", "mansione", "posizione"] }, { key: "level", aliases: ["current level", "job level", "livello", "inquadramento", "livello attuale"] },
    ...D.subfactors.map((s) => ({ key: s.code, required: true, aliases: [s.name, `${s.code} ${s.name}`, D.it.subfactors[s.code].name, `${s.code} ${D.it.subfactors[s.code].name}`] })), { key: "notes", aliases: ["note", "notes", "why", "perche"] }];

  function render() {
    const s = ctx.state;
    if (!s.members.length) { root.innerHTML = `<div class="head"><h1>${esc(t("sTitle"))}</h1><p>${esc(t("sLead"))}</p></div><p class="note">${esc(t("sNoMembers"))}</p><div class="s-actions"><button type="button" class="s-btn is-primary" data-to="committee">${esc(t("rGo"))}</button></div>`; return; }
    const row = (m) => {
      const p = ctx.progress(m.id), name = esc(ctx.memberName(m)), share = p.all ? (100 * (p.done + p.skipped)) / p.all : 0;
      return `<li class="card-row" data-m="${m.id}"><div class="n">${name}<small>${esc(m.job)}</small></div><div class="p"><span class="meter"><i style="width:${share}%"></i></span><small>${esc(p.complete ? `${t("sDone")}${p.skipped ? ` · ${t("sSkipped", { n: p.skipped })}` : ""}` : p.some || p.skipped ? t("sProgress", { a: p.done + p.skipped, b: p.all }) : t("sNot"))}</small></div>
        <div class="act"><button type="button" class="s-btn is-small" data-send aria-label="${esc(t("sSend"))}: ${name}">${esc(t("sSend"))}</button><button type="button" class="s-btn is-small" data-xl aria-label="${esc(t("sExcel"))}: ${name}">${esc(t("sExcel"))}</button><button type="button" class="s-btn is-small" data-here aria-label="${esc(t("sHere"))}: ${name}">${esc(t("sHere"))}</button>${p.some ? `<button type="button" class="s-btn is-small is-quiet" data-reset aria-label="${esc(t("sReset"))}: ${name}">${esc(t("sReset"))}</button>` : ""}</div></li>`;
    };
    root.innerHTML = `<div class="head"><h1>${esc(t("sTitle"))}</h1><p>${esc(t("sLead"))}</p></div>
      <section class="s-card"><ul class="rows">${s.members.map(row).join("")}</ul>
        <div class="s-actions"><label class="s-btn is-primary"><span>${esc(t("sLoad"))}</span><input type="file" class="s-visually-hidden" id="sheets-in" multiple accept=".jlsheet,application/json,.xlsx,.csv,text/csv"></label><span class="note">${esc(t("sLoadH"))}</span></div>
        <div id="sheet-news" role="status"></div><div id="sheet-ask"></div></section>
      <section class="s-card"><h2>${esc(t("sHow"))}</h2><textarea id="mail" rows="7" readonly aria-label="${esc(t("sHow"))}">${esc(t("sMail", { url: `${location.origin}${location.pathname}` }))}</textarea><div class="s-actions" style="margin-top:12px"><button type="button" class="s-btn is-small" data-copy>${esc(t("sCopy"))}</button><span class="ok" id="copied" role="status"></span></div></section>
      <div class="next"><button type="button" class="s-btn is-primary" data-to="differences">${esc(t("sGo"))}</button></div>`;
    tell();
  }
  function tell() {
    $("sheet-news").innerHTML = news.map(([ok, x]) => `<p class="${ok ? "info" : "warn"}" style="margin:12px 0 0">${esc(x)}</p>`).join("");
    $("sheet-ask").innerHTML = asking.map((a, i) => `<div class="warn" style="margin:12px 0 0"><label for="who-${i}">${esc(t("sWho", { f: a.file }))}</label><div class="s-actions" style="margin-top:8px"><select class="s-select" id="who-${i}" style="width:auto">${ctx.state.members.map((m) => `<option value="${m.id}">${esc(ctx.memberName(m))}</option>`).join("")}</select><button type="button" class="s-btn is-small is-primary" data-take="${i}">${esc(t("sTake"))}</button></div></div>`).join("");
  }

  // ---- the same sheet as a workbook: levels to fill in, the profiles, and the text of every level
  function excel(m) {
    const s = ctx.state, mine = s.scores[m.id] || {}, L = (en, it) => (ctx.isIt ? it : en), heads = D.subfactors.map((x) => `${x.code} ${ctx.sf(x)}`);
    const said = (r) => Object.entries(s.notes[m.id]?.[r.id] || {}).map(([k, v]) => (k === "*" ? v : `${k}: ${v}`)).join("; ");
    return writeXlsx([
      { name: L("Levels", "Livelli"), widths: [9, 34, 20, 12, ...heads.map(() => 13), 40], rows: [["Role ID", L("Role", "Ruolo"), L("Family", "Famiglia"), L("Level", "Livello"), ...heads, L("Notes", "Note")], ...s.roles.map((r) => [r.id, r.title, r.family, r.level, ...D.subfactors.map((_, i) => mine[r.id]?.[i] ?? ""), said(r)])] },
      { name: L("Profiles", "Profili"), widths: [34, 12, 110], rows: [[L("Job", "Lavoro"), L("Now", "Oggi"), L("Text", "Testo")], ...s.roles.map((r) => [r.title, r.level, r.profile])] },
      { name: L("What each level says", "Cosa dice ogni livello"), widths: [34, 8, 50, 110], rows: [[L("Criterion", "Criterio"), L("Value", "Valore"), L("In short", "In breve"), L("Text", "Testo")], ...D.subfactors.flatMap((x) => x.levels.map((_, l) => [`${x.code} ${ctx.sf(x)}`, l, ctx.level(x, l), ctx.levelText(x, l)]))] },
      { name: INFO, widths: [14, 24], rows: [["key", "value"], ["round", s.round], ["member", m.id]] },
    ]);
  }

  // ---- loading: a sheet of this page knows whose it is; any other table asks
  async function load(files) {
    news = []; asking = [];
    for (const f of files) {
      try {
        if (/\.(xlsx|csv)$/i.test(f.name)) await table(f);
        else {
          const x = JSON.parse(await f.text());
          if (x?.format !== SHEET_FORMAT || x.version !== 1) throw new Error("format");
          if (x.round !== ctx.state.round) { news.push([false, t("sOther", { f: f.name })]); continue; }
          put(f.name, x.member?.id, ctx.cleanSheet(ctx.state.roles.map((r) => r.id), x.scores, x.notes, x.skip));
        }
      } catch (e) { news.push([false, e instanceof SyntaxError || e.message === "format" ? t("sBadFile", { f: f.name }) : t("rRead", { e: `${f.name}: ${e.message}` })]); }
    }
    ctx.changed();
  }
  async function table(f) {
    let member = null;
    if (/\.xlsx$/i.test(f.name)) {
      const info = (await readXlsx(await f.arrayBuffer())).find((x) => x.name === INFO), of = (k) => info?.rows.find((r) => r[0] === k)?.[1];
      if (info && String(of("round")) !== ctx.state.round) { news.push([false, t("sOther", { f: f.name })]); return; }
      member = info ? String(of("member")) : null;
    }
    const x = await readTable(f, { fields }), { mapping, missing } = matchColumns(x.headers, fields);
    if (missing.length) { news.push([false, t("sCols", { f: f.name, x: missing.map((k) => (k === "title" ? t("tRole") : k)).join(", ") })]); return; }
    const rs = ctx.state.roles, by = new Map(rs.map((r) => [roleKey(r.title, r.level), r.id])), titles = new Map();
    for (const r of rs) titles.set(normalise(r.title), titles.has(normalise(r.title)) ? null : r.id);
    const scores = {}, notes = {}, bad = [], lost = [];
    for (const row of applyMapping(x.rows, mapping)) {
      const id = (rs.some((r) => r.id === row.id) && row.id) || by.get(roleKey(row.title, row.level ?? "")) || titles.get(normalise(row.title));
      if (!id) { lost.push(String(row.title || "")); continue; }
      scores[id] = D.subfactors.map((s) => {
        const v = String(row[s.code] ?? "").trim().replace(",", ".");
        if (!v) return null;
        const n = /^\d+(\.0+)?$/.test(v) ? Number(v) : NaN;
        if (!(n <= s.max_level)) { bad.push(`${row.title}, ${s.code}: ${v}`); return null; }
        return n;
      });
      if (String(row.notes ?? "").trim()) notes[id] = { "*": String(row.notes).trim() };
    }
    // a row left wholly empty is a role not scored, not a sheet of blanks
    for (const id of Object.keys(scores)) if (scores[id].every((v) => v === null)) delete scores[id];
    const got = ctx.cleanSheet(rs.map((r) => r.id), scores, notes, []);
    if (lost.length) news.push([false, t("sNoMatch", { f: f.name, n: lost.length, x: lost[0] })]);
    if (bad.length) news.push([false, t("sBad", { f: f.name, n: bad.length, x: bad[0] })]);
    if (member) put(f.name, member, got); else asking.push({ file: f.name, got });
  }
  function put(file, id, got) {
    const m = ctx.member(id), s = ctx.state;
    if (!m) { news.push([false, t("sUnknown", { f: file })]); return; }
    const name = ctx.memberName(m);
    if (ctx.progress(id).some && !confirm(t("sReplace", { m: name, f: file }))) return;
    s.scores[id] = got.scores; s.notes[id] = got.notes; s.skip[id] = got.skip;
    news.push([true, t("sLoaded", { f: file, m: name, n: Object.keys(got.scores).length })]);
  }

  root.addEventListener("change", (e) => { if (e.target.id === "sheets-in") { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) load(fs); } });
  root.addEventListener("click", (e) => {
    const m = ctx.member(e.target.closest("[data-m]")?.dataset.m), on = (k) => e.target.closest(`[data-${k}]`), to = on("to");
    if (to) ctx.go(to.dataset.to);
    if (m && on("send")) writeSheet(ctx, m);
    if (m && on("xl")) ctx.download(excel(m), `${ctx.slug(ctx.memberName(m))}.xlsx`, XLSX);
    if (m && on("here")) ctx.fillIn(m.id);
    if (m && on("reset") && confirm(t("sResetAsk", { x: ctx.memberName(m) }))) { for (const k of ["scores", "notes"]) ctx.state[k][m.id] = {}; ctx.state.skip[m.id] = []; ctx.changed(); }
    if (on("copy")) navigator.clipboard?.writeText($("mail").value).then(() => { $("copied").textContent = t("sCopied"); });
    const take = on("take");
    if (take) { const i = Number(take.dataset.take), [a] = asking.splice(i, 1), id = $(`who-${i}`).value; put(a.file, id, a.got); ctx.changed(); }
  });
  return { render, load };
}
