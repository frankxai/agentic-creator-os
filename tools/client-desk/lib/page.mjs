// Builds the owner's review page: one HTML file with film, font and logic inside.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { consentProblems, loadClient, loadEdition, sha256, sha256File, writeAtomic } from './core.mjs';
import { cssVars, theme } from './colour.mjs';

const here = (f) => new URL(f, import.meta.url);
export const EMBED_LIMIT = 60 * 1024 * 1024;
const TYPES = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/mp4', '.webm': 'video/webm' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (a) => new Intl.ListFormat('de', { type: 'conjunction' }).format(a);
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const day = (d) => new Intl.DateTimeFormat('de-DE', { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(d);
const pin = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;

export async function shell({ colour, title, css = '', body, script: rawScript = '', head = '' }) {
  // Browsers read line ends as LF before they check the hash, so a Windows checkout must hash the same.
  const lf = (s) => s.replace(/\r\n?/g, '\n');
  const script = lf(rawScript);
  const font = (await readFile(here('font/schibsted-grotesk-latin-wght-normal.woff2'))).toString('base64');
  const t = theme(/^#[0-9a-f]{6}$/i.test(colour ?? '') ? colour : '#1f5f8b');
  const style = lf(`@font-face{font-family:Schibsted;font-weight:400 900;src:url(data:font/woff2;base64,${font}) format("woff2")}`
    + `:root{${cssVars(t.light)}}@media (prefers-color-scheme:dark){:root{${cssVars(t.dark)}}}${await readFile(here('base.css'), 'utf8')}${css}`);
  const csp = `default-src 'none';style-src ${pin(style)};script-src ${script ? pin(script) : "'none'"};font-src data:;img-src data: blob:;media-src blob:;connect-src 'self';base-uri 'none';form-action 'none'`;
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="${t.light.ground}" media="(prefers-color-scheme:light)"><meta name="theme-color" content="${t.dark.ground}" media="(prefers-color-scheme:dark)">
<title>${esc(title)}</title><style>${style}</style>${head}</head>
<body>${body}${script ? `<script>${script}</script>` : ''}</body></html>
`;
}

const source = (s) => (/^https?:\/\/\S+$/i.test(s) ? `<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">${esc(s.replace(/^https?:\/\//i, ''))}</a>` : esc(s));

/** Channels with the same words are shown once, so the owner reads them once. */
function groups(posts) {
  const out = [];
  for (const p of posts) {
    const g = out.find((x) => x.text === p.text && x.alt === p.alt);
    if (g) g.channels.push(p.channelName); else out.push({ text: p.text, alt: p.alt, link: p.link, channels: [p.channelName] });
  }
  return out;
}

export async function writeReview({ root, client: clientId, edition: editionId, now = new Date(), embedLimit = EMBED_LIMIT }) {
  const client = await loadClient(root, clientId);
  const ed = await loadEdition(client, editionId);
  const { brief } = client;
  const embedded = ed.filmSize <= embedLimit;
  const bytes = embedded ? await readFile(ed.filmPath) : null;
  const filmHash = bytes ? sha256(bytes) : await sha256File(ed.filmPath);
  const data = {
    client: client.id, edition: ed.id, days: client.days, approvers: client.approvers.map((a) => a.name),
    film: { name: ed.edit.film, sha256: filmHash, type: TYPES[extname(ed.edit.film).toLowerCase()] ?? 'video/mp4' },
    title: ed.title, contact_email: brief.contact_email || null,
    posts: ed.posts.map((p) => ({ channel: p.channel, text: p.text, review_sha256: p.review_sha256 })),
  };
  const [aw, ah] = String(ed.edit.aspect ?? '').split(':').map(Number);
  const ratio = aw > 0 && ah > 0 ? aw / ah : 9 / 16;
  const channels = list(ed.posts.map((p) => p.channelName));
  const contact = brief.contact || 'uns';
  const icon = (id, d) => `<svg id="${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden>${d}</svg>`;

  const body = `<a class="skip" href="#entscheidung">Zur Entscheidung</a>
<main class="page">
<header class="top"><p class="client">${esc(brief.name)}</p><h1>${esc(ed.title)}</h1><p class="soft">Ein Film für ${esc(channels)}. Bitte ansehen, lesen und entscheiden.</p></header>
<div class="stage"><div class="film"><button type="button" class="play" id="play" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>Film ansehen</button><video id="video" controls playsinline preload="auto" hidden aria-label="Film: ${esc(ed.title)}"></video>
<div class="wait" id="wait"><p id="wait-text"><noscript>Diese Vorschau kann den Film nicht zeigen. Bitte öffnen Sie die Datei in einem Browser, zum Beispiel Safari, Chrome oder Firefox.</noscript></p><button type="button" id="pick" hidden>Film auswählen</button><input type="file" id="file" accept="video/*" hidden></div></div>
<div class="under"><p class="check" id="check" role="status">${icon('icon-ok', '<circle cx="12" cy="12" r="9.5"/><path d="m8 12.4 2.7 2.7L16 9.6"/>')}${icon('icon-bad', '<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v5.5m0 3.2v.1"/>')}<span id="check-text"></span></p>
<p id="hint" hidden>Halten Sie den Film an der richtigen Stelle an und tippen Sie dann hier:</p>
<button type="button" id="mark" disabled>Hier etwas ändern (0:00)</button></div></div>
<div class="rest">
<section aria-labelledby="h-text"><h2 id="h-text">Der Text zum Film</h2>
${groups(ed.posts).map((g) => `<div class="post"><div class="who"><i aria-hidden="true">${esc([...brief.name][0] ?? '')}</i><p><b>${esc(brief.name)}</b><span class="soft">auf ${esc(list(g.channels))}</span></p></div>
<p class="text">${esc(g.text)}</p><dl>${g.link ? `<div><dt>${esc(ed.cta?.text || 'Link')}</dt><dd><a href="${esc(g.link)}" target="_blank" rel="noopener noreferrer">${esc((ed.edit.cta?.link ?? g.link).replace(/^https?:\/\//, ''))}</a><p class="soft">Dazu kommt eine Kennung, damit wir Anfragen zuordnen können.</p></dd></div>` : ''}<div><dt>Bildbeschreibung für blinde Menschen</dt><dd>${esc(g.alt)}</dd></div></dl></div>`).join('\n')}</section>
<section aria-labelledby="h-facts"><h2 id="h-facts">Stimmt das so?</h2>
${ed.claims.length ? `<ul class="facts">${ed.claims.map((c) => `<li><strong>${esc(c.text)}</strong><span class="soft">Quelle: ${source(c.source)}</span></li>`).join('')}</ul>` : '<p>Für diesen Film sind keine Tatsachen eingetragen.</p>'}<p>Etwas falsch? Dann wählen Sie unten „Änderung wünschen“.</p></section>
${ed.illustrations.length ? `<section class="staged" aria-labelledby="h-ill"><h2 id="h-ill">Nicht echt gefilmt</h2><ul>${ed.illustrations.map((i) => `<li><button type="button" data-at="${i.at_s}" aria-label="Zur Stelle ${clock(i.at_s)} springen">${clock(i.at_s)}</button><span>Darstellung: ${esc(i.label)}</span></li>`).join('')}</ul></section>` : ''}
<section class="decide" id="entscheidung" aria-labelledby="decision-title"><div id="form" class="done">
<h2 id="decision-title">Ihre Entscheidung</h2>
<div id="changing" class="done" hidden><ul class="notes" id="notes"></ul><p class="error" id="notes-error" role="alert"></p><button type="button" id="more">Noch eine Änderung</button></div>
<div class="field"><label for="name">Ihr Vor- und Nachname</label><input id="name" name="name" autocomplete="name" autocapitalize="words" spellcheck="false" required aria-describedby="name-error name-info"><p class="error" id="name-error" role="alert"></p><p class="soft" id="name-info">${client.approvers.length ? `Freigeben kann: ${esc(list(client.approvers.map((a) => a.name)))}. ` : ''}Der Name hält die Entscheidung fest, er ist kein Ausweis.</p></div>
<div id="choose" class="acts"><p class="error" id="approve-error" role="alert"></p><button type="button" class="main" id="approve" disabled>Freigeben</button><button type="button" id="change" disabled>Änderung wünschen</button>
<p class="soft">Mit der Freigabe dürfen wir genau diesen Film mit diesem Text auf ${esc(channels)} veröffentlichen, ${client.days} Tage lang.</p></div>
<div class="acts" id="changing-acts" hidden><button type="button" class="main" id="send">Änderung speichern</button><button type="button" id="discard">Abbrechen, nichts ändern</button></div></div>
<div id="done" class="done" hidden><h2 id="done-title" tabindex="-1"></h2><p>Schicken Sie sie jetzt an ${esc(contact)}${brief.contact_email ? ` (${esc(brief.contact_email)})` : ''}. Erst dann zählt sie.</p>
<div class="acts"><button type="button" class="main" id="share" hidden>Antwort senden</button>${brief.contact_email ? '<a class="button" id="mail">Per E-Mail senden</a>' : ''}<button type="button" id="copy">Als Nachricht kopieren</button></div>
<p id="done-info" role="status"></p><p class="soft">Die Antwort liegt auch als Datei bei Ihren Downloads.</p><button type="button" class="quiet" id="again">Datei noch einmal speichern</button><button type="button" class="quiet" id="undo">Entscheidung ändern</button></div></section>
<p class="stamp soft">Stand ${esc(day(now))}. Diese Seite sendet nichts von selbst.</p>
</div></main>
<template id="note"><li class="note"><div class="spot"><canvas hidden aria-hidden="true"></canvas><div><b class="where"></b><p><button type="button" class="quiet choose"></button><button type="button" class="quiet drop">Entfernen</button></p></div></div><div class="field"><label>Ihre Änderung</label><textarea rows="3"></textarea></div></li></template>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
${bytes ? `<script type="text/plain" id="film">${bytes.toString('base64')}</script>` : ''}`;
  const css = `${await readFile(here('review.css'), 'utf8')}:root{--ar:${ratio.toFixed(4)}}.stamp{padding:1.25rem var(--gap)}`;
  const html = await shell({ colour: brief.colour, title: `${ed.title} · Freigabe`, css, body, script: await readFile(here('review.client.js'), 'utf8') });
  const path = join(ed.dir, 'pruefseite.html');
  await writeAtomic(path, html);
  const warnings = [...new Set((await Promise.all(ed.posts.map((p) => consentProblems(client, ed, p.channel)))).flat())];
  return { path, bytes: Buffer.byteLength(html), embedded, warnings, film_sha256: filmHash };
}
