/* EWM Connect: free teachings from Eternal Word Ministry.
   Lessons come from the Google Sheet (when it is published) or from data/lessons.json.
   Progress and the language choice stay on each person's phone. */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '';
const fileUrl = u => /^(handouts|guide)\/[A-Za-z0-9._-]+\.pdf$/.test(String(u || '').trim()) ? String(u).trim() : safeUrl(u);
const store = {
  get(k, d) { try { const v = localStorage.getItem('ewm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ewm.' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- English and Nepali labels (Nepali drafted by Claude: please have a Nepali reader check) ---------- */
const NE = {
  'Teachings': 'शिक्षाहरू', 'Give': 'दान', 'About': 'हाम्रोबारे', 'Back': 'फर्कनुहोस्',
  'Free teachings from Eternal Word Ministry': 'Eternal Word Ministry बाट निःशुल्क शिक्षाहरू',
  'Watch, read and grow at your own pace. Your progress is saved on this phone.': 'आफ्नै गतिमा हेर्नुहोस्, पढ्नुहोस् र बढ्नुहोस्। तपाईंको प्रगति यही फोनमा सुरक्षित हुन्छ।',
  'lessons': 'पाठहरू', 'done': 'सकियो', 'Lesson': 'पाठ',
  'Watch the video': 'भिडियो हेर्नुहोस्', 'Video coming soon': 'भिडियो चाँडै आउँदैछ',
  'The video needs internet. The notes below work without it.': 'भिडियोका लागि इन्टरनेट चाहिन्छ। तलका टिपोटहरू इन्टरनेट बिना पनि पढ्न सकिन्छ।',
  'Main passage': 'मुख्य खण्ड', 'Also read': 'यी पनि पढ्नुहोस्', 'Notes': 'टिपोट',
  'Mark done': 'सकियो भनी चिन्ह लगाउनुहोस्', '✓ Done. Tap to undo': '✓ सकियो। रद्द गर्न थिच्नुहोस्',
  'Next lesson': 'अर्को पाठ', 'Previous lesson': 'अघिल्लो पाठ', 'Share': 'सेयर गर्नुहोस्', 'Link copied.': 'लिङ्क कपी भयो।',
  'Support this ministry': 'यो सेवकाइलाई सहयोग गर्नुहोस्', 'Give now': 'दान दिनुहोस्', 'Thank you': 'धन्यवाद',
  'For pastors and leaders': 'पास्टर र अगुवाहरूका लागि', 'Enter the PIN': 'पिन लेख्नुहोस्', 'Enter': 'प्रवेश गर्नुहोस्', 'That PIN is not right.': 'पिन मिलेन।',
  'Get the booklet': 'पुस्तिका लिनुहोस्', 'Open': 'खोल्नुहोस्',
  'Download handout': 'ह्यान्डआउट डाउनलोड गर्नुहोस्', 'Printable PDF in English and Nepali': 'अङ्ग्रेजी र नेपालीमा छाप्न मिल्ने PDF',
  'App guide (PDF)': 'एप निर्देशिका (PDF)', 'Lessons updated': 'पाठहरू अद्यावधिक गरिएको',
  'You are offline. Showing the lessons saved on this phone.': 'इन्टरनेट छैन। यो फोनमा सुरक्षित पाठहरू देखाइँदैछ।',
  'More teachings are on the way.': 'थप शिक्षाहरू आउँदैछन्।',
  'Give through the giving page on our website. It opens in a new tab.': 'हाम्रो वेबसाइटको दान पृष्ठबाट दान दिनुहोस्। यो नयाँ ट्याबमा खुल्छ।',
  'Visit our website': 'हाम्रो वेबसाइट हेर्नुहोस्', 'Watch on YouTube': 'YouTube मा हेर्नुहोस्', 'Ask for prayer on WhatsApp': 'WhatsApp मा प्रार्थना अनुरोध गर्नुहोस्',
  'Books by Rev. Dr. Santosh Sharma': 'Rev. Dr. Santosh Sharma का पुस्तकहरू',
  'Add this app to your Home Screen': 'यो एपलाई होम स्क्रिनमा राख्नुहोस्',
  'iPhone: open in Safari, tap Share, then Add to Home Screen. Android: open in Chrome, tap the menu, then Install app.': 'iPhone: Safari मा खोल्नुहोस्, Share थिच्नुहोस्, अनि Add to Home Screen। Android: Chrome मा खोल्नुहोस्, मेनु थिच्नुहोस्, अनि Install app।'
};
let lang = store.get('lang', (navigator.language || '').toLowerCase().startsWith('ne') ? 'ne' : 'en');
const t = s => lang === 'ne' && NE[s] ? NE[s] : s;
const pick = (en, ne) => lang === 'ne' && ne ? ne : en;
const num = n => lang === 'ne' ? String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]) : String(n);

/* ---------- Bible links (YouVersion) ---------- */
const BOOKS = ['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'];
const USFM = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
function bookIdx(raw) {
  const l = String(raw).replace(/\./g, '').replace(/\s+/g, ' ').trim().toLowerCase(), low = BOOKS.map(b => b.toLowerCase());
  let i = low.indexOf(l); if (i >= 0) return i;
  const SP = { phil: 'Philippians', php: 'Philippians', phm: 'Philemon', ps: 'Psalms', psalm: 'Psalms', jas: 'James', jn: 'John', mt: 'Matthew', mk: 'Mark', lk: 'Luke', jdg: 'Judges', song: 'Song of Solomon' };
  if (SP[l]) return BOOKS.indexOf(SP[l]);
  const hits = low.map((b, k) => b.startsWith(l) ? k : -1).filter(k => k >= 0);
  return hits.length === 1 ? hits[0] : -1;
}
function bibleUrl(ref) {
  const v = lang === 'ne' ? cfg.bible_ne : cfg.bible_en;
  const m = String(ref).trim().replace(/[–—]/g, '-').match(/^(.+?)\s+(\d+)(?::(\d+)(?:\s*-\s*(\d+))?)?/);
  if (!m || !v) return '';
  const i = bookIdx(m[1]); if (i < 0) return '';
  return 'https://www.bible.com/bible/' + v.yv + '/' + USFM[i] + '.' + m[2] + (m[3] ? '.' + m[3] + (m[4] ? '-' + m[4] : '') : '') + '.' + v.abbr;
}
const refChips = list => String(list || '').split(';').map(s => s.trim()).filter(Boolean).map(r => {
  const u = bibleUrl(r);
  return u ? `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(r)}</a>` : `<span class="chip plain">${esc(r)}</span>`;
}).join('');

/* ---------- Data: Google Sheet (published CSV) or the starter file ---------- */
let cfg = {}, rows = [], courses = [], starterRows = [];
function parseCSV(text) {
  const out = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); out.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); out.push(row); }
  return out;
}
function csvToObjects(text) {
  const a = parseCSV(text).filter(r => r.some(c => String(c).trim() !== ''));
  if (!a.length) return [];
  const head = a[0].map(h => String(h).trim().toLowerCase().replace(/\s+/g, '_'));
  return a.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}
