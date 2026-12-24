// The documents, written from the page's state: the minutes, the sheet of a role, the note for the staff. Blocks as
// docx.js takes them. No document says who gave which level.
import { agreement, BOUNDARY } from "./committee.js";

const HOW = { consensus: ["by consensus", "di comune accordo"], majority: ["by majority", "a maggioranza"], together: ["majority level confirmed, nobody objecting", "confermato il livello della maggioranza, senza obiezioni"] };

// "level 3 from 2 members, level 4 from 3"
export function given(c, L) {
  if (!c) return L("not scored", "non valutato");
  return [...new Set(c.values)].map((v) => { const n = c.values.filter((x) => x === v).length; return `${L("level", "livello")} ${v} ${L("from", "da")} ${n}`; }).join(", ");
}

export function rulesText(ctx, L) {
  const b = ctx.diff().bands, w = ctx.D.factors.map((f) => `${ctx.factor(f.name)} ${ctx.number(ctx.weights()[f.name])}%`).join(", "), r = ctx.state.rules;
  return [`${L("Weights", "Pesi")}: ${w}${ctx.isEu() ? L(" (the guidelines' default)", " (i valori predefiniti delle linee guida)") : ""}.${!ctx.isEu() ? ` ${L("Reason for departing from the guidelines' default", "Motivo per cui non si usano i valori predefiniti delle linee guida")}: ${r.reason || L("not written yet", "ancora da scrivere")}.` : ""}`,
    b.closed ? L("Grades: the ten groups of 120 points of Tool 5.", "Gradi: i dieci gruppi da 120 punti dello Strumento 5.")
      : r.bands === "own" && ctx.ownOk() ? L(`Grades: ${b.n} bands of ${ctx.number(b.width)} points from ${ctx.number(b.start)}, chosen by the company.`, `Gradi: ${b.n} fasce da ${ctx.number(b.width)} punti a partire da ${ctx.number(b.start)}, scelte dall'azienda.`)
        : L(`Grades: ${b.n} bands of ${b.width} points from ${b.start}, placed on the first scores, before any decision, where the fewest roles sat within ${BOUNDARY} points of a break.`, `Gradi: ${b.n} fasce da ${b.width} punti a partire da ${b.start}, messe sulle prime valutazioni, prima di ogni decisione, dove meno ruoli cadevano entro ${BOUNDARY} punti da una soglia.`)];
}

