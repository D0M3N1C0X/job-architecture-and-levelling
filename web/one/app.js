// The role leveller page: level one role by hand, or grade a file of roles, with web/engine.js doing the arithmetic.
import { createI18n } from "../design/i18n.js";
import { readTable, matchColumns, applyMapping, savedMapping, rememberMapping, download } from "../design/table.js";
import { writeXlsx } from "../design/xlsx.js";
import { score, peers, fields, levelRows, summarise, matrix } from "../engine.js";

const T = {
  en: {
    brand: "Job architecture and levelling", eyebrow: "Role leveller · EU guidelines on gender-neutral job evaluation",
    title: "Level a role, see its grade",
    lead: "Pick the level that best describes the job on each of the 14 subfactors. Points, grade and the roles of equal value update as you go. Then load a file of roles and get the whole job architecture. Rate the job, not the person in it.",
    privacy: "Everything runs in this page: your levels and your file are sent nowhere. Go offline after the page has loaded and it still works.",
    step1: "Level one role",
    step1sub: "Start from one of the 36 roles of the sample organisation to see how it was levelled, then change any level; or start from a blank role.",
    from: "Start from", blank: "A new role (every level 0)", reset: "Reset to this role",
    outOf: "Points, out of {n}", gradeN: "Grade {g}", edge: "{d} points from the nearest break", edge1: "1 point from the nearest break",
    warn: "Within {n} points of a break: one level of mental effort would move it. Send it back to the committee.",
    wTitle: "Under another weighting", wSame: "same grade", wMoves: "grade {g}",
    w_eu: "EU guidelines (40/35/15/10)", "w_EU guidelines": "EU guidelines (40/35/15/10)", "w_Kit (35/35/15/15)": "Pay transparency kit (35/35/15/15)", "w_Equal (25 each)": "Equal (25 each)",
    peersTitle: "Roles of equal value (same grade)", noPeers: "None of the 36 roles is in this grade.",
    committee: "For the committee", copy: "Copy", copied: "Copied",
    cRole: "Role", cNew: "new role", cPoints: "Points: {p}, grade {g}, {d} from a break", cLevels: "Levels", cChanged: "Changed from the starting role", cNone: "No change from the starting role",
    ofMax: "{v} of {w}",
    step2: "Grade all your roles from a file",
    step2sub: "An Excel or CSV file with one row per role: its name, its family if you have one, and a level from 0 on each of the 14 subfactors. Columns are recognised by code (1.1), by name (Knowledge) or both.",
    drop: "Choose the file, or drop it here", dropHint: ".xlsx or .csv", sample: "Try it on the example: 36 roles",
    template: "Example file, also a template",
    step3: "Check the columns", colsShow: "Show the column matching", run: "Grade the roles", none: "— not in the file —",
    colsAll: "All {n} columns were recognised in “{file}”, {r} rows.", colsSome: "{m} of {n} needed columns are missing in “{file}”: choose them below.",
    f_role: "Role", f_family: "Family",
    errMissing: "These columns are needed: {cols}.", errRead: "The file could not be read: {msg}", errEmpty: "The file has no rows.",
    errRows: "{n} rows could not be read and were left out, for example row {row}: {field} “{value}” (a whole number from 0 to {max}).",
    errRole: "{n} rows could not be read and were left out, for example row {row}: the role has no name.",
    errNone: "No row could be read. Each role needs a name and a whole-number level on every subfactor.",
    kRoles: "Roles graded", kGrades: "Grades used, of {n}", kNear: "Near a break", kMoved: "Moved by another weighting",
    mxTitle: "The job architecture", mxSub: "Grades down, families across. Roles in the same row are of equal value: the Directive expects them in the same pay range.",
    mxGrade: "Grade", noFamily: "No family",
    rolesTitle: "Every role",
    rolesSub: "Points out of 1,200 with the guidelines' weights, the grade, the distance to the nearest break, and the grade under the two other weightings. A role near a break, or one another weighting would move, goes back to the committee before it is final.",
    tRole: "Role", tFamily: "Family", tPoints: "Points", tGrade: "Grade", tEdge: "To a break", tCheck: "Check",
    pNear: "near a break", nearShort: "near a break", pMoved: "weighting moves it", pOk: "stable",
    download: "Download the results (Excel)", print: "Print",
    foot: "The arithmetic is the <a href=\"https://github.com/D0M3N1C0X/job-architecture-and-levelling\">model's</a>, checked against its Python on every change. Level descriptions from the EU-wide guidelines on gender-neutral job evaluation (EC and EIGE, 2026, CC BY 4.0). Synthetic organisation, levels by one analyst as a dry run; not legal advice. Built by Domenico Perroni.",
    xRoles: "Roles", xMatrix: "Architecture", xLevels: "Levels", fileOut: "role-grades",
  },
  it: {
    brand: "Architettura dei ruoli e livelli", eyebrow: "Valutatore dei ruoli · linee guida UE sulla valutazione neutra dei lavori",
    title: "Valuta un ruolo, vedi il suo grado",
    lead: "Scegli il livello che descrive meglio il lavoro su ciascuno dei 14 sottofattori. Punti, grado e ruoli di pari valore si aggiornano mentre scegli. Poi carica un file di ruoli e ottieni l'intera architettura. Si valuta il lavoro, non la persona che lo svolge.",
    privacy: "Tutto avviene in questa pagina: i livelli e il file non vengono inviati da nessuna parte. Scollegati da internet dopo il caricamento e funziona lo stesso.",
    step1: "Valuta un ruolo",
    step1sub: "Parti da uno dei 36 ruoli dell'organizzazione di esempio per vedere come è stato valutato, poi cambia i livelli che vuoi; oppure parti da un ruolo vuoto.",
    from: "Parti da", blank: "Un ruolo nuovo (tutti i livelli a 0)", reset: "Torna a questo ruolo",
    outOf: "Punti, su {n}", gradeN: "Grado {g}", edge: "{d} punti dalla soglia più vicina", edge1: "1 punto dalla soglia più vicina",
    warn: "Entro {n} punti da una soglia: un livello di impegno mentale lo sposterebbe. Rimandalo al comitato.",
    wTitle: "Con un'altra ponderazione", wSame: "stesso grado", wMoves: "grado {g}",
    "w_EU guidelines": "Linee guida UE (40/35/15/10)", "w_Kit (35/35/15/15)": "Kit trasparenza retributiva (35/35/15/15)", "w_Equal (25 each)": "Uguale (25 ciascuno)",
    peersTitle: "Ruoli di pari valore (stesso grado)", noPeers: "Nessuno dei 36 ruoli è in questo grado.",
    committee: "Per il comitato", copy: "Copia", copied: "Copiato",
    cRole: "Ruolo", cNew: "ruolo nuovo", cPoints: "Punti: {p}, grado {g}, {d} da una soglia", cLevels: "Livelli", cChanged: "Cambiati rispetto al ruolo di partenza", cNone: "Nessun cambiamento rispetto al ruolo di partenza",
    ofMax: "{v} su {w}",
    step2: "Gradua tutti i tuoi ruoli da un file",
    step2sub: "Un file Excel o CSV con una riga per ruolo: il nome, la famiglia se c'è, e un livello da 0 su ciascuno dei 14 sottofattori. Le colonne si riconoscono dal codice (1.1), dal nome (Conoscenze) o da entrambi.",
    drop: "Scegli il file, o trascinalo qui", dropHint: ".xlsx o .csv", sample: "Prova con l'esempio: 36 ruoli",
    template: "File di esempio, vale anche come modello",
    step3: "Controlla le colonne", colsShow: "Mostra l'abbinamento delle colonne", run: "Gradua i ruoli", none: "— non nel file —",
    colsAll: "Tutte le {n} colonne riconosciute in «{file}», {r} righe.", colsSome: "Mancano {m} delle {n} colonne necessarie in «{file}»: sceglile qui sotto.",
    f_role: "Ruolo", f_family: "Famiglia",
    errMissing: "Servono queste colonne: {cols}.", errRead: "Il file non si legge: {msg}", errEmpty: "Il file non ha righe.",
    errRows: "{n} righe non si leggono e sono state escluse, per esempio la riga {row}: {field} «{value}» (un numero intero da 0 a {max}).",
    errRole: "{n} righe non si leggono e sono state escluse, per esempio la riga {row}: il ruolo non ha nome.",
    errNone: "Nessuna riga si legge. Ogni ruolo ha bisogno di un nome e di un livello intero su ogni sottofattore.",
    kRoles: "Ruoli graduati", kGrades: "Gradi usati, su {n}", kNear: "Vicini a una soglia", kMoved: "Spostati da un'altra ponderazione",
    mxTitle: "L'architettura dei ruoli", mxSub: "Gradi in verticale, famiglie in orizzontale. I ruoli nella stessa riga sono di pari valore: la Direttiva li vuole nella stessa fascia retributiva.",
    mxGrade: "Grado", noFamily: "Senza famiglia",
    rolesTitle: "Tutti i ruoli",
    rolesSub: "Punti su 1.200 con i pesi delle linee guida, il grado, la distanza dalla soglia più vicina e il grado con le altre due ponderazioni. Un ruolo vicino a una soglia, o che un'altra ponderazione sposta, torna al comitato prima di essere definitivo.",
    tRole: "Ruolo", tFamily: "Famiglia", tPoints: "Punti", tGrade: "Grado", tEdge: "Dalla soglia", tCheck: "Verifica",
    pNear: "vicino a una soglia", nearShort: "vicino a una soglia", pMoved: "la ponderazione lo sposta", pOk: "stabile",
    download: "Scarica i risultati (Excel)", print: "Stampa",
    foot: "I calcoli sono quelli del <a href=\"https://github.com/D0M3N1C0X/job-architecture-and-levelling\">modello</a>, verificati contro il suo Python a ogni modifica. Descrizioni dei livelli dalle linee guida UE sulla valutazione neutra dei lavori (CE ed EIGE, 2026, CC BY 4.0), tradotte da noi. Organizzazione sintetica, livelli assegnati da un solo analista come prova; non è consulenza legale. Realizzato da Domenico Perroni.",
    xRoles: "Ruoli", xMatrix: "Architettura", xLevels: "Livelli", fileOut: "gradi-ruoli",
  },
};