function buildCourses(list) {
  const map = new Map();
  for (const r of list) {
    const id = String(r.course_id || '').trim(); if (!id) continue;
    if (String(r.show || 'yes').trim().toLowerCase() === 'no') continue;
    if (!map.has(id)) map.set(id, { id, title: '', title_ne: '', summary: '', summary_ne: '', lessons: [] });
    const c = map.get(id);
    c.title = c.title || r.course_title || ''; c.title_ne = c.title_ne || r.course_title_ne || '';
    c.summary = c.summary || r.course_summary || ''; c.summary_ne = c.summary_ne || r.course_summary_ne || '';
    if (!r.lesson_title) continue;
    const yt = ytId(r.youtube);
    c.lessons.push({ n: Number(r.lesson_no) || c.lessons.length + 1, title: r.lesson_title, title_ne: r.lesson_title_ne || '', scripture: r.scripture || '', also: r.read_also || '', yt, notes: r.notes || '', notes_ne: r.notes_ne || '', handout: fileUrl(r.handout), pastors: /^(pastors?|leaders?)/i.test(String(r.audience || '').trim()) });
  }
  const out = [...map.values()].filter(c => c.title);
  out.forEach(c => c.lessons.sort((a, b) => a.n - b.n));
  return out;
}
function ytId(v) {
  const s = String(v || '').trim(); if (!s) return '';
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}
// A sheet row with no handout keeps the handout from the starter file for the same lesson.
function withStarterFiles(list) {
  const key = r => String(r.course_id || '').trim() + '#' + String(r.lesson_no || '').trim();
  const m = new Map(starterRows.filter(r => r.handout).map(r => [key(r), r.handout]));
  return list.map(r => r.handout || !m.has(key(r)) ? r : Object.assign({}, r, { handout: m.get(key(r)) }));
}
function applySettings(list) {
  for (const r of list) { const k = String(r.key || r.setting || '').trim().toLowerCase(); if (k && r.value != null && String(r.value).trim() !== '') cfg[k] = String(r.value).trim(); }
}
let offline = false;
async function loadAll() {
  const [c, l] = await Promise.all([fetch('data/config.json').then(r => r.json()), fetch('data/lessons.json').then(r => r.json())]);
  cfg = c; rows = starterRows = l.rows || [];
  const cached = store.get('sheet', null);
  if (cached && cached.url === cfg.sheetPubUrl && cfg.sheetPubUrl) { rows = withStarterFiles(cached.rows); applySettings(cached.settings || []); }
  courses = buildCourses(rows);
  route();
  if (safeUrl(cfg.sheetPubUrl)) refreshFromSheet();
}
async function refreshFromSheet() {
  const base = cfg.sheetPubUrl.split('?')[0];
  const get = gid => fetch(base + '?gid=' + encodeURIComponent(gid) + '&single=true&output=csv', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
  try {
    const lt = await get(cfg.lessonsGid || '0');
    const st = cfg.settingsGid ? await get(cfg.settingsGid).catch(() => '') : '';
    const newRows = csvToObjects(lt), settings = st ? csvToObjects(st) : [];
    if (!buildCourses(newRows).length) return; // never replace good lessons with an empty sheet
    const prev = store.get('sheet', null);
    const sig = (r, st) => JSON.stringify([r, st]);
    store.set('sheet', { url: cfg.sheetPubUrl, rows: newRows, settings, at: Date.now() });
    if (!prev || prev.url !== cfg.sheetPubUrl || sig(prev.rows, prev.settings) !== sig(newRows, settings)) {
      rows = withStarterFiles(newRows); applySettings(settings); courses = buildCourses(rows); route();
    }
  } catch (e) { offline = !navigator.onLine; if (offline) route(); }
}

/* ---------- Progress, PIN ---------- */
const doneSet = () => new Set(store.get('done', []));
const lessonKey = (c, l) => c.id + '#' + l.n;
function toggleDone(key) { const s = doneSet(); s.has(key) ? s.delete(key) : s.add(key); store.set('done', [...s]); }
const pinOk = () => cfg.pastor_pin_sha256 && store.get('pin', '') === cfg.pastor_pin_sha256;
const visibleLessons = c => c.lessons.filter(l => !l.pastors || cfg.pastor_pin_sha256);
async function sha256(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

/* ---------- Notes: plain text with ## headings and - bullets ---------- */
function notesHtml(txt) {
  const blocks = String(txt || '').replace(/\r/g, '').split(/\n\s*\n/);
  return blocks.map(b => {
    const lines = b.split('\n').filter(x => x.trim() !== '');
    if (!lines.length) return '';
    let h = '', list = [];
    const flush = () => { if (list.length) { h += '<ul>' + list.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>'; list = []; } };
    const para = [];
    for (const ln of lines) {
      if (/^#{1,3}\s/.test(ln)) { flush(); if (para.length) { h += '<p>' + para.map(esc).join('<br>') + '</p>'; para.length = 0; } h += '<h3>' + esc(ln.replace(/^#+\s*/, '')) + '</h3>'; }
      else if (/^\s*[-•]\s+/.test(ln)) { if (para.length) { h += '<p>' + para.map(esc).join('<br>') + '</p>'; para.length = 0; } list.push(ln.replace(/^\s*[-•]\s+/, '')); }
      else { flush(); para.push(ln); }
    }
    flush(); if (para.length) h += '<p>' + para.map(esc).join('<br>') + '</p>';
    return h;
  }).join('');
}

/* ---------- Screens ---------- */
const view = () => $('#view');
function setTabs(on) {
  $('#tabs').innerHTML = [['#/', '📖', 'Teachings'], ['#/give', '♡', 'Give'], ['#/about', 'ⓘ', 'About']]
    .map(([h, i, l]) => `<a href="${h}" class="${on === l ? 'on' : ''}" ${on === l ? 'aria-current="page"' : ''}><span aria-hidden="true">${i}</span>${esc(t(l))}</a>`).join('');
  $('#langbtn').textContent = lang === 'ne' ? 'English' : 'नेपाली';
  document.documentElement.lang = lang;
}
const offlineNote = () => offline ? `<p class="note">${esc(t('You are offline. Showing the lessons saved on this phone.'))}</p>` : '';
function supportCard(compact) {
  const line = pick(cfg.support_line, cfg.support_line_ne), url = safeUrl(cfg.give_url);
  return `<section class="card support" aria-labelledby="sup-h">
    <h2 id="sup-h">${esc(t('Support this ministry'))}</h2>
    <p>${esc(line)}</p>
    ${url ? `<a class="btn gold give" href="${esc(url)}" target="_blank" rel="noopener">${esc(t('Give now'))}</a>` : ''}
    ${compact ? '' : `<p class="muted">${esc(t('Give through the giving page on our website. It opens in a new tab.'))}</p>`}
    <div class="thanks" hidden role="status"><strong>${esc(t('Thank you'))}.</strong> ${esc(pick(cfg.thank_you, cfg.thank_you_ne))}</div>
  </section>`;
}
function homeScreen() {
  setTabs('Teachings');
  const d = doneSet();
  const cards = courses.map(c => {
    const ls = visibleLessons(c), n = ls.filter(l => d.has(lessonKey(c, l))).length, pct = ls.length ? Math.round(100 * n / ls.length) : 0;
    const sub = lang === 'ne' ? c.title : c.title_ne;
    return `<a class="card course" href="#/c/${encodeURIComponent(c.id)}">
      <h2>${esc(pick(c.title, c.title_ne))}</h2>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
      <p>${esc(pick(c.summary, c.summary_ne))}</p>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${ls.length}" aria-valuenow="${n}"><span style="width:${pct}%"></span></div>
      <div class="muted">${num(ls.length)} ${esc(t('lessons'))} · ${num(n)} ${esc(t('done'))}</div></a>`;
  }).join('');
  view().innerHTML = `${offlineNote()}
    <section class="hero"><img src="assets/logo.png" alt="Eternal Word Ministry" width="150" height="150">
      <h1>${esc(t('Free teachings from Eternal Word Ministry'))}</h1>
      <p>${esc(t('Watch, read and grow at your own pace. Your progress is saved on this phone.'))}</p></section>
    ${cards}
    <p class="muted center">${esc(t('More teachings are on the way.'))}</p>
    ${supportCard(true)}`;
}
function courseScreen(id) {
  const c = courses.find(x => x.id === id); if (!c) return homeScreen();
  setTabs('Teachings');
  const d = doneSet();
  const items = visibleLessons(c).map(l => {
    const k = lessonKey(c, l), done = d.has(k), lock = l.pastors && !pinOk();
    return `<li><a href="#/l/${encodeURIComponent(c.id)}/${l.n}" class="lesson ${done ? 'done' : ''}">
      <span class="num" aria-hidden="true">${done ? '✓' : num(l.n)}</span>
      <span class="lt"><strong>${esc(pick(l.title, l.title_ne))}</strong>
      <small>${esc(l.scripture.split(';')[0])}${l.yt ? ' · ▶ ' + esc(t('Watch the video')) : ''}${lock ? ' · 🔒 ' + esc(t('For pastors and leaders')) : ''}</small></span></a></li>`;
  }).join('');
  view().innerHTML = `${offlineNote()}<a class="back" href="#/">← ${esc(t('Back'))}</a>
    <h1>${esc(pick(c.title, c.title_ne))}</h1>
    <p>${esc(pick(c.summary, c.summary_ne))}</p>
    ${c.id === 'foundations' && safeUrl(cfg.booklet_url) ? `<p><a class="btn ghost small" href="${esc(cfg.booklet_url)}" target="_blank" rel="noopener">${esc(t('Get the booklet'))}: Your New Address</a></p>` : ''}
    <ol class="lessons">${items}</ol>`;
}
function lessonScreen(id, n) {
  const c = courses.find(x => x.id === id); if (!c) return homeScreen();
  const ls = visibleLessons(c), i = ls.findIndex(x => String(x.n) === String(n)), l = ls[i];
  if (!l) return courseScreen(id);
  setTabs('Teachings');
  if (l.pastors && !pinOk()) return pinScreen(c, l);
  const k = lessonKey(c, l), done = doneSet().has(k), prev = ls[i - 1], next = ls[i + 1];
  const sub = lang === 'ne' ? l.title : l.title_ne;
  const notes = pick(l.notes, l.notes_ne);
  const video = l.yt
    ? `<button class="video" data-yt="${esc(l.yt)}" aria-label="${esc(t('Watch the video'))}: ${esc(l.title)}"><img src="https://i.ytimg.com/vi/${esc(l.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="play" aria-hidden="true">▶</span></button>
       <p class="muted small">${esc(t('The video needs internet. The notes below work without it.'))}</p>`
    : `<div class="video soon"><span aria-hidden="true">🎬</span>${esc(t('Video coming soon'))}</div>`;
  view().innerHTML = `<a class="back" href="#/c/${encodeURIComponent(c.id)}">← ${esc(pick(c.title, c.title_ne))}</a>
    <div class="kicker">${esc(t('Lesson'))} ${num(l.n)}</div>
    <h1>${esc(pick(l.title, l.title_ne))}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
    ${video}
    <section class="card">
      ${l.scripture ? `<h3>${esc(t('Main passage'))}</h3><div class="chips">${refChips(l.scripture)}</div>` : ''}
      ${l.also ? `<h3>${esc(t('Also read'))}</h3><div class="chips">${refChips(l.also)}</div>` : ''}
      ${notes ? `<div class="notes">${notesHtml(notes)}</div>` : ''}
      ${l.handout ? `<p><a class="btn ghost small" href="${esc(l.handout)}" target="_blank" rel="noopener" download>⬇ ${esc(t('Download handout'))}</a><br><span class="muted small">${esc(t('Printable PDF in English and Nepali'))}</span></p>` : ''}
    </section>
    <div class="row"><button class="btn ${done ? 'ok' : ''}" id="donebtn" aria-pressed="${done}">${esc(t(done ? '✓ Done. Tap to undo' : 'Mark done'))}</button>
      <button class="btn ghost" id="sharebtn">${esc(t('Share'))}</button></div>
    ${supportCard(true)}
    <nav class="pn">${prev ? `<a class="btn ghost small" href="#/l/${encodeURIComponent(c.id)}/${prev.n}">← ${esc(t('Previous lesson'))}</a>` : '<span></span>'}
      ${next ? `<a class="btn small" href="#/l/${encodeURIComponent(c.id)}/${next.n}">${esc(t('Next lesson'))} →</a>` : ''}</nav>`;
  $('#donebtn').onclick = () => { toggleDone(k); lessonScreen(id, n); if (!done) $('#donebtn').focus(); };
  $('#sharebtn').onclick = async () => {
    const url = location.href, title = pick(l.title, l.title_ne);
    try { if (navigator.share) { await navigator.share({ title, url }); return; } await navigator.clipboard.writeText(url); toast(t('Link copied.')); } catch (e) {}
  };
  const v = view().querySelector('button.video');
  if (v) v.onclick = () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
    f.title = l.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.className = 'video'; v.replaceWith(f);
  };
}
function pinScreen(c, l) {
  view().innerHTML = `<a class="back" href="#/c/${encodeURIComponent(c.id)}">← ${esc(pick(c.title, c.title_ne))}</a>
    <section class="card"><h2>🔒 ${esc(t('For pastors and leaders'))}</h2>
    <label for="pin">${esc(t('Enter the PIN'))}</label><input id="pin" type="password" inputmode="numeric" autocomplete="off">
    <button class="btn" id="pingo">${esc(t('Enter'))}</button><p id="pinmsg" class="bad" role="alert"></p></section>`;
  const go = async () => {
    const h = await sha256($('#pin').value.trim());
    if (h === cfg.pastor_pin_sha256) { store.set('pin', h); lessonScreen(c.id, l.n); } else $('#pinmsg').textContent = t('That PIN is not right.');
  };
  $('#pingo').onclick = go; $('#pin').onkeydown = e => { if (e.key === 'Enter') go(); }; $('#pin').focus();
}
function giveScreen() {
  setTabs('Give');
  view().innerHTML = `<h1>${esc(t('Give'))}</h1>${supportCard(false)}`;
}
function aboutScreen() {
  setTabs('About');
  const links = [[cfg.website, 'Visit our website'], [cfg.youtube, 'Watch on YouTube'], [cfg.whatsapp, 'Ask for prayer on WhatsApp']]
    .filter(([u]) => safeUrl(u)).map(([u, l]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(t(l))}</a>`).join('');
  const books = [['Spiritual Fitness', 'https://a.co/d/0bbRFmQF'], ['Your New Address', cfg.booklet_url], ['Sermon Series Impact', 'https://a.co/d/07ToyWQL']]
    .filter(([, u]) => safeUrl(u)).map(([b, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(b)}</a></li>`).join('');
  view().innerHTML = `<section class="hero"><img src="assets/logo.png" alt="Eternal Word Ministry" width="130" height="130"><h1>Eternal Word Ministry</h1>
      <p>Rev. Dr. Santosh Sharma</p></section>
    <section class="card"><div class="stack">${links}</div></section>
    <section class="card"><h2>${esc(t('Books by Rev. Dr. Santosh Sharma'))}</h2><ul>${books}</ul></section>
    <section class="card"><h2>${esc(t('Add this app to your Home Screen'))}</h2><p>${esc(t('iPhone: open in Safari, tap Share, then Add to Home Screen. Android: open in Chrome, tap the menu, then Install app.'))}</p>
      <p><a class="btn ghost small" href="guide/EWM-Connect-App-Guide-EN-NE.pdf" target="_blank" rel="noopener" download>⬇ ${esc(t('App guide (PDF)'))}</a></p></section>
    ${sheetAt() ? `<p class="muted small center">${esc(t('Lessons updated'))}: ${esc(sheetAt())}</p>` : ''}`;
}
function sheetAt() { const p = store.get('sheet', null); return p && p.url === cfg.sheetPubUrl && p.at ? new Date(p.at).toLocaleString() : ''; }
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 2600); }

function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (h[0] === 'c') courseScreen(h[1]);
  else if (h[0] === 'l') lessonScreen(h[1], h[2]);
  else if (h[0] === 'give') giveScreen();
  else if (h[0] === 'about') aboutScreen();
  else homeScreen();
}
let lastHash = location.hash;
window.addEventListener('hashchange', () => { route(); if (location.hash !== lastHash) window.scrollTo(0, 0); lastHash = location.hash; });
document.addEventListener('click', e => {
  const g = e.target.closest('a.give');
  if (g) { const th = g.parentElement.querySelector('.thanks'); if (th) th.hidden = false; store.set('gaveAt', Date.now()); }
});
$('#langbtn').onclick = () => { lang = lang === 'ne' ? 'en' : 'ne'; store.set('lang', lang); route(); };
window.addEventListener('online', () => { offline = false; if (safeUrl(cfg.sheetPubUrl)) refreshFromSheet(); route(); });
window.addEventListener('offline', () => { offline = true; route(); });
offline = !navigator.onLine;
loadAll().catch(() => { view().innerHTML = '<p class="note">Please check your internet connection and open the app again.</p>'; });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
