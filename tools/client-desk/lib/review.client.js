(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const data = JSON.parse($('data').textContent);
  const video = $('video');
  const state = { film: null, ok: false, notes: [], picking: null, answer: null, seen: false, warned: false };

  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const show = (el, on) => { el.toggleAttribute('hidden', !on); };
  const goto = (el) => el.scrollIntoView({ block: 'center' });

  // SHA-256 for browsers that hide crypto.subtle, for example on a page without https.
  function sha256(bytes) {
    const K = [], H = [];
    for (let n = 2, i = 0; i < 64; n++) {
      let prime = true;
      for (let f = 2; f * f <= n; f++) if (n % f === 0) { prime = false; break; }
      if (!prime) continue;
      const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
      if (i < 8) H.push(frac(Math.sqrt(n)));
      K.push(frac(Math.cbrt(n))); i++;
    }
    const total = bytes.length, size = ((total + 8) >> 6 << 6) + 64, start = total >> 6 << 6;
    const tail = new Uint8Array(size - start);
    tail.set(bytes.subarray(start)); tail[total - start] = 128;
    const tv = new DataView(tail.buffer);
    tv.setUint32(tail.length - 8, Math.floor(total / 536870912)); tv.setUint32(tail.length - 4, (total << 3) >>> 0);
    const w = new Int32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    const run = (view, from, to) => {
      for (let o = from; o < to; o += 64) {
        for (let i = 0; i < 16; i++) w[i] = view.getInt32(o + i * 4);
        for (let i = 16; i < 64; i++) {
          const a = w[i - 15], b = w[i - 2];
          w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0;
        }
        let [a, b, c, d, e, f, g, h] = H;
        for (let i = 0; i < 64; i++) {
          const x = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
          const y = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
          h = g; g = f; f = e; e = (d + x) | 0; d = c; c = b; b = a; a = (x + y) | 0;
        }
        [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
      }
    };
    run(new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), 0, start); run(tv, 0, tail.length);
    return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }
  async function hash(bytes) {
    if (window.crypto && crypto.subtle) {
      try { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join(''); } catch { /* use our own */ }
    }
    return sha256(bytes);
  }

  function status(text, bad) {
    $('check').className = bad ? 'check bad' : 'check';
    $('check-text').textContent = text;
    show($('icon-ok'), !bad && state.ok); show($('icon-bad'), !!bad);
  }
  function unlock() { $('approve').disabled = !state.ok; $('change').disabled = false; $('mark').disabled = !state.ok; }

  function embedded() {
    const el = $('film');
    if (!el) return null;
    const b64 = el.textContent.trim(), pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
    const out = new Uint8Array(b64.length / 4 * 3 - pad), step = 1 << 20;
    for (let i = 0, o = 0; i < b64.length; i += step) {
      const s = atob(b64.slice(i, i + step));
      for (let k = 0; k < s.length; k++) out[o++] = s.charCodeAt(k);
    }
    el.remove();
    return out;
  }
  async function useFilm(bytes) {
    status('Der Film wird geprüft.');
    const got = await hash(bytes);
    state.film = got; state.ok = false;
    if (got === data.film.sha256) {
      show(video, true); show($('wait'), false);
      // A matching file is not enough: the yes opens only when this device shows a picture.
      video.onloadedmetadata = () => {
        if (!video.videoWidth) return unplayable();
        state.ok = true; show($('play'), !state.seen); status('Das ist die Fassung, die wir Ihnen geschickt haben.'); unlock(); markLabel();
      };
      video.src = URL.createObjectURL(new Blob([bytes], { type: data.film.type })) + '#t=0.001';
    } else {
      show(video, false); show($('wait'), true);
      $('wait-text').textContent = 'Dieser Film ist nicht die Fassung, die zu dieser Seite gehört.';
      status('Falsche Fassung. Freigeben ist deshalb gesperrt.', true);
    }
    unlock();
  }
  async function start() {
    try {
      let bytes = embedded();
      if (!bytes) {
        try { const r = await fetch(encodeURIComponent(data.film.name)); if (r.ok) bytes = new Uint8Array(await r.arrayBuffer()); } catch { /* opened from a folder */ }
      }
      if (bytes) return await useFilm(bytes);
      $('wait-text').textContent = `Bitte wählen Sie den Film aus, den wir mitgeschickt haben: ${data.film.name}`;
      show($('pick'), true); status('Der Film ist noch nicht geladen.');
    } catch (e) {
      state.ok = false; unlock();
      $('wait-text').textContent = 'Der Film konnte nicht geladen werden.'; status('Der Film konnte nicht geprüft werden. Freigeben ist deshalb gesperrt.', true);
    }
  }
  $('pick').onclick = () => $('file').click();
  $('file').onchange = async () => { const f = $('file').files[0]; if (!f) return;
    try { await useFilm(new Uint8Array(await f.arrayBuffer())); } catch { state.ok = false; unlock(); status('Diese Datei konnte nicht gelesen werden. Bitte noch einmal auswählen.', true); }
    $('file').value = '';
  };
  function unplayable() {
    if (state.film !== data.film.sha256) return;
    state.ok = false; show($('play'), false); unlock();
    status('Dieses Gerät kann den Film nicht zeigen. Freigeben ist deshalb gesperrt. Bitte öffnen Sie die Seite auf einem anderen Gerät.', true);
  }
  video.addEventListener('error', unplayable);
  // Until the film starts, only our own button stands on its first picture.
  const reveal = () => { video.controls = true; show($('play'), false); };
  video.addEventListener('play', () => { state.seen = true; reveal(); $('approve-error').textContent = ''; });
  $('play').onclick = () => { reveal(); video.play().catch(() => {}); video.focus({ preventScroll: true }); };
  const markLabel = () => {
    const t = clock(video.currentTime || 0);
    $('mark').textContent = state.picking ? `Diese Stelle nehmen (${t})` : `Hier etwas ändern (${t})`;
    show($('hint'), !!state.picking);
  };
  ['timeupdate', 'seeked', 'loadedmetadata'].forEach((e) => video.addEventListener(e, markLabel));
  document.querySelectorAll('[data-at]').forEach((b) => { b.onclick = () => { if (!state.ok) return; reveal(); video.currentTime = Number(b.dataset.at) + 0.05; $('mark').scrollIntoView({ block: 'end' }); }; });

  // Notes
  const spotNow = () => { video.pause(); return Math.round(video.currentTime * 10) / 10; };
  function picture(canvas) {
    try {
      const w = 108, h = Math.round(w * video.videoHeight / video.videoWidth);
      canvas.width = w; canvas.height = h; canvas.getContext('2d').drawImage(video, 0, 0, w, h); show(canvas, true);
    } catch { show(canvas, false); }
  }
  function addNote(at) {
    const el = $('note').content.firstElementChild.cloneNode(true);
    const note = { at: null, el, text: el.querySelector('textarea') };
    const n = ++addNote.count;
    note.text.id = `text-${n}`; el.querySelector('label').htmlFor = note.text.id;
    note.set = (t) => {
      note.at = t;
      el.querySelector('.where').textContent = t === null ? 'Ganzer Film' : `Bei ${clock(t)}`;
      el.querySelector('.choose').textContent = t === null ? 'Stelle im Film wählen' : 'Andere Stelle';
      const c = el.querySelector('canvas'); if (t === null) show(c, false); else picture(c);
    };
    note.set(at);
    el.querySelector('.choose').onclick = () => { state.picking = note; markLabel(); $('mark').focus({ preventScroll: true }); $('mark').scrollIntoView({ block: 'end' }); };
    el.querySelector('.drop').onclick = (e) => {
      if (note.text.value.trim() && !note.sure) { note.sure = true; e.target.textContent = 'Wirklich entfernen?'; return; }
      state.notes.splice(state.notes.indexOf(note), 1); el.remove(); if (state.picking === note) state.picking = null; markLabel();
      if (!state.notes.length) mode('choose'); else state.notes[state.notes.length - 1].text.focus();
    };
    note.text.oninput = () => { $('notes-error').textContent = ''; note.text.removeAttribute('aria-invalid'); };
    state.notes.push(note); $('notes').append(el);
    return note;
  }
  addNote.count = 0;
  function mode(m) {
    show($('choose'), m === 'choose'); show($('changing'), m === 'change'); show($('changing-acts'), m === 'change'); show($('form'), m !== 'done'); show($('done'), m === 'done');
    $('decision-title').textContent = m === 'change' ? 'Was sollen wir ändern?' : 'Ihre Entscheidung';
    show($('mark'), m !== 'done');
    if (m === 'choose') $('change').focus({ preventScroll: true });
  }
  $('mark').onclick = () => {
    const t = spotNow(); let note = state.picking;
    if (note) { note.set(t); state.picking = null; } else {
      note = state.notes.find((n) => !n.text.value.trim() && n.at === null); if (note) note.set(t); else note = addNote(t);
    }
    markLabel(); mode('change'); note.text.focus({ preventScroll: true }); goto(note.el);
  };
  $('change').onclick = () => { if (!state.notes.length) addNote(null); mode('change'); state.notes[0].text.focus({ preventScroll: true }); goto(state.notes[0].el); };
  $('more').onclick = () => { const n = addNote(null); n.text.focus(); };
  // Cancelling keeps the words, in case it was a slip. They are only sent from the change form.
  $('discard').onclick = () => { state.notes.slice().filter((n) => !n.text.value.trim()).forEach((n) => { n.el.remove(); state.notes.splice(state.notes.indexOf(n), 1); }); state.picking = null; $('notes-error').textContent = ''; markLabel(); mode('choose'); };

  // Answer
  const key = (s) => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('de');
  function person(strict) {
    const typed = $('name').value; const known = data.approvers.find((a) => key(a) === key(typed));
    let msg = '';
    if (!key(typed)) msg = 'Bitte schreiben Sie Ihren Namen in das Feld.';
    else if (strict && !known) msg = `Freigeben kann hier: ${data.approvers.join(', ')}. Bitte schreiben Sie den Namen genau so.`;
    $('name-error').textContent = msg;
    if (msg) { $('name').setAttribute('aria-invalid', 'true'); $('name').focus(); return null; }
    $('name').removeAttribute('aria-invalid');
    return known || typed.trim();
  }
  $('name').oninput = () => { $('name-error').textContent = ''; $('name').removeAttribute('aria-invalid'); };

  async function decide(decision) {
    const who = person(decision === 'approved'); if (!who) return;
    if (decision === 'approved' && !state.ok) return;
    if (decision === 'approved' && !state.seen && !state.warned) {
      state.warned = true; $('approve-error').textContent = 'Sie haben den Film hier noch nicht abgespielt. Trotzdem freigeben? Dann tippen Sie noch einmal auf „Freigeben“.'; return;
    }
    const now = new Date();
    const rows = [];
    for (const p of data.posts) {
      const r = {
        schema: 'approval.v1', client: data.client, channel: p.channel,
        // A no is about the film we sent, even when another copy is open here.
        artifact_sha256: decision === 'approved' ? state.film : data.film.sha256, caption_sha256: await hash(new TextEncoder().encode(p.text)),
        decision, person: who, at: now.toISOString(), expires_at: new Date(now.getTime() + data.days * 864e5).toISOString(),
        edition: data.edition, review_sha256: p.review_sha256,
      };
      if (decision === 'rejected' && state.film && state.film !== data.film.sha256) r.opened_sha256 = state.film;
      if (decision === 'rejected') r.changes = state.notes.map((n) => ({ at_s: n.at, text: n.text.value.trim() }));
      rows.push(r);
    }
    const yes = decision === 'approved';
    const lines = yes ? [`${who} gibt den Film „${data.title}“ mit seinem Text frei.`]
      : [`${who} wünscht eine Änderung am Film „${data.title}“:`, ...rows[0].changes.map((c) => `- ${c.at_s === null ? 'Ganzer Film' : `Bei ${clock(c.at_s)}`}: ${c.text}`)];
    state.answer = { yes, at: rows[0].at, json: JSON.stringify(rows.length === 1 ? rows[0] : rows, null, 2), name: `${yes ? 'freigabe' : 'aenderung'}-${data.client}-${data.edition}.json`,
      message: `${lines.join('\n')}\n\nBitte diese Zeichen stehen lassen, damit wir die Antwort zuordnen können:\n[[${pack(JSON.stringify(rows))}]]\n` };
    remember(state.answer);
    video.pause(); save(); finish(false);
  }
  const pack = (t) => { let s = ''; for (const b of new TextEncoder().encode(t)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  function finish(again) {
    const a = state.answer, when = new Date(a.at).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
    $('done-title').textContent = again ? `Sie haben am ${when} ${a.yes ? 'freigegeben' : 'eine Änderung gewünscht'}. Schon gesendet?`
      : `Fast fertig: Ihre ${a.yes ? 'Freigabe' : 'Änderung'} ist noch nicht bei uns.`;
    $('done-info').textContent = '';
    let sharing = false; try { sharing = !!shareable(); } catch { /* no share sheet here */ }
    show($('share'), sharing);
    if ($('mail')) {
      $('mail').href = `mailto:${data.contact_email}?subject=${encodeURIComponent(`${a.yes ? 'Freigabe' : 'Änderung'}: ${data.title}`)}&body=${encodeURIComponent(a.message.replace(/\n/g, '\r\n'))}`;
      $('mail').classList.toggle('main', !sharing);
    } else $('copy').classList.toggle('main', !sharing);
    mode('done');
    if (!again) { $('done-title').focus({ preventScroll: true }); goto($('done')); }
  }
  // Remembers the answer on this device, for this exact film and text only.
  const slot = `desk ${data.client} ${data.edition} ${data.film.sha256} ${data.posts.map((p) => p.review_sha256).join()} ${data.posts.map((p) => p.text).join()}`;
  function remember(v) { try { v ? localStorage.setItem(slot, JSON.stringify(v)) : localStorage.removeItem(slot); } catch { /* private mode */ } }
  $('approve').onclick = () => decide('approved');
  $('send').onclick = () => {
    const empty = state.notes.find((n) => !n.text.value.trim());
    if (empty) { $('notes-error').textContent = 'Bitte schreiben Sie kurz auf, was wir ändern sollen.'; empty.text.setAttribute('aria-invalid', 'true'); empty.text.focus(); return; }
    decide('rejected');
  };
  function save() {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([state.answer.json], { type: 'application/json' }));
    a.href = url; a.download = state.answer.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const shareable = () => {
    if (!navigator.canShare || !window.File) return null;
    const { json: text, name } = state.answer;
    for (const f of [new File([text], name, { type: 'application/json' }), new File([text], `${name}.txt`, { type: 'text/plain' })]) if (navigator.canShare({ files: [f] })) return f;
    return null;
  };
  $('share').onclick = async () => {
    try { await navigator.share({ files: [shareable()] }); $('done-info').textContent = 'An Ihr Programm übergeben.'; } catch (e) { if (e.name !== 'AbortError') $('done-info').textContent = 'Teilen hat nicht geklappt. Bitte schicken Sie die gespeicherte Datei.'; }
  };
  $('again').onclick = () => { save(); $('done-info').textContent = 'Noch einmal gespeichert.'; };
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(state.answer.message); $('done-info').textContent = 'Kopiert. Fügen Sie die Antwort jetzt in eine Nachricht an uns ein.'; } catch { $('done-info').textContent = 'Kopieren hat nicht geklappt. Bitte schicken Sie die gespeicherte Datei.'; }
  };
  $('undo').onclick = () => { remember(null); mode(state.notes.length ? 'change' : 'choose'); goto($('form')); };

  try { state.answer = JSON.parse(localStorage.getItem(slot)); if (state.answer) finish(true); } catch { state.answer = null; }
  unlock(); start();
})();
