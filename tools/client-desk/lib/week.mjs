// One page per week from result.v1. A missing number stays missing.
import { readFile, readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { DAY, DeskError, loadClient, loadEdition, readRecords, sha256File, writeAtomic } from './core.mjs';
import { esc, shell } from './page.mjs';

const NUMBERS = ['views', 'saves', 'shares', 'enquiries', 'qualified', 'signed'];
// The floor for a recommendation. Below it, one lucky post would look like a pattern.
export const RULE = { weeks: 4, posts: 4, enquiries: 3, lead: 2 };

function monday(week) {
  const m = /^(\d{4})-W(\d\d)$/.exec(week ?? '');
  if (!m) throw new DeskError('Bitte die Woche so angeben: 2027-W02');
  const jan4 = Date.UTC(+m[1], 0, 4);
  const t = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * DAY + (m[2] - 1) * 7 * DAY;
  if (isoWeek(t) !== week) throw new DeskError(`Diese Woche gibt es nicht: ${week}`);
  return t;
}
function isoWeek(t) {
  const thursday = t + (3 - ((new Date(t).getUTCDay() + 6) % 7)) * DAY;
  const year = new Date(thursday).getUTCFullYear();
  return `${year}-W${String(1 + Math.floor((thursday - Date.UTC(year, 0, 1)) / (7 * DAY))).padStart(2, '0')}`;
}
export const weeksBack = (week, n) => Array.from({ length: n }, (_, i) => isoWeek(monday(week) - i * 7 * DAY));

function number(r, k) {
  const v = r[k];
  if (v === null || v === undefined || v === 'unknown') return null;
  if (!Number.isInteger(v) || v < 0) throw new DeskError(`Keine gültige Zahl für ${k}: ${JSON.stringify(v)} (${r.channel}, ${r.week})`);
  return v;
}
function sum(rows, k) {
  const known = rows.map((r) => r[k]).filter((v) => v !== null);
  const s = known.reduce((a, b) => a + b, 0);
  return { total: rows.length && known.length === rows.length ? s : null, sum: s, known: known.length, of: rows.length };
}

export function summarise(records, week) {
  const span = weeksBack(week, RULE.weeks);
  const byKey = new Map();
  for (const r of records) {
    if (r.schema !== 'result.v1' || !r.channel || !r.artifact_sha256 || !r.week) throw new DeskError('Ein Ergebnis ist nicht result.v1');
    const clean = { week: r.week, channel: r.channel, artifact_sha256: r.artifact_sha256, source: r.source ?? null, ...Object.fromEntries(NUMBERS.map((k) => [k, number(r, k)])) };
    const key = `${r.week} ${r.channel} ${r.artifact_sha256}`; const old = byKey.get(key);
    if (old && NUMBERS.some((k) => old[k] !== clean[k])) throw new DeskError(`Zwei Ergebnisse widersprechen sich: ${r.channel}, ${r.week}`);
    byKey.set(key, clean);
  }
  const all = [...byKey.values()];
  const rows = all.filter((r) => r.week === week);
  return { week, rows, posts: rows.length || null, ...Object.fromEntries(NUMBERS.map((k) => [k, sum(rows, k)])), repeat: recommend(all.filter((r) => span.includes(r.week))) };
}

function recommend(rows) {
  if (rows.some((r) => r.enquiries === null)) return null;
  const posts = new Map();
  for (const r of rows) { const p = posts.get(r.artifact_sha256) ?? { artifact_sha256: r.artifact_sha256, enquiries: 0 }; p.enquiries += r.enquiries; posts.set(r.artifact_sha256, p); }
  const [first, second] = [...posts.values()].sort((a, b) => b.enquiries - a.enquiries);
  if (posts.size < RULE.posts || first.enquiries < RULE.enquiries || first.enquiries < RULE.lead * second.enquiries) return null;
  return { ...first, second: second.enquiries, posts: posts.size };
}

async function titles(client) {
  const out = new Map();
  for (const n of await readdir(join(client.dir, 'edits')).catch(() => [])) {
    try { const e = await loadEdition(client, n); out.set(await sha256File(e.filmPath), e.title); } catch { /* an unfinished edition has no title to offer */ }
  }
  return out;
}

export async function writeWeek({ root, client: id, week }) {
  const client = await loadClient(root, id);
  const from = monday(week);
  const records = await readRecords(join(client.dir, 'results'));
  const other = records.find((r) => r.client !== client.id);
  if (other) throw new DeskError(`In results liegt ein Ergebnis von "${other.client}"`);
  const s = summarise(records, week);
  const names = await titles(client);
  const name = (r) => names.get(r.artifact_sha256) ?? `Film ${r.artifact_sha256.slice(0, 8)}`;
  const date = (t, o) => new Intl.DateTimeFormat('de-DE', { timeZone: 'UTC', ...o }).format(new Date(t));
  const n = (v) => (v === null ? '<span class="un">unbekannt</span>' : v.toLocaleString('de-DE'));
  const channel = (c) => client.channels.find((x) => x.id === c)?.name ?? c;
  const tile = (label, x) => `<div><dt>${label}</dt><dd>${n(x.total)}</dd>${x.total === null && x.known ? `<dd class="soft">${x.sum} bekannt, bei ${x.of - x.known} von ${x.of} fehlt die Zahl</dd>` : ''}</div>`;
  const best = s.repeat && `<b>${esc(name(s.repeat))}</b> brachte in vier Wochen ${s.repeat.enquiries} Anfragen, der nächste von ${s.repeat.posts} Filmen ${s.repeat.second}. Davon nächsten Monat mehr. Warum er besser lief, zeigen die Zahlen nicht.`;
  const body = `<main><p class="client">${esc(client.brief.name)}</p>
<h1>Woche ${Number(week.slice(6))}</h1><p class="soft">${date(from, { day: 'numeric', month: 'long' })} bis ${date(from + 6 * DAY, { dateStyle: 'long' })}</p>
<dl class="sum">${tile('Beiträge', { total: s.posts })}${tile('Anfragen', s.enquiries)}${tile('Passende Anfragen', s.qualified)}${tile('Aufträge', s.signed)}</dl>
<h2>Nächsten Monat</h2><p>${best || 'Noch keine Empfehlung. Dafür brauchen wir vier Filme mit vollständigen Zahlen und einen klaren Vorsprung.'}</p>
<h2>Die Beiträge</h2>${s.rows.length ? `<ul>${s.rows.map((r) => `<li><h3>${esc(name(r))}</h3><p class="soft">${esc(channel(r.channel))}, Quelle der Zahlen: ${r.source ? esc(r.source) : 'unbekannt'}</p><dl class="row">${[['Aufrufe', 'views'], ['Gemerkt', 'saves'], ['Geteilt', 'shares'], ['Anfragen', 'enquiries'], ['Passend', 'qualified'], ['Aufträge', 'signed']].map(([l, k]) => `<div><dt>${l}</dt><dd>${n(r[k])}</dd></div>`).join('')}</dl></li>`).join('')}</ul>` : '<p>Für diese Woche liegen keine Zahlen vor.</p>'}
<p class="soft">„Unbekannt“ heißt: Die Zahl fehlt. Wir schätzen nicht.</p></main>`;
  const html = await shell({ colour: client.brief.colour, title: `${client.brief.name} · Woche ${Number(week.slice(6))}`, body, css: await readFile(new URL('week.css', import.meta.url), 'utf8') });
  const path = join(client.dir, 'results', `woche-${basename(week)}.html`);
  await writeAtomic(path, html);
  return { path, summary: s };
}
