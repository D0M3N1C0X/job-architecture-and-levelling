// The page's frame: the state, the seven stops, the working file and a member's own sheet. Each stop draws itself
// (ws/*.js) from the same state; the arithmetic is committee.js, checked against src/committee.py on every change.
// Nothing here talks to a server: data.json and sample_case.json come from this same folder.
import { stepPoints, differences, settled, bands, median, TOOL5, dominance, total, grade } from "./committee.js";
import { createI18n } from "./design/i18n.js";
import { download } from "./design/table.js";
import { lock, unlock, MIN_PASSWORD } from "./workfile.js";
import { UI } from "./text.js";
import { roles } from "./ws/roles.js";
import { committee } from "./ws/committee.js";
import { sheets } from "./ws/sheets.js";
import { sheet, SHEET_FORMAT } from "./ws/sheet.js";
import { gaps } from "./ws/differences.js";
import { meeting } from "./ws/meeting.js";
import { result } from "./ws/result.js";
import { documents } from "./ws/documents.js";

const $ = (id) => document.getElementById(id);
const i18n = createI18n(UI, "en"), t = i18n.t;
i18n.apply();
const get = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { message(t("loadFail", { e: e.message })); throw e; });
const D = await get("./data.json");
const EU = Object.fromEntries(D.factors.map((f) => [f.name, f.weight]));
export const MAX_ROLES = 400;

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const newRound = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, "0")).join("");
const EMPTY = () => ({ round: newRound(), company: "", rules: { weights: { ...EU }, reason: "", bands: "rule", start: 240, width: 90 },
  roles: [], members: [], scores: {}, notes: {}, skip: {}, decisions: {}, meeting: { date: "", place: "", absent: [] }, sample: false, next: 1 });
// `alone` holds the member's id when the page is that member's sheet, opened from a file
let state = EMPTY(), view = "roles", dirty = false, fileName = "", cache = {}, alone = "";

const isIt = () => i18n.lang === "it";
const localIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const keep = (k, f) => (cache[k] ??= f());
const blank = (row) => !row || row.some((v) => v === null || v === undefined);