const i18n = createI18n(T, "en");
const t = (k, v) => i18n.t(k, v);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (x) => i18n.number(Math.round(x * 10) / 10, Number.isInteger(Math.round(x * 10) / 10) ? 0 : 1);
let D, F, table, mapping, fileName, result;

// Text from data.json, in the page's language
const it = () => i18n.lang === "it";
const L = {
  factor: (f) => (it() && D.it.factors[f]) || f,
  family: (f) => (it() && D.it.families[f]) || f,
  sfName: (s) => (it() && D.it.subfactors[s.code]?.name) || s.name,
  sfDef: (s) => (it() && D.it.subfactors[s.code]?.definition) || s.definition,
  level: (s, l) => (it() && D.it.levels[s.code]?.[l]) || s.levels[l],
  levelText: (s, l) => (it() && D.it.level_text?.[s.code]?.[l]) || s.level_text[l],
  title: (r) => (it() && D.it.roles[r.role]?.title) || r.title,
  purpose: (r) => (it() && D.it.roles[r.role]?.purpose) || r.purpose,
};

// ---- One role ------------------------------------------------------------------------------------------------
const startRole = () => D.roles.find((r) => r.role === $("from").value);
const baseLevels = () => startRole()?.levels || D.subfactors.map(() => 0);
const current = () => D.subfactors.map((_, i) => Number($(`s${i}`).value));

