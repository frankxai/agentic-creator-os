// Packs what the owner said yes to. Copies files, writes text, publishes nothing.
import { copyFile, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { basename, extname, join, resolve } from 'node:path';
import { DeskError, canPublish, isId, loadClient, loadEdition, readJson, sha256, sha256File, writeAtomic } from './core.mjs';

const STOP = 'NICHT-VEROEFFENTLICHEN.txt';
const exists = (p) => stat(p).then(() => true, () => false);
const day = (iso) => new Intl.DateTimeFormat('de-DE', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(new Date(iso));

/** A yes is about the files in edits. The person who schedules holds the pack, so the pack must be the same. */
async function staleReasons(v, dir) {
  try {
    const meta = await readJson(join(dir, 'beitrag.json'));
    const text = (n) => readFile(join(dir, n), 'utf8').catch(() => null);
    if (meta.film === basename(meta.film) && meta.review_sha256 === v.approval.review_sha256
      && (await sha256File(join(dir, meta.film))) === v.approval.artifact_sha256
      && sha256(await readFile(join(dir, 'text.txt'))) === v.approval.caption_sha256
      && (await text('bildbeschreibung.txt')) === v.post.alt && (await text('link.txt')) === v.post.link) return [];
  } catch { /* an incomplete pack is not the approved one */ }
  return [{ code: 'pack_stale', text: 'Der gepackte Ordner enthält nicht die freigegebene Fassung. Bitte handoff neu ausführen.' }];
}

/** The question before scheduling: is there a yes, and does an existing pack hold exactly that? */
export async function canSchedule(o) {
  const v = await canPublish(o);
  if (!v.ok) return v;
  const dir = join(v.client.dir, 'outbox', o.edition, o.channel);
  if (!(await exists(dir))) return v;
  const reasons = await staleReasons(v, dir);
  if (!reasons.length && (await exists(join(dir, STOP)))) reasons.push({ code: 'pack_marked', text: `Der gepackte Ordner trägt den Hinweis ${STOP}. Bitte handoff neu ausführen.` });
  return { ...v, ok: !reasons.length, reasons };
}

/** Marks an earlier handoff that no longer has a yes. */
export async function flagOutbox({ root, client, edition, channel, reasons }) {
  if (![client, edition, channel].every(isId)) return false;
  const dir = join(resolve(root), client, 'outbox', edition, channel);
  if (!(await exists(dir))) return false;
  let why = reasons;
  if (!why) { const v = await canPublish({ root, client, edition, channel }); why = v.ok ? await staleReasons(v, dir) : v.reasons; }
  if (!why.length) return false;
  await writeAtomic(join(dir, STOP), `Diesen Beitrag nicht veröffentlichen.\n\n${why.map((r) => `- ${r.text}`).join('\n')}\n`);
  return true;
}

/** A no can reach other editions with the same film, so every pack of the channel is asked again. */
export async function flagChannel({ root, client, channel }) {
  if (![client, channel].every(isId)) return;
  for (const edition of await readdir(join(resolve(root), client, 'outbox')).catch(() => [])) await flagOutbox({ root, client, edition, channel });
}

export async function handoff(o) {
  let rows = [];
  try { rows = await pack(o); return rows; } finally {
    // Every older pack of this edition that has no yes right now gets its mark, also after an error.
    const { root, client, edition, now = () => Date.now() } = o;
    const base = [client, edition].every(isId) ? join(resolve(root), client, 'outbox', edition) : null;
    for (const channel of base ? await readdir(base).catch(() => []) : []) {
      if (!isId(channel) || rows.some((r) => r.channel === channel)) continue;
      const v = await canPublish({ root, client, edition, channel, now: now() });
      if (!v.ok) await flagOutbox({ root, client, edition, channel, reasons: v.reasons });
    }
  }
}

async function pack({ root, client: clientId, edition: editionId, channels, now = () => Date.now() }) {
  const client = await loadClient(root, clientId);
  const edition = await loadEdition(client, editionId);
  const wanted = channels?.length ? [...new Set(channels)] : edition.posts.map((p) => p.channel);
  const out = [];
  for (const channel of wanted) {
    const ask = () => canPublish({ root, client: clientId, edition: editionId, channel, now: now() });
    const v = await ask();
    const deny = async (reasons) => { await flagOutbox({ root, client: clientId, edition: editionId, channel, reasons }); out.push({ channel, ok: false, reasons }); };
    if (!v.ok) { await deny(v.reasons); continue; }
    const base = join(client.dir, 'outbox', editionId);
    const dir = join(base, channel);
    const tmp = join(base, `.${channel}.${randomBytes(4).toString('hex')}.tmp`);
    try {
      await mkdir(tmp, { recursive: true });
      const film = `${clientId}-${editionId}-${channel}${extname(v.edition.edit.film).toLowerCase()}`;
      await copyFile(v.edition.filmPath, join(tmp, film));
      await writeFile(join(tmp, 'text.txt'), v.post.text);
      await writeFile(join(tmp, 'bildbeschreibung.txt'), v.post.alt);
      if (v.post.link) await writeFile(join(tmp, 'link.txt'), v.post.link);
      await writeFile(join(tmp, 'checkliste.md'), checklist({ v, film, channel, clientId, editionId }));
      await writeFile(join(tmp, 'beitrag.json'), JSON.stringify({
        client: clientId, edition: editionId, channel, title: v.edition.title, film, artifact_sha256: v.approval.artifact_sha256,
        caption_sha256: v.approval.caption_sha256, review_sha256: v.approval.review_sha256, link: v.post.link, approved_by: v.approval.person, approved_at: v.approval.at, valid_until: until(v).toISOString(),
      }, null, 2) + '\n');
      // Hash what was really copied, then ask again: the world may have moved on meanwhile.
      const again = await ask();
      const same = again.ok && (await sha256File(join(tmp, film))) === again.approval.artifact_sha256 && sha256(await readFile(join(tmp, 'text.txt'))) === again.approval.caption_sha256;
      if (!same || !again.ok || again.post.review_sha256 !== v.post.review_sha256) { await deny(again.ok ? [{ code: 'changed', text: 'Film oder Text haben sich während der Übergabe geändert.' }] : again.reasons); continue; }
      if (await exists(dir)) await rm(dir, { recursive: true });
      await rename(tmp, dir);
      out.push({ channel, ok: true, path: dir, files: await readdir(dir) });
    } catch (e) {
      if (e instanceof DeskError) throw e;
      throw new DeskError(`Übergabe für ${channel} abgebrochen: ${e.message}`);
    } finally { await rm(tmp, { recursive: true, force: true }); }
  }
  return out;
}

/** The real end of a yes: never later than the brief allows. */
export const until = (v) => new Date(Math.min(Date.parse(v.approval.expires_at), Date.parse(v.approval.at) + v.client.days * 86_400_000));

const checklist = ({ v, film, channel, clientId, editionId }) => `# ${v.edition.title}: ${v.post.channelName}

Freigegeben von ${v.approval.person} am ${day(v.approval.at)}. Gültig bis ${day(until(v))}.

- [ ] Direkt vor dem Einplanen noch einmal fragen: \`desk.mjs can-publish ${clientId}/${editionId} --channel ${channel}\`. Nur bei "Ja" weitermachen.
- [ ] Angemeldet beim richtigen Konto: ${v.client.brief.name}, ${v.post.channelName}
- [ ] Film \`${film}\` hochladen, nicht schneiden und nicht umbenennen lassen
- [ ] Text aus \`text.txt\` unverändert einfügen
- [ ] Bildbeschreibung aus \`bildbeschreibung.txt\` eintragen
${v.post.link ? '- [ ] Link aus `link.txt` setzen, mit allen Zeichen nach dem Fragezeichen\n' : ''}${v.edition.illustrations.length ? `- [ ] Kennzeichnung prüfen. Nicht echt gefilmt: ${v.edition.illustrations.map((i) => i.label).join(', ')}\n` : ''}- [ ] Vorschau ansehen, dann einplanen
- [ ] Zeitpunkt des Beitrags liegt vor dem Ende der Freigabe
- [ ] Adresse des Beitrags notieren, damit die Zahlen später dazu passen
`;