const ctx = {
  $, t, esc, download, D, EU, i18n, MAX_ROLES,
  get lang() { return i18n.lang; }, get isIt() { return isIt(); }, get state() { return state; }, get alone() { return alone; }, get today() { return localIso(new Date()); },
  date: (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(isIt() ? "it-IT" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""),
  number: (x, d) => i18n.number(x, d ?? (Number.isInteger(Math.round(x * 10) / 10) ? 0 : 1)), // "100%" only when it is all of them
  percent: (x, d = 0) => (x < 1 && x >= 0.995 && !d ? i18n.percent(Math.floor(x * 1000) / 1000, 1) : i18n.percent(x, d)),
  // names and texts of the plan, in the page's language
  factor: (f) => (isIt() && D.it.factors[f]) || f, sf: (s) => (isIt() && D.it.subfactors[s.code].name) || s.name, sfDef: (s) => (isIt() && D.it.subfactors[s.code].definition) || s.definition,
  level: (s, l) => (isIt() && D.it.levels[s.code][l]) || s.levels[l], levelText: (s, l) => (isIt() && D.it.level_text[s.code][l]) || s.level_text[l],
  role: (id) => state.roles.find((r) => r.id === id), member: (id) => state.members.find((m) => m.id === id),
  memberName: (m) => m.name || t("cUnnamed", { n: state.members.indexOf(m) + 1 }),
  roleName: (r) => (r.level ? `${r.title} (${r.level})` : r.title), count: (n) => t(n === 1 ? "role1" : "roleN", { n }),
  // ---- the rules in force: a set of weights that does not add up to 100, or bands out of range, leaves the default in place
  weightsOk: () => Math.abs(Object.values(state.rules.weights).reduce((a, b) => a + b, 0) - 100) < 1e-9 && Object.values(state.rules.weights).every((w) => w >= 0),
  weights: () => (ctx.weightsOk() ? state.rules.weights : EU),
  isEu: () => D.factors.every((f) => ctx.weights()[f.name] === f.weight),
  ownOk: () => state.rules.start >= 0 && state.rules.start <= 1100 && state.rules.width >= 20 && state.rules.width <= 600,
  // ---- what the scores say
  steps: () => keep("steps", () => stepPoints(D.subfactors, ctx.weights())),
  diff: () => keep("diff", () => {
    const ids = state.roles.map((r) => r.id), members = state.members.map((m) => m.id), run = (rule) => differences(ids, members, state.scores, ctx.steps(), rule);
    if (state.rules.bands === "tool5") return run(TOOL5);
    const d = run(null);
    return state.rules.bands === "own" && ctx.ownOk() ? run(bands(state.rules.start, state.rules.width, Math.max(0, ...Object.values(d.first)))) : d;
  }),
  progress: (id) => { const s = state.scores[id] || {}, skip = state.skip[id] || [], done = state.roles.filter((r) => !skip.includes(r.id) && !blank(s[r.id])).length;
    return { done, skipped: skip.length, all: state.roles.length, some: state.roles.some((r) => (s[r.id] || []).some((v) => v !== null && v !== undefined)), complete: state.roles.length > 0 && done + skip.length === state.roles.length }; },
  comparable: () => Object.values(ctx.diff().cells).some((row) => row.some((c) => c && c.n > 1)),
  // ---- what the meeting decided: per role the levels (null where open), how many points it had to discuss and are left
  finals: () => keep("finals", () => Object.fromEntries(state.roles.map((r) => {
    const cells = ctx.diff().cells[r.id], dec = state.decisions[r.id] || {}, levels = D.subfactors.map((s, i) => settled(cells[i], dec[s.code]));
    const talk = D.subfactors.map((s, i) => i).filter((i) => (cells[i] && cells[i].state !== "agreed") || dec[D.subfactors[i].code]);
    return [r.id, { levels, talk, open: levels.map((l, i) => (l === null ? i : -1)).filter((i) => i >= 0), closed: levels.every((l) => l !== null), unscored: cells.every((c) => !c) && !Object.keys(dec).length }];
  }))),
  closed: () => state.roles.filter((r) => ctx.finals()[r.id].closed),
  points: () => { const f = Object.values(ctx.finals()), all = f.reduce((a, x) => a + new Set([...x.talk, ...x.open]).size, 0), left = f.reduce((a, x) => a + x.open.length, 0); return { all, left, done: all - left }; },
  dominance: () => Object.fromEntries(state.roles.map((r) => [r.id, dominance(r.women, r.men)])),
  first: (id) => { const p = ctx.diff().first[id]; return p === undefined ? null : grade(p, ctx.diff().bands); },
  score: (id) => { const p = total(ctx.finals()[id].levels, ctx.steps()); return { points: p, grade: grade(p, ctx.diff().bands) }; },
  median,
  changed(redraw = true) { cache = {}; dirty = true; status(); if (redraw) draw(); else counters(); },
  go, message, save: (row, name, type) => download(row, name, type),
  openPoint: (role, i) => { WS.meeting.open(role, i); go("meeting"); },
  fillIn: (id) => { WS.sheet.start(id); show("sheet"); },
  leaveSample() { if (state.sample) { const company = state.company; state = EMPTY(); state.company = company === "Velatura" ? "" : company; $("company").value = state.company; cache = {}; } },
  async sample() {
    const x = await get("./sample_case.json"), side = isIt() ? 1 : 0, own = Object.fromEntries;
    const pick = (o) => own(Object.entries(o).map(([m, rs]) => [m, own(Object.entries(rs).map(([r, ns]) => [r, own(Object.entries(ns).map(([k, v]) => [k, v[side]]))]))]));
    state = { ...EMPTY(), company: "Velatura", sample: true, next: x.roles.length + 1, scores: x.scores, notes: pick(x.notes),
      roles: x.roles.map((r) => ({ ...r, title: r.title[side], family: r.family[side], profile: r.profile[side] })), members: x.members.map((m) => ({ ...m, job: m.job[side] })),
      decisions: own(Object.entries(x.decisions).map(([r, ds]) => [r, own(Object.entries(ds).map(([k, d]) => [k, { ...d, ...(d.reason ? { reason: d.reason[side] } : {}), ...(d.dissent ? { dissent: d.dissent[side] } : {}) }]))])) };
    $("company").value = state.company; cache = {}; dirty = false; fileName = ""; status(); draw();
  },
  slug: (s) => String(s).normalize("NFD").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 50),
  leaveSheet() { state = EMPTY(); alone = ""; dirty = false; fileName = ""; cache = {}; $("company").value = ""; frame(); go("roles"); status(); },
  sheetSaved() { dirty = false; status(); },
};