function drawForm() {
  const keep = $("from").value || "Customer Service L1";
  const levels = $("s0") ? current() : null;
  $("from").innerHTML = `<option value="">${esc(t("blank"))}</option>` + D.families.map((f) => `<optgroup label="${esc(L.family(f))}">` +
    D.roles.filter((r) => r.family === f).map((r) => `<option value="${esc(r.role)}">${esc(L.title(r))} (${r.level})</option>`).join("") + "</optgroup>").join("");
  $("from").value = keep;
  let html = "", last = "";
  D.subfactors.forEach((s, i) => {
    if (s.factor !== last) { html += `<div class="factor"><h3>${esc(L.factor(s.factor))}</h3><span id="f-${i}"></span></div>`; last = s.factor; }
    html += `<div class="sf" id="row${i}"><div class="nm" id="n${i}"><b>${s.code}</b>${esc(L.sfName(s))}</div><div class="pts" id="p${i}"></div>
      <p class="def" id="d${i}">${esc(L.sfDef(s))}</p>
      <select class="s-select" id="s${i}" aria-labelledby="n${i}" aria-describedby="d${i} lt${i}">${s.levels.map((_, l) => `<option value="${l}">${l} · ${esc(L.level(s, l))}</option>`).join("")}</select>
      <p class="lt" id="lt${i}"></p></div>`;
  });
  $("form").innerHTML = html;
  D.subfactors.forEach((_, i) => $(`s${i}`).addEventListener("change", update));
  (levels || baseLevels()).forEach((l, i) => { $(`s${i}`).value = l; });
  $("outof").textContent = t("outOf", { n: i18n.number(D.total) });
  const lo = D.bands.start, hi = lo + D.bands.n * D.bands.width;
  $("ticks").innerHTML = Array.from({ length: D.bands.n }, (_, k) => `<span style="left:${((k + 0.5) / D.bands.n * 100).toFixed(2)}%">${k + 1}</span>`).join("");
  showPurpose();
  update();
}