export function minutes(ctx, L) {
  const s = ctx.state, { cells } = ctx.diff(), fin = ctx.finals(), a = agreement(cells), rows = ctx.rows(), out = [], line = "______________________";
  const absent = s.members.filter((m) => s.meeting.absent.includes(m.id)), part = (m) => [m.part === "chair" ? L("chair", "presidente") : m.part === "devil" ? L("devil's advocate", "avvocato del diavolo") : "", m.rep ? L("represents the workers", "rappresenta i lavoratori") : ""].filter(Boolean).join(", ");
  out.push({ h1: L("Minutes of the job evaluation committee", "Verbale del comitato di valutazione dei ruoli") });
  out.push({ p: `**${s.company || L("Company", "Azienda")}**\n${s.meeting.place || line}, ${s.meeting.date ? ctx.date(s.meeting.date) : line}` });
  out.push({ h2: L("Who took part", "Chi ha partecipato") });
  out.push({ table: [[L("Name", "Nome"), L("Job or office", "Ruolo o ufficio"), L("In the committee", "Nel comitato"), L("Meeting", "Riunione")], ...s.members.map((m) => [ctx.memberName(m), m.job, part(m) || L("member", "componente"), absent.includes(m) ? L("absent", "assente") : L("present", "presente")])] });
  const no = ctx.committeeChecks().filter(([, ok]) => ok === false).map(([k]) => k), WHAT = { kSize: L("two to five members", "da due a cinque componenti"), kChair: L("one chair", "un presidente"), kRep: L("someone who represents the workers", "qualcuno che rappresenti i lavoratori"), kGender: L("women and men balanced", "donne e uomini in equilibrio"), kDevil: L("a devil's advocate", "un avvocato del diavolo") };
  if (no.length) out.push({ p: `${L("Of what the EU guidelines recommend for a committee, this one does not have", "Di quanto le linee guida UE raccomandano per un comitato, a questo manca")}: ${no.map((k) => WHAT[k]).join("; ")}.` });
  out.push({ h2: L("Method", "Metodo") });
  out.push({ p: L("Point-factor evaluation on the 14 subfactors of the EU-wide guidelines on gender-neutral job evaluation and classification (European Commission and EIGE, 2026). Each member scored the roles alone, from the job profile and the description of the levels. The committee then discussed the differences without the names of who had given which level, and without looking at points or grades.",
    "Valutazione a punti sui 14 sottofattori delle linee guida UE sulla valutazione e classificazione dei lavori neutra rispetto al genere (Commissione europea ed EIGE, 2026). Ogni componente ha valutato i ruoli da solo, dal profilo e dalla descrizione dei livelli. Il comitato ha poi discusso le differenze senza sapere chi avesse dato quale livello e senza guardare punti e gradi.") });
  for (const x of rulesText(ctx, L)) out.push({ li: x });
  const one = Object.values(cells).flat().some((c) => c && c.n === 1), alone = s.roles.filter((r) => cells[r.id].some((c) => c && c.n === 1));
  out.push({ h2: L("How far the first scores agreed", "Quanto erano d'accordo le prime valutazioni") });
  if (a.pairs) out.push({ p: L(`Comparing the members two by two, ${ctx.percent(a.same / a.pairs)} of the levels were the same and ${ctx.percent(a.close / a.pairs)} were within one level.`, `Confrontando i componenti a due a due, il ${ctx.percent(a.same / a.pairs)} dei livelli era uguale e il ${ctx.percent(a.close / a.pairs)} era entro un livello.`) });
  if (one) out.push({ p: `${L("Scored by one person only, on at least one criterion", "Valutati da una sola persona, su almeno un criterio")}: ${alone.map((r) => ctx.roleName(r)).join("; ")}.` });
  out.push({ h2: L("Outcome", "Esito") });
  if (rows.length) out.push({ widths: [34, 20, 10, 10, 26], table: [[L("Role", "Ruolo"), L("Family", "Famiglia"), L("Points", "Punti"), L("Grade", "Grado"), L("Note", "Nota")], ...rows.map((x) => [ctx.roleName(x.r), x.r.family, ctx.number(x.points), String(x.grade), x.near ? L(`within ${BOUNDARY} points of a break`, `entro ${BOUNDARY} punti da una soglia`) : ""])] });
  out.push({ p: L("Roles in the same grade are considered work of equal value.", "I ruoli nello stesso grado sono considerati lavoro di pari valore.") });

  out.push({ h2: L("Points discussed and decisions", "Punti discussi e decisioni") });
  for (const r of s.roles) {
    const dec = s.decisions[r.id] || {}, talk = ctx.D.subfactors.map((f, i) => ({ f, i, c: cells[r.id][i], d: dec[f.code], l: fin[r.id].levels[i] })).filter((x) => x.d && x.l !== null);
    if (!talk.length) continue;
    out.push({ p: `**${ctx.roleName(r)}**` });
    out.push({ widths: [26, 20, 11, 43], table: [[L("Criterion", "Criterio"), L("First scores", "Prime valutazioni"), L("Agreed", "Deciso"), L("How and why", "Come e perché")], ...talk.map(({ f, c, d, l }) => [`${f.code} ${ctx.sf(f)}`, given(c, L), `${L("Level", "Livello")} ${l}`, `${L(...HOW[d.how])}${d.reason ? `. ${d.reason}` : ""}${d.dissent ? `\n${L("Differing view", "Opinione diversa")}: ${d.dissent}` : ""}`])] });
  }
  const open = s.roles.filter((r) => !fin[r.id].closed);
  if (open.length) {
    out.push({ h2: L("Still open", "Ancora aperti") });
    for (const r of open) {
      const f = fin[r.id];
      out.push({ li: `**${ctx.roleName(r)}**: ${f.unscored ? L("not scored yet", "non ancora valutato") : f.open.map((i) => { const s2 = ctx.D.subfactors[i], d = (s.decisions[r.id] || {})[s2.code]; return `${s2.code} ${ctx.sf(s2)}${d?.parked ? ` (${L("waiting for information", "in attesa di informazioni")}${d.reason ? `: ${d.reason.replace(/\.$/, "")}` : ""})` : ""}`; }).join("; ")}.` });
    }
  }
  out.push({ h2: L("Signatures", "Firme") });
  out.push({ table: [[L("Name", "Nome"), L("Signature", "Firma")], ...s.members.filter((m) => !absent.includes(m)).map((m) => [ctx.memberName(m), ""])] });
  out.push({ small: L("Keep these minutes with the job profiles and the point plan. Not legal advice.", "Conserva questo verbale con i profili dei ruoli e il piano dei punti. Non è consulenza legale.") });
  return { title: L("Committee minutes", "Verbale comitato"), blocks: out };
}