const WS = { roles: roles(ctx), committee: committee(ctx), sheets: sheets(ctx), differences: gaps(ctx), meeting: meeting(ctx), result: result(ctx), documents: documents(ctx), sheet: sheet(ctx) };
const VIEWS = Object.keys(WS).filter((v) => v !== "sheet");

// ---- moving between the stops ---------------------------------------------------------------------------------------
function message(text, kind = "error") {
  const el = $("message");
  el.textContent = text;
  el.className = `s-msg is-${kind}${text ? " is-shown" : ""}`;
  if (text) el.scrollIntoView({ block: "center" });
}
function counters() {
  const any = state.roles.length > 0;
  document.querySelectorAll("#line button").forEach((b) => { b.disabled = b.dataset.v !== "roles" && !any; b.title = b.disabled ? t("wLocked") : ""; });
  $("go").disabled = !any;
  const ready = state.members.filter((m) => ctx.progress(m.id).complete).length, p = ctx.points(), started = any && ctx.comparable();
  $("nav-sheets").hidden = !any || !state.members.length; $("nav-sheets").textContent = `${ready}/${state.members.length}`;
  $("nav-meeting").hidden = !started || !p.left; $("nav-meeting").textContent = p.left;
}
function draw() { if (!alone) counters(); WS[view].render(); }
function show(to) {
  const before = view;
  view = to;
  document.querySelectorAll("[data-view]").forEach((x) => { x.hidden = x.dataset.view !== view; });
  const at = view === "sheet" ? "sheets" : view;
  document.querySelectorAll("#line button").forEach((b) => { if (b.dataset.v === at) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  draw();
  if (before === view) return false;
  message("");
  scrollTo({ top: 0 });
  const line = document.querySelector(".line"), b = document.querySelector("#line [aria-current]");
  if (b) line.scrollTo({ left: b.offsetLeft - (line.clientWidth - b.offsetWidth) / 2 });
  return true;
}
function go(to, history_ = true) {
  if (alone) return show("sheet");
  const next = VIEWS.includes(to) && (to === "roles" || state.roles.length) ? to : "roles";
  if (show(next) && history_) history.pushState({ v: view }, "", view === "roles" ? location.pathname + location.search : `#${view}`);
}
document.querySelectorAll("#line button").forEach((b) => b.addEventListener("click", () => go(b.dataset.v)));
$("go").addEventListener("click", () => go("committee"));
addEventListener("popstate", (e) => go(e.state?.v || "roles", false));
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
// a member's sheet has no stops, no working file and nobody else's levels
function frame() {
  document.querySelector(".line").hidden = Boolean(alone);
  for (const id of ["save", "clear"]) $(id).hidden = Boolean(alone);
  $("company").readOnly = Boolean(alone);
}

// ---- the working file --------------------------------------------------------------------------------------------------
const worth = () => (state.roles.length > 0 || state.members.length > 0) && !(state.sample && !dirty);
function status() { $("saved").textContent = !worth() ? "" : dirty ? t("wNotSaved") : fileName ? t("wSavedAs", { f: fileName }) : ""; }
$("company").addEventListener("input", (e) => { state.company = e.target.value.trim(); dirty = true; status(); });
addEventListener("beforeunload", (e) => { if (dirty && worth()) e.preventDefault(); });
$("clear").addEventListener("click", () => {
  if (dirty && worth() && !confirm(t("wClearAsk"))) return;
  state = EMPTY(); cache = {}; dirty = false; fileName = ""; $("company").value = "";
  WS.roles.close(); go("roles"); draw(); status(); message("");
});

// Only what this page writes, in the shape it writes it: a file is data, whoever made it.
const text = (v, max = 4000) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, max) : "");
const object = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const list = (v) => (Array.isArray(v) ? v : []);
const whole = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null);
const cleanRole = (r) => {
  const y = { id: text(r?.id, 12), title: text(r?.title, 200).trim(), family: text(r?.family, 120), level: text(r?.level, 60), profile: text(r?.profile, 6000) };
  if (!/^R\d+$/.test(y.id) || !y.title) throw new Error("format");
  return y;
};
const cleanMember = (m) => {
  if (!/^M\d+$/.test(text(m?.id, 12))) throw new Error("format");
  return { id: m.id, name: text(m.name, 120), job: text(m.job, 120), part: ["chair", "devil"].includes(m.part) ? m.part : "", rep: m.rep === true, gender: ["F", "M", "X"].includes(m.gender) ? m.gender : "" };
};
const unique = (xs) => { if (new Set(xs.map((x) => x.id)).size !== xs.length) throw new Error("format"); return xs; };
// one member's levels and notes, for roles that exist
function cleanSheet(roleIds, scores, notes, skip) {
  const s = {}, n = {};
  for (const id of roleIds) {
    const row = list(object(scores)[id]), said = object(object(notes)[id]);
    if (row.length) s[id] = D.subfactors.map((f, i) => whole(row[i], f.max_level));
    const kept = Object.fromEntries(["*", ...D.subfactors.map((f) => f.code)].map((k) => [k, text(said[k], 1000)]).filter(([, v]) => v));
    if (Object.keys(kept).length) n[id] = kept;
  }
  return { scores: s, notes: n, skip: roleIds.filter((id) => list(skip).includes(id)) };
}
ctx.cleanSheet = cleanSheet;
function clean(x) {
  if (!Array.isArray(x?.roles) || !Array.isArray(x.members) || x.roles.length > MAX_ROLES) throw new Error("format");
  const out = EMPTY(), rules = object(x.rules), ids = [];
  out.round = /^[0-9a-f]{12}$/.test(text(x.round)) ? x.round : out.round;
  out.company = text(x.company, 80);
  out.roles = unique(x.roles.map((r) => ({ ...cleanRole(r), women: whole(r.women, 1e6), men: whole(r.men, 1e6) })));
  out.members = unique(x.members.slice(0, 30).map(cleanMember));
  for (const f of D.factors) { const w = object(rules.weights)[f.name]; if (Number.isFinite(w) && w >= 0 && w <= 100) out.rules.weights[f.name] = w; }
  out.rules.reason = text(rules.reason, 1000);
  out.rules.bands = ["rule", "tool5", "own"].includes(rules.bands) ? rules.bands : "rule";
  for (const k of ["start", "width"]) if (Number.isFinite(rules[k])) out.rules[k] = rules[k];
  ids.push(...out.roles.map((r) => r.id));
  for (const m of out.members) { const c = cleanSheet(ids, object(x.scores)[m.id], object(x.notes)[m.id], object(x.skip)[m.id]); out.scores[m.id] = c.scores; out.notes[m.id] = c.notes; out.skip[m.id] = c.skip; }
  for (const id of ids) for (const s of D.subfactors) {
    const d = object(object(object(x.decisions)[id])[s.code]);
    if (d.parked === true) (out.decisions[id] ??= {})[s.code] = { parked: true, reason: text(d.reason, 2000) };
    else if (["consensus", "majority", "together"].includes(d.how)) (out.decisions[id] ??= {})[s.code] = { level: whole(d.level, s.max_level), how: d.how, reason: text(d.reason, 2000), dissent: text(d.dissent, 2000) };
  }
  const m = object(x.meeting);
  out.meeting = { date: /^\d{4}-\d{2}-\d{2}$/.test(text(m.date)) ? m.date : "", place: text(m.place, 200), absent: out.members.map((y) => y.id).filter((y) => list(m.absent).includes(y)) };
  out.sample = x.sample === true;
  out.next = Math.max(0, ...ids.map((r) => Number(r.slice(1)))) + 1;
  return out;
}