function showPurpose() { const r = startRole(); $("purpose").textContent = r ? `${L.title(r)}: ${L.purpose(r)}` : ""; }

function load() {
  baseLevels().forEach((l, i) => { $(`s${i}`).value = l; });
  showPurpose();
  update();
}

function update() {
  const lv = current(), base = baseLevels(), s = score(D, lv);
  D.subfactors.forEach((sf, i) => {
    $(`p${i}`).textContent = fmt(s.points[i]);
    $(`lt${i}`).textContent = L.levelText(sf, lv[i]);
    $(`row${i}`).classList.toggle("changed", lv[i] !== base[i]);
  });
  const firstOf = {};
  D.subfactors.forEach((sf, i) => { if (!(sf.factor in firstOf)) firstOf[sf.factor] = i; });
  for (const f of D.factors) $(`f-${firstOf[f.name]}`).textContent = t("ofMax", { v: fmt(s.byFactor[f.name]), w: fmt(f.weight * D.total / 100) });
  $("total").textContent = fmt(s.total);
  $("grade").textContent = t("gradeN", { g: s.grade });
  $("edge").textContent = t(fmt(s.toBreak) === "1" ? "edge1" : "edge", { d: fmt(s.toBreak) });
  $("mb-total").textContent = fmt(s.total);
  $("mb-grade").textContent = t("gradeN", { g: s.grade });
  $("mb-warn").textContent = s.nearBreak ? t("nearShort") : "";
  $("warn").innerHTML = s.nearBreak ? `<div class="warn">${esc(t("warn", { n: D.bands.boundary }))}</div>` : "";
  $("bars").innerHTML = D.factors.map((f) => {
    const w = f.weight * D.total / 100, v = s.byFactor[f.name];
    return `<div class="b"><span>${esc(L.factor(f.name))}</span><div class="track"><div class="fill" style="width:${(v / w * 100).toFixed(2)}%"></div></div><span class="num">${fmt(v)}</span></div>`;
  }).join("");
  const lo = D.bands.start, span = D.bands.n * D.bands.width, x = (p) => Math.max(0, Math.min(100, (p - lo) / span * 100));
  $("scale").innerHTML = Array.from({ length: D.bands.n }, (_, k) =>
    `<div class="band${k + 1 === s.grade ? " on" : ""}" style="left:${x(lo + k * D.bands.width)}%;width:${100 / D.bands.n}%"></div>`).join("") +
    `<div class="mark" style="left:${x(s.total)}%"></div>`;
  $("weights").innerHTML = others().map((w) => {
    const r = s.weightings[w.name];
    return `<tr><td>${esc(t(`w_${w.name}`))}</td><td class="num">${fmt(r.total)}</td><td class="num">${r.grade === s.grade ? esc(t("wSame")) : `<span class="s-pill is-medium">${esc(t("wMoves", { g: r.grade }))}</span>`}</td></tr>`;
  }).join("");
  const p = peers(D, s.grade, $("from").value);
  $("peers").innerHTML = p.length ? p.map((r) => `<li>${esc(L.title(r))} <small>(${esc(L.family(r.family))} ${r.level}, ${fmt(r.points)})</small></li>`).join("")
    : `<li>${esc(t("noPeers"))}</li>`;
  const changed = D.subfactors.map((sf, i) => (lv[i] !== base[i] ? `${sf.code} ${L.sfName(sf)}: ${base[i]} → ${lv[i]}` : null)).filter(Boolean);
  const r = startRole();
  $("out").value = [`${t("cRole")}: ${r ? L.title(r) : t("cNew")}`, t("cPoints", { p: fmt(s.total), g: s.grade, d: fmt(s.toBreak) }),
    `${t("cLevels")}: ` + D.subfactors.map((sf, i) => `${sf.code}=${lv[i]}`).join(" "),
    changed.length ? `${t("cChanged")}: ${changed.join("; ")}` : t("cNone")].join("\n");
}

