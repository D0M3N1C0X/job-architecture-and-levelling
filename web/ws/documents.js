// "Documents": the decisions turned into Word, Excel and CSV, each Word document with a preview on the page.
import { writeDocx, toHtml } from "../docx.js";
import { writeXlsx } from "../design/xlsx.js";
import { agreement } from "../committee.js";
import { minutes, roleSheet, staffNote, given, rulesText } from "../text-docs.js";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function documents(ctx) {
  const { $, t, esc, D } = ctx, root = $("v-documents");
  let shown = "", pick = "";
  const L = (en, it) => (ctx.isIt ? it : en);
  const DOCS = { minutes: ["xMinutes", "xMinutesD", () => minutes(ctx, L)], role: ["xSheet", "xSheetD", () => roleSheet(ctx, L, pick)], staff: ["xStaff", "xStaffD", () => staffNote(ctx, L)] };

  function render() {
    const s = ctx.state, rows = ctx.rows(), left = s.roles.length - rows.length;
    if (!rows.length) { root.innerHTML = `<div class="head"><h1>${esc(t("xTitle"))}</h1><p>${esc(t("xNeed"))}</p></div><div class="s-actions"><button type="button" class="s-btn is-primary" data-to="meeting">${esc(t("oBack"))}</button></div>`; return; }
    if (pick && !rows.some((x) => x.r.id === pick)) pick = "";
    if (!pick && !root.dataset.seen) { pick = rows[0].r.id; root.dataset.seen = "1"; }
    const card = ([k, [title, text]]) => `<article class="doc"><h2>${esc(t(title))}</h2><p>${esc(t(text))}</p>${k === "role" ? `<div class="s-field"><label for="d-role">${esc(t("xFor"))}</label><select id="d-role"><option value="">${esc(t("xAll"))}</option>${rows.map((x) => `<option value="${x.r.id}" ${x.r.id === pick ? "selected" : ""}>${esc(ctx.roleName(x.r))}</option>`).join("")}</select></div>` : ""}<span class="fill"></span><div class="s-actions"><button type="button" class="s-btn is-small is-primary" data-word="${k}" aria-label="${esc(`${t("xWord")}: ${t(title)}`)}">${esc(t("xWord"))}</button><button type="button" class="s-btn is-small" data-show="${k}" aria-expanded="${shown === k}">${esc(t(shown === k ? "hide" : "preview"))}</button></div></article>`;
    root.innerHTML = `<div class="head"><h1>${esc(t("xTitle"))}</h1><p>${esc(t("xLead"))}</p></div>${left ? `<p class="warn">${esc(t("xPartial", { n: left }))}</p>` : ""}
      <section class="s-card"><div class="s-fields" style="margin-top:0"><div class="s-field"><label for="d-date">${esc(t("xDate"))}</label><input type="date" id="d-date" value="${esc(s.meeting.date)}"></div><div class="s-field"><label for="d-place">${esc(t("xPlace"))}</label><input id="d-place" maxlength="200" value="${esc(s.meeting.place)}" autocomplete="off"></div></div>
        ${s.members.length ? `<h3>${esc(t("xAbsent"))}</h3><p class="note" style="margin-top:0">${esc(t("xNobody"))}</p><div class="ticks">${s.members.map((m) => `<label><input type="checkbox" data-absent="${m.id}" ${s.meeting.absent.includes(m.id) ? "checked" : ""}>${esc(ctx.memberName(m))}</label>`).join("")}</div>` : ""}</section>
      <div class="docs">${Object.entries(DOCS).map(card).join("")}
        <article class="doc"><h2>${esc(t("xExcel"))}</h2><p>${esc(t("xExcelD"))}</p><span class="fill"></span><div class="s-actions"><button type="button" class="s-btn is-small is-primary" data-excel>${esc(t("xX"))}</button></div></article>
        <article class="doc"><h2>${esc(t("xCsv"))}</h2><p>${esc(t("xCsvD"))}</p><span class="fill"></span><div class="s-actions"><button type="button" class="s-btn is-small is-primary" data-csv>${esc(t("xC"))}</button><a class="s-btn is-small" href="https://d0m3n1c0x.github.io/pay-transparency-readiness-kit/tool/" target="_blank" rel="noopener">${esc(t("xKit"))}</a></div></article></div><div id="sheet"></div>`;
    preview();
  }
  function preview(scroll = false) {
    if (!shown) { $("sheet").innerHTML = ""; return; }
    $("sheet").innerHTML = `<div id="sheet-head"><h2 style="margin:0">${esc(t("preview"))}</h2><button type="button" class="s-btn is-small" data-show="${shown}">${esc(t("hide"))}</button></div><div class="sheet">${toHtml(DOCS[shown][2]().blocks)}</div>`;
    if (scroll) $("sheet").scrollIntoView({ block: "start" });
  }
  const file = (name, ext) => `${ctx.slug(name)}_${ctx.today}.${ext}`;

  function excel() {
    const rows = ctx.rows(), { cells } = ctx.diff(), s = ctx.state, r2 = (x) => Math.round(x * 100) / 100, names = D.subfactors.map((x) => `${x.code} ${ctx.sf(x)}`), HOW = { consensus: t("hConsensus"), majority: t("hMajority"), together: t("hTogether") };
    const decisions = s.roles.flatMap((r) => D.subfactors.map((f, i) => { const d = s.decisions[r.id]?.[f.code], c = cells[r.id][i], l = ctx.finals()[r.id].levels[i]; return d || (c && c.state !== "agreed") ? [ctx.roleName(r), names[i], given(c, L), l ?? "", d?.parked ? t("mParked") : l === null ? t("mOpen") : HOW[d.how], d?.reason || "", d?.dissent || ""] : null; }).filter(Boolean));
    return writeXlsx([
      { name: L("Grades", "Gradi"), widths: [36, 20, 10, 10, 10, 12, 14, 14, 24], rows: [[t("tRole"), L("Family", "Famiglia"), t("tPoints"), t("tGrade"), t("tFirst"), t("tEdge"), ...rows[0].others.map((o) => ctx.otherName(o.name)), t("tCheck")], ...rows.map((x) => [ctx.roleName(x.r), x.r.family, r2(x.points), x.grade, x.first ?? "", Number.isFinite(x.edge) ? r2(x.edge) : "", ...x.others.map((o) => o.grade), x.near ? t("cNear") : x.others.some((o) => o.grade !== x.grade) ? t("cMoves") : t("cStable")])] },
      { name: L("Agreed levels", "Livelli decisi"), widths: [36, ...names.map(() => 13)], rows: [[t("tRole"), ...names], ...rows.map((x) => [ctx.roleName(x.r), ...x.levels])] },
      { name: L("Decisions", "Decisioni"), widths: [36, 34, 34, 8, 24, 70, 50], rows: [[t("tRole"), t("bCrit"), t("tFirst"), L("Level", "Livello"), t("mHow"), t("mReason"), t("mDissent")], ...decisions] },
      { name: L("Agreement", "Accordo"), widths: [36, 14, 16, 16], rows: [[t("bCrit"), L("Pairs", "Coppie"), t("kSame"), t("kClose")], ...D.subfactors.map((_, i) => { const a = agreement(cells, i); return [names[i], a.pairs, a.same, a.close]; })] },
      { name: L("Point plan", "Piano dei punti"), widths: [90, 12, 14, 18], rows: [[t("bCrit"), L("Top level", "Livello massimo"), L("Points per level", "Punti per livello"), L("Points at the top", "Punti al massimo")], ...D.subfactors.map((x, i) => [names[i], x.max_level, r2(ctx.steps()[i]), r2(ctx.steps()[i] * x.max_level)]), ...rulesText(ctx, L).map((x) => [x])] },
    ]);
  }
  // a cell that starts like a formula would run in a spreadsheet: it goes in as text
  const cell = (v) => { const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = () => `\ufeff${[["role", "category"], ...ctx.rows().map((x) => [ctx.roleName(x.r), t("oGrade", { g: String(x.grade).padStart(2, "0") })])].map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;

  root.addEventListener("input", (e) => {
    const m = ctx.state.meeting, el = e.target;
    if (el.id === "d-date") m.date = el.value; else if (el.id === "d-place") m.place = el.value.trim();
    else if (el.dataset.absent) m.absent = el.checked ? [...m.absent, el.dataset.absent] : m.absent.filter((x) => x !== el.dataset.absent);
    else if (el.id === "d-role") { pick = el.value; preview(); return; } else return;
    ctx.changed(false); preview();
  });
  root.addEventListener("click", (e) => {
    const on = (k) => e.target.closest(`[data-${k}]`);
    if (on("to")) ctx.go(on("to").dataset.to);
    if (on("word")) { const d = DOCS[on("word").dataset.word][2](); ctx.download(writeDocx(d.blocks, { title: d.title, lang: L("en-GB", "it-IT") }), file(`${d.title} ${d.extra || ""}`, "docx"), DOCX); }
    if (on("show")) { const k = on("show").dataset.show; shown = shown === k ? "" : k; render(); if (shown) preview(true); else root.querySelector(`[data-show="${k}"]`)?.focus(); }
    if (on("excel")) ctx.download(excel(), file(L("job evaluation", "valutazione ruoli"), "xlsx"), XLSX);
    if (on("csv")) ctx.download(csv(), file(L("roles and grades", "ruoli e gradi"), "csv"), "text/csv");
  });
  return { render };
}