// A member's own sheet: the roles and that member's levels, nothing about the others or about who holds the roles.
function openSheet(x, name) {
  const next = EMPTY();
  next.round = text(x.round, 12); next.company = text(x.company, 80);
  next.roles = unique(list(x.roles).slice(0, MAX_ROLES).map(cleanRole));
  const m = cleanMember(object(x.member));
  if (!next.roles.length) throw new Error("format");
  next.members = [m];
  const c = cleanSheet(next.roles.map((r) => r.id), x.scores, x.notes, x.skip);
  next.scores[m.id] = c.scores; next.notes[m.id] = c.notes; next.skip[m.id] = c.skip;
  state = next; cache = {}; alone = m.id; dirty = false; fileName = name; $("company").value = state.company;
  WS.sheet.start(m.id); frame(); show("sheet"); draw(); status();
}

let opening = null;
function dialogError(s) { $("dialog-error").textContent = s; $("dialog-error").classList.toggle("is-shown", Boolean(s)); }
function dialog(file) {
  opening = file;
  $("dialog-title").textContent = t(file ? "lOpenT" : "lSaveT");
  $("dialog-text").textContent = file ? `${file.name}. ${worth() ? t("lReplace") : ""}` : t("lSaveP");
  $("password-hint").textContent = file ? "" : t("lPassHint", { n: MIN_PASSWORD });
  $("password-again").hidden = Boolean(file);
  $("dialog-ok").textContent = t(file ? "lOpenDo" : "lDo");
  $("password").autocomplete = file ? "current-password" : "new-password";
  dialogError("");
  $("dialog").showModal();
}
$("save").addEventListener("click", () => dialog(null));
$("open").addEventListener("click", () => $("work-file").click());
$("work-file").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  let x = null;
  try { x = JSON.parse(await f.text()); } catch { /* not ours: the dialog says so once there is a password to try */ }
  if (x?.format !== SHEET_FORMAT) { if (typeof x?.data === "string") dialog(f); else message(t("lBadFormat")); return; }
  if (x.version !== 1) { message(t("lBadVersion")); return; }
  // whoever runs the evaluation loads it in the sheets; for anybody else it is their own sheet
  if (!alone && state.round === x.round) { go("sheets"); WS.sheets.load([f]); return; }
  if (dirty && worth() && !confirm(t("lReplace"))) return;
  try { openSheet(x, f.name); } catch { message(t("lBadFormat")); }
});
$("dialog-cancel").addEventListener("click", () => $("dialog").close());
$("dialog").addEventListener("close", () => { $("password").value = ""; $("password-2").value = ""; opening = null; });
$("dialog-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const password = $("password").value, ok = $("dialog-ok"), label = ok.textContent, file = opening;
  if (!file && password.length < MIN_PASSWORD) return dialogError(t("lShort", { n: MIN_PASSWORD }));
  if (!file && password !== $("password-2").value) return dialogError(t("lDiffer"));
  dialogError(""); ok.disabled = true; ok.textContent = t("lWorking");
  try {
    if (file) {
      const next = clean(await unlock(await file.text(), password));
      state = next; cache = {}; dirty = false; fileName = file.name; alone = ""; frame();
      $("company").value = state.company;
      WS.roles.close();
      $("dialog").close();
      go(ctx.points().left && ctx.comparable() ? "meeting" : "roles"); draw();
      message(t("lOpened"), "info");
    } else {
      const name = `${ctx.slug(state.company) || "job-evaluation"}_${ctx.today}.jlcase`;
      download(await lock(state, password), name, "application/json");
      dirty = false; fileName = name;
      $("dialog").close();
    }
    status();
  } catch (e) {
    dialogError({ password: t("lBadPass"), format: t("lBadFormat"), version: t("lBadVersion") }[e.message] || t("lFail", { e: e.message }));
  } finally { ok.disabled = false; ok.textContent = label; }
});

go("roles", false);
status();
// Until the settings are loaded nothing here listens, so these start disabled in the page
document.querySelectorAll("[data-wait]").forEach((x) => { x.disabled = false; });
// an untouched sample follows the page's language; anything the person wrote stays as written
i18n.onChange(async () => { status(); if (state.sample && !dirty) await ctx.sample(); WS.roles.language(); draw(); });
// Opened once, the page works without a connection: the worker keeps a copy of the page's own files, never of the person's
if ("serviceWorker" in navigator && isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