// ---- A file of roles -----------------------------------------------------------------------------------------
function message(id, text) { const el = $(id); el.textContent = text; el.classList.toggle("is-shown", Boolean(text)); }
const label = (f) => (f.key === "role" || f.key === "family" ? t(`f_${f.key}`) : `${f.key} ${L.sfName(D.subfactors.find((s) => s.code === f.key))}`);

async function loadFile(file) {
  message("errore", ""); message("avviso", "");
  $("risultati").style.display = "none";
  let read;
  try { read = await readTable(file, { fields: F }); } catch (e) { message("errore", t("errRead", { msg: e.message })); return; }
  if (!read.rows.length) { message("errore", t("errEmpty")); return; }
  table = read;
  fileName = file.name;
  $("file-name").textContent = file.name;
  $("drop").classList.add("is-done");
  mapping = matchColumns(table.headers, F, savedMapping("roles", table.headers)).mapping;
  $("colonne").style.display = "block";
  drawMapping();
  if (F.every((f) => !f.required || mapping[f.key])) run();
}

function drawMapping() {
  const missing = F.filter((f) => f.required && !mapping[f.key]).length;
  $("col-sub").textContent = missing ? t("colsSome", { m: missing, n: F.filter((f) => f.required).length, file: fileName })
    : t("colsAll", { n: Object.values(mapping).filter(Boolean).length, file: fileName, r: i18n.number(table.rows.length) });
  $("cols-box").open = missing > 0;
  const opts = (sel) => `<option value="">${esc(t("none"))}</option>` + table.headers.map((h) => `<option${h === sel ? " selected" : ""}>${esc(h)}</option>`).join("");
  $("mappa").innerHTML = F.map((f) => `<div class="s-map-row${f.required && !mapping[f.key] ? " is-missing" : ""}">
    <label class="need" for="m-${esc(f.key)}">${esc(label(f))}${f.required ? " *" : ""}</label>
    <select class="s-select" id="m-${esc(f.key)}" data-key="${esc(f.key)}">${opts(mapping[f.key])}</select></div>`).join("");
  $("mappa").querySelectorAll("select").forEach((s) => s.addEventListener("change", () => { mapping[s.dataset.key] = s.value || undefined; drawMapping(); }));
}

function run() {
  message("errore", ""); message("avviso", "");
  const missing = F.filter((f) => f.required && !mapping[f.key]).map(label);
  if (missing.length) { message("avviso", t("errMissing", { cols: missing.join(", ") })); return; }
  rememberMapping("roles", table.headers, mapping);
  const { roles, errors } = levelRows(D, applyMapping(table.rows, mapping));
  if (errors.length) {
    const e = errors[0];
    message("avviso", e.field === "role" ? t("errRole", { n: errors.length, row: e.row }) : t("errRows", { n: errors.length, row: e.row, field: e.field, value: e.value, max: e.max }));
  }
  if (!roles.length) { message("errore", t("errNone")); return; }
  result = { roles, summary: summarise(D, roles), matrix: matrix(D, roles) };
  draw();
  $("risultati").style.display = "block";
  $("risultati").scrollIntoView({ behavior: "smooth", block: "start" });
}

const fam = (f) => (f === "—" ? t("noFamily") : L.family(f));
const others = () => D.weightings.filter((w) => w.name !== "EU guidelines");
const check = (r) => (r.nearBreak ? `<span class="s-pill is-high">${esc(t("pNear"))}</span>`
  : others().some((w) => r.weightings[w.name].grade !== r.grade) ? `<span class="s-pill is-medium">${esc(t("pMoved"))}</span>`
    : `<span class="s-pill is-ok">${esc(t("pOk"))}</span>`);

