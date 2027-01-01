import { mkdir, rename, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CLIENT_DIRS, DeskError, isId, writeAtomic } from './core.mjs';

export function slug(name) {
  return String(name).normalize('NFC').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 64).replace(/^-+|-+$/g, '');
}

/** Sets up one client. Everything about the trade is data, so another trade needs no code. */
export async function newClient({ root, name, approvers = [], channels = [], colour = '#1f5f8b', trade = null, terms = [], contact = null, contactEmail = null }) {
  const label = (name ?? '').trim();
  const id = slug(label);
  if (!isId(id)) throw new DeskError('Bitte einen Kundennamen angeben');
  if (!approvers.length || approvers.some((a) => !a.trim())) throw new DeskError('Bitte mindestens einen --approver "<Name>" angeben');
  if (!channels.length || channels.some((c) => !slug(c))) throw new DeskError('Bitte mindestens einen --channel angeben');
  if (!/^#[0-9a-f]{6}$/i.test(colour)) throw new DeskError('--colour braucht die Form #rrggbb');
  if (contactEmail && !/^[^\s@?&]+@[^\s@?&]+$/.test(contactEmail)) throw new DeskError('--contact-email ist keine E-Mail-Adresse');
  const base = resolve(root); const dir = join(base, id);
  if (existsSync(dir)) throw new DeskError(`Gibt es schon: ${dir}`);
  // Built beside its final place, so an interrupted run leaves no half client.
  const tmp = join(base, `.${id}.${process.pid}.tmp`);
  const put = (file, v) => writeAtomic(join(tmp, file), JSON.stringify(v, null, 2) + '\n');
  try {
    for (const d of CLIENT_DIRS) await mkdir(join(tmp, d), { recursive: true });
    await put('brief.json', { schema: 'brief.v1', id, name: label, trade, colour, language: 'de', contact, contact_email: contactEmail, approval_days: 14 });
    await put('vocabulary.json', { work_types: terms });
    await put('channels.json', { channels: [...new Set(channels.map(slug))].map((c) => ({ id: c, name: NAMES[c] ?? channels.find((x) => slug(x) === c) })) });
    await put('approvers.json', { approvers: approvers.map((a) => ({ name: a.trim() })) });
    await rename(tmp, dir);
  } finally { await rm(tmp, { recursive: true, force: true }); }
  return { id, dir };
}
const NAMES = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok', linkedin: 'LinkedIn' };
