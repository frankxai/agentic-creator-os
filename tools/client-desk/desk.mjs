#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { DeskError, importApproval } from './lib/core.mjs';

const HELP = `Kundentisch: Freigabe, Übergabe und Wochenbericht. Veröffentlicht nie etwas.

  desk.mjs new "<Kundenname>" --approver "<Name>" --channel instagram [--channel facebook]
               [--colour "#0b6e4f"] [--trade "<Gewerk>"] [--term <Arbeitsart>] [--contact "<Name>"]
               [--contact-email <Adresse für die Antwort>]
  desk.mjs review <kunde>/<ausgabe>          schreibt die Prüfseite neben den Film
  desk.mjs approve --from <datei> [...]      übernimmt Antworten: gespeicherte Datei oder kopierte Nachricht
  desk.mjs can-publish <kunde>/<ausgabe> --channel <kanal> [--json]
  desk.mjs handoff <kunde>/<ausgabe>         nur nach einer Freigabe, ein Ordner je Kanal
  desk.mjs plan <kunde>/<ausgabe> --channel <kanal> --template <Metricool-Vorlage.csv>
               --at 2027-01-12T09:00 --media-url <https-Link zum Film> [--ai-generated]
                                           Entwurf für den Metricool-Kalender, nur nach handoff
  desk.mjs week <kunde> <JJJJ-Www>           Wochenbericht aus result.v1

  --root <ordner>   Ordner mit allen Kunden. Standard: CLIENT_DESK_ROOT oder ./clients
  Ende: 0 heißt ja oder erledigt, 1 heißt nein, 2 heißt Fehler.`;

const say = (s) => process.stdout.write(s + '\n');
const target = (arg) => {
  const parts = (arg ?? '').replace(/\/$/, '').split('/');
  if (parts.length !== 2) throw new DeskError('Bitte so angeben: <kunde>/<ausgabe>');
  return { client: parts[0], edition: parts[1] };
};