function draw() {
  const s = result.summary;
  $("kpis").innerHTML = [[t("kRoles"), i18n.number(s.roles)], [t("kGrades", { n: D.bands.n }), s.gradesUsed], [t("kNear"), s.nearBreak], [t("kMoved"), s.moved]]
    .map(([k, v]) => `<div class="s-kpi"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join("");
  const m = result.matrix;
  $("tab-mx").innerHTML = `<thead><tr><th class="g">${esc(t("mxGrade"))}</th>${m.families.map((f) => `<th>${esc(fam(f))}</th>`).join("")}</tr></thead><tbody>` +
    m.grades.map((g, gi) => `<tr><td class="g">${g}</td>${m.cells[gi].map((c) => `<td>${c.map((n) => `<span>${esc(n)}</span>`).join("")}</td>`).join("")}</tr>`).join("") + "</tbody>";
  $("tab-roles").innerHTML = `<thead><tr><th>${esc(t("tRole"))}</th><th>${esc(t("tFamily"))}</th><th class="num">${esc(t("tPoints"))}</th><th class="num">${esc(t("tGrade"))}</th><th class="num">${esc(t("tEdge"))}</th>${others().map((w) => `<th class="num">${esc(t(`w_${w.name}`))}</th>`).join("")}<th>${esc(t("tCheck"))}</th></tr></thead><tbody>` +
    [...result.roles].sort((a, b) => b.total - a.total).map((r) => `<tr><td>${esc(r.role)}</td><td>${esc(r.family ? L.family(r.family) : "")}</td><td class="num">${fmt(r.total)}</td><td class="num">${r.grade}</td><td class="num">${fmt(r.toBreak)}</td>${others().map((w) => `<td class="num">${r.weightings[w.name].grade}</td>`).join("")}<td>${check(r)}</td></tr>`).join("") + "</tbody>";
}

function exportXlsx() {
  const round = (x) => Math.round(x * 100) / 100;
  const roles = [[t("tRole"), t("tFamily"), t("tPoints"), t("tGrade"), t("tEdge"), ...others().map((w) => t(`w_${w.name}`)), t("tCheck")],
    ...result.roles.map((r) => [r.role, r.family, round(r.total), r.grade, round(r.toBreak), ...others().map((w) => r.weightings[w.name].grade),
      r.nearBreak ? t("pNear") : others().some((w) => r.weightings[w.name].grade !== r.grade) ? t("pMoved") : t("pOk")])];
  const m = result.matrix;
  const mx = [[t("mxGrade"), ...m.families.map(fam)], ...m.grades.map((g, gi) => [g, ...m.cells[gi].map((c) => c.join(" / "))])];
  const lv = [[t("tRole"), ...D.subfactors.map((s) => `${s.code} ${L.sfName(s)}`)], ...result.roles.map((r) => [r.role, ...r.levels])];
  download(writeXlsx([{ name: t("xRoles"), rows: roles, widths: [34, 18, 10, 8, 10, 16, 16, 20] },
    { name: t("xMatrix"), rows: mx, widths: [8, ...m.families.map(() => 28)] }, { name: t("xLevels"), rows: lv, widths: [34, ...D.subfactors.map(() => 12)] }]),
  `${t("fileOut")}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}

// ---- Start ---------------------------------------------------------------------------------------------------
async function start() {
  const res = await fetch("../data.json");
  D = await res.json();
  F = fields(D);
  i18n.apply();
  drawForm();
  $("from").addEventListener("change", load);
  $("reset").addEventListener("click", load);
  $("copy").addEventListener("click", () => navigator.clipboard?.writeText($("out").value).then(() => {
    $("copied").textContent = t("copied"); setTimeout(() => { $("copied").textContent = ""; }, 1500);
  }));
  $("file").addEventListener("change", (e) => e.target.files[0] && loadFile(e.target.files[0]));
  const drop = $("drop");
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("is-over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("is-over"); if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); });
  $("esempio").addEventListener("click", async () => {
    const r = await fetch("../sample_roles.csv");
    if (!r.ok) { message("errore", t("errRead", { msg: r.status })); return; }
    loadFile(new File([await r.text()], "sample_roles.csv", { type: "text/csv" }));
  });
  $("calcola").addEventListener("click", run);
  // On a phone the panel sits below the 14 subfactors: a small bar keeps points and grade in sight while choosing.
  if ("IntersectionObserver" in window) {
    const seen = { form: false, panel: false };
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { seen[e.target.id === "form" ? "form" : "panel"] = e.isIntersecting; });
      $("minibar").classList.toggle("on", seen.form && !seen.panel);
    });
    io.observe($("form")); io.observe(document.querySelector(".panel"));
  }
  $("scarica").addEventListener("click", exportXlsx);
  $("stampa").addEventListener("click", () => window.print());
  i18n.onChange(() => { drawForm(); if (table) drawMapping(); if (result) draw(); });
}
start();