export function roleSheet(ctx, L, id) {
  const rows = ctx.rows().filter((x) => !id || x.r.id === id), out = [];
  for (const x of rows) {
    const peers = ctx.rows().filter((y) => y.grade === x.grade && y !== x).map((y) => ctx.roleName(y.r));
    out.push({ h1: `${L("How this job was valued", "Come è stato valutato questo lavoro")}: ${x.r.title}` });
    out.push({ p: `**${ctx.state.company || L("Company", "Azienda")}**${x.r.family ? ` · ${x.r.family}` : ""}${x.r.level ? ` · ${x.r.level}` : ""}` });
    if (x.r.profile.trim()) out.push({ p: x.r.profile });
    out.push({ p: `${L("Points", "Punti")}: **${ctx.number(x.points)}** ${L("out of", "su")} ${ctx.number(1200)}. ${L("Grade", "Grado")}: **${x.grade}**.` });
    out.push({ widths: [26, 10, 64], table: [[L("Criterion", "Criterio"), L("Level", "Livello"), L("What the level says", "Cosa dice il livello")], ...ctx.D.subfactors.map((s, i) => [`${s.code} ${ctx.sf(s)}`, `${x.levels[i]} ${L("of", "su")} ${s.max_level}`, [ctx.level(s, x.levels[i]), ctx.levelText(s, x.levels[i])].filter(Boolean).join(". ").replace(/\.\. /g, ". ")])] });
    out.push({ p: peers.length ? `${L("Jobs in the same grade, considered of equal value", "Lavori nello stesso grado, considerati di pari valore")}: ${peers.join("; ")}.` : L("No other evaluated job is in this grade.", "Nessun altro lavoro valutato è in questo grado.") });
    out.push({ small: L("The evaluation is about the job, not the person who does it. Level descriptions: EU-wide guidelines on gender-neutral job evaluation (EC and EIGE, 2026, CC BY 4.0).", "La valutazione riguarda il lavoro, non la persona che lo svolge. Descrizioni dei livelli: linee guida UE sulla valutazione neutra dei lavori (CE ed EIGE, 2026, CC BY 4.0), tradotte da noi.") });
  }
  return { title: L("Job sheet", "Scheda ruolo"), extra: rows.length === 1 ? rows[0].r.title : "", blocks: out };
}

export function staffNote(ctx, L) {
  const D = ctx.D, out = [{ h1: L("How we compare the value of our jobs", "Come confrontiamo il valore dei nostri lavori") }], w = ctx.weights(), size = ctx.state.members.length, rep = ctx.state.members.some((m) => m.rep);
  out.push({ p: `**${ctx.state.company || L("Company", "Azienda")}**` });
  out.push({ p: L("Women and men must be paid equally for the same work and for work of equal value. To know which jobs are of equal value we compare what each job asks for, not its title and not the person who does it.", "Donne e uomini devono essere pagati allo stesso modo per lo stesso lavoro e per lavori di pari valore. Per sapere quali lavori sono di pari valore confrontiamo ciò che ogni lavoro richiede, non il suo nome né la persona che lo svolge.") });
  out.push({ h2: L("The criteria", "I criteri") });
  for (const f of D.factors) out.push({ li: `**${ctx.factor(f.name)}, ${ctx.number(w[f.name])}%**: ${D.subfactors.filter((s) => s.factor === f.name).map((s) => ctx.sf(s).toLowerCase()).join(", ")}.` });
  out.push({ p: L("They are the 14 criteria of the EU guidelines on gender-neutral job evaluation (European Commission and EIGE, 2026). They include demands that are easily overlooked, such as emotional effort, communication and care for others.", "Sono i 14 criteri delle linee guida UE sulla valutazione dei lavori neutra rispetto al genere (Commissione europea ed EIGE, 2026). Comprendono richieste che passano facilmente inosservate, come l'impegno emotivo, la comunicazione e la cura degli altri.") });
  out.push({ h2: L("Who decided", "Chi ha deciso") });
  out.push({ p: `${L(`A committee of ${size} people`, `Un comitato di ${size} persone`)}${rep ? L(", workers' representatives included", ", compreso chi rappresenta i lavoratori") : ""}. ${L("Each one scored the jobs alone; they then discussed every difference and wrote down the reason for each decision.", "Ognuno ha valutato i lavori da solo; poi hanno discusso ogni differenza e scritto il motivo di ogni decisione.")}` });
  out.push({ h2: L("What comes out of it", "Che cosa ne esce") });
  out.push({ p: L("Each job gets points, and jobs with similar points are in the same grade. Jobs in the same grade are of equal value.", "Ogni lavoro riceve dei punti, e i lavori con punti simili stanno nello stesso grado. I lavori nello stesso grado sono di pari valore.") });
  out.push({ p: L("Ask for the sheet of your job, or tell us if its description is wrong or out of date: [write here whom to contact].", "Chiedi la scheda del tuo lavoro, o segnalaci se la descrizione è sbagliata o superata: [scrivi qui a chi rivolgersi].") });
  return { title: L("Note for the staff", "Nota per il personale"), blocks: out };
}