const COMMANDS = {
  async new(o, [name]) {
    const { newClient } = await import('./lib/client.mjs');
    const c = await newClient({ root: o.root, name, approvers: o.approver, channels: o.channel, colour: o.colour, trade: o.trade, terms: o.term, contact: o.contact, contactEmail: o['contact-email'] });
    say(`Angelegt: ${c.dir}`); return 0;
  },
  async review(o, [arg]) {
    const { writeReview } = await import('./lib/page.mjs');
    const r = await writeReview({ root: o.root, ...target(arg) });
    say(`Prüfseite: ${r.path} (${(r.bytes / 1e6).toFixed(1)} MB)`);
    if (!r.embedded) say('Der Film ist zu groß für die Seite. Schicken Sie Seite und Film zusammen.');
    for (const w of r.warnings) say(`Achtung: ${w}`);
    return 0;
  },
  async approve(o, more) {
    // A shell pattern hands over several files. All of them count, or a no could get lost.
    const files = [...(o.from ?? []), ...more];
    if (!files.length) throw new DeskError('Bitte --from <datei> angeben');
    const rows = await importApproval({ root: o.root, file: files });
    const same = (a, b) => b && a.client === b.client && a.edition === b.edition && a.person === b.person && JSON.stringify(a.changes) === JSON.stringify(b.changes);
    rows.forEach((r, i) => {
      const what = r.decision === 'approved' ? 'Freigabe' : 'Änderungswunsch';
      say(`${what} ${r.client}/${r.edition} ${r.channel} von ${r.person}: ${{ stored: 'übernommen', known: 'war schon da', refused: `zählt nicht. ${r.reason}`, failed: `nicht gespeichert. ${r.reason}` }[r.status]}`);
      // The wishes stand once, below the last channel they belong to.
      if (r.decision === 'rejected' && !same(r, rows[i + 1])) for (const c of r.changes ?? []) say(`  ${c.at_s === null || c.at_s === undefined ? 'Allgemein' : `Sekunde ${c.at_s}`}: ${c.text}`);
    });
    const { flagChannel } = await import('./lib/handoff.mjs');
    for (const r of rows) if (r.status === 'stored' || r.status === 'known') await flagChannel({ root: o.root, client: r.client, channel: r.channel });
    if (rows.some((r) => r.status === 'failed')) return 2;
    return rows.some((r) => r.status === 'refused') ? 1 : 0;
  },
  async 'can-publish'(o, [arg]) {
    if (o.channel?.length !== 1) throw new DeskError('Bitte genau einen --channel angeben');
    const { canSchedule } = await import('./lib/handoff.mjs');
    const v = await canSchedule({ root: o.root, ...target(arg), channel: o.channel[0] });
    if (o.json) say(JSON.stringify({ ok: v.ok, reasons: v.reasons, person: v.approval?.person ?? null, expires_at: v.approval?.expires_at ?? null }));
    else say(v.ok ? `Ja. Freigegeben von ${v.approval.person} am ${v.approval.at}.` : `Nein.\n${v.reasons.map((r) => `- ${r.text}`).join('\n')}`);
    return v.ok ? 0 : 1;
  },
  async handoff(o, [arg]) {
    const { handoff } = await import('./lib/handoff.mjs');
    const rows = await handoff({ root: o.root, ...target(arg), channels: o.channel });
    for (const r of rows) say(r.ok ? `${r.channel}: bereit in ${r.path}` : `${r.channel}: nein.\n${r.reasons.map((x) => `- ${x.text}`).join('\n')}`);
    return rows.every((r) => r.ok) ? 0 : 1;
  },
  async plan(o, [arg]) {
    if (o.channel?.length !== 1) throw new DeskError('Bitte genau einen --channel angeben');
    const { writePlan } = await import('./lib/plan.mjs');
    const r = await writePlan({ root: o.root, ...target(arg), channel: o.channel[0], template: o.template, at: o.at, mediaUrl: o['media-url'], aiGenerated: o['ai-generated'] });
    say(r.ok ? `Entwurf: ${r.path}\nDatumsformat beim Import: JJJJ-MM-TT, HH:MM:SS. Link zum Beitrag: ${r.link}` : `Nein.\n${r.reasons.map((x) => `- ${x.text}`).join('\n')}`);
    return r.ok ? 0 : 1;
  },
  async week(o, [client, week]) {
    const { writeWeek } = await import('./lib/week.mjs');
    const r = await writeWeek({ root: o.root, client, week });
    say(`Wochenbericht: ${r.path}`); return 0;
  },
};

async function main() {
  const S = { type: 'string' }; const M = { type: 'string', multiple: true };
  let parsed;
  try {
    parsed = parseArgs({ allowPositionals: true, options: { root: S, from: M, 'contact-email': S, colour: S, trade: S, contact: S, channel: M, approver: M, term: M, json: { type: 'boolean' }, template: S, at: S, 'media-url': S, 'ai-generated': { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  } catch (e) { throw new DeskError(e.message); }
  const { values, positionals: [cmd, ...rest] } = parsed;
  if (values.help || !cmd) { say(HELP); return values.help ? 0 : 2; }
  if (!Object.hasOwn(COMMANDS, cmd)) throw new DeskError(`Unbekannter Befehl: ${cmd}\n\n${HELP}`);
  const max = { approve: Infinity, week: 2 }[cmd] ?? 1;
  if (rest.length > max) throw new DeskError(`Zu viele Angaben: ${rest.slice(max).join(' ')}`);
  return COMMANDS[cmd]({ ...values, root: values.root ?? process.env.CLIENT_DESK_ROOT ?? 'clients' }, rest);
}

main().then((c) => { process.exitCode = c; }, (e) => {
  process.stderr.write(`Fehler: ${e instanceof DeskError ? e.message : e.stack}\n`); process.exitCode = 2;
});
