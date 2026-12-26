/* garden.js: every finished focus round plants something in the garden.
   Morning grows sunflowers, noon tomatoes, evening tulips and night mushrooms.
   While the timer runs, a sprout grows together with it. Reads the timer's own saved log, changes nothing. */
(function () {
  'use strict';
  const KEY = 'pomodoro-timer.v1', root = document.documentElement, main = document.querySelector('main.layout');
  if (!main) return;
  const he = () => root.lang !== 'en', L = (h, e) => (he() ? h : e), esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const KINDS = {
    sun: ['חמנייה', 'Sunflower', 'בוקר', 'morning'], tom: ['עגבנייה', 'Tomato', 'צהריים', 'noon'],
    tul: ['צבעוני', 'Tulip', 'ערב', 'evening'], mush: ['פטרייה', 'Mushroom', 'לילה', 'night']
  };
  const kindAt = (t) => { const h = new Date(t).getHours(); return h >= 5 && h < 11 ? 'sun' : h >= 11 && h < 16 ? 'tom' : h >= 16 && h < 21 ? 'tul' : 'mush'; };

  const stem = (h) => `<path d="M40 104V${104 - h}" stroke="#8CC77C" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const leaf = (y, s) => `<path d="M40 ${y}q${s * 20}-14 ${s * 24} 2q${-s * 12} 10 ${-s * 24}-2z" fill="#A9DB9A"/>`;
  const petals = (n, r, w, c) => Array.from({ length: n }, (_, i) => `<ellipse cx="40" cy="${38 - r}" rx="${w}" ry="${r * .72}" fill="${c}" transform="rotate(${360 / n * i} 40 38)"/>`).join('');
  const DRAW = {
    sun: () => stem(62) + leaf(84, 1) + leaf(74, -1) + petals(11, 17, 6, '#FFD977') + '<circle cx="40" cy="38" r="12" fill="#C98F5B"/><circle cx="36" cy="36" r="1.8" fill="#4a3020"/><circle cx="44" cy="36" r="1.8" fill="#4a3020"/><path d="M36 41q4 4 8 0" stroke="#4a3020" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    tom: () => '<path d="M40 104V26" stroke="#D9B48C" stroke-width="3"/>' + stem(74) + leaf(86, -1) + leaf(62, 1) + leaf(42, -1) + '<circle cx="56" cy="78" r="13" fill="#FF9D8C"/><path d="M50 67l6 4 6-4-3 7h-6z" fill="#8CC77C"/><circle cx="26" cy="60" r="11" fill="#FFB3A4"/><path d="M21 51l5 3 5-3-2 6h-6z" fill="#8CC77C"/><circle cx="52" cy="34" r="8" fill="#FFC9A8"/>',
    tul: () => stem(58) + leaf(94, 1) + leaf(88, -1) + '<path d="M22 28q0 26 18 26t18-26l-9 9-9-14-9 14z" fill="#F7B3CB"/><path d="M31 37l9-14 9 14q-2 14-9 17-7-3-9-17z" fill="#FBCBDB"/>',
    mush: () => '<path d="M32 104q-2-26 0-38h16q2 12 0 38z" fill="#FFF3E2"/><path d="M12 70q0-32 28-32t28 32z" fill="#C9BDF5"/><circle cx="28" cy="58" r="5" fill="#fff" opacity=".85"/><circle cx="44" cy="50" r="6" fill="#fff" opacity=".85"/><circle cx="56" cy="62" r="4" fill="#fff" opacity=".85"/><circle cx="36" cy="82" r="1.8" fill="#4a3a60"/><circle cx="44" cy="82" r="1.8" fill="#4a3a60"/><path d="M37 87q3 3 6 0" stroke="#4a3a60" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
  };
  const svg = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 80 110" aria-hidden="true">${inner}</svg>`;
  const sprout = '<path d="M40 104V58" stroke="#8CC77C" stroke-width="5" stroke-linecap="round"/><path d="M40 66q-22-20-28-2q12 14 28 2zM40 60q18-22 28-6q-8 16-28 6z" fill="#A9DB9A"/>';

  const card = document.createElement('section');
  card.className = 'card garden-card'; card.id = 'gardenCard'; card.setAttribute('aria-labelledby', 'gardenTitle');
  card.innerHTML = `<div class="gd-h"><h2 id="gardenTitle"><span aria-hidden="true">🌻</span> <span class="gd-t"></span></h2><div class="gd-tabs" role="group"><button type="button" data-v="day"></button><button type="button" data-v="week"></button></div></div>
    <div class="gd-sky"><span class="gd-orb" aria-hidden="true"></span><span class="gd-cloud a" aria-hidden="true"></span><span class="gd-cloud b" aria-hidden="true"></span><span class="gd-bow" aria-hidden="true"></span><span class="gd-fly" aria-hidden="true">🦋</span><div class="gd-bed"></div></div>
    <p class="gd-say" role="status"></p><div class="gd-shelf"></div>`;
  main.append(card);
  const bed = card.querySelector('.gd-bed'), say = card.querySelector('.gd-say'), sky = card.querySelector('.gd-sky');
  let view = 'day', seen = null, picked = '';

  function streak(days) { let n = 0; const d = new Date(), k = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; if (!(days[k(d)] || {}).sessions) d.setDate(d.getDate() - 1); while ((days[k(d)] || {}).sessions) { n++; d.setDate(d.getDate() - 1); } return n; }

  function render() {
    const S = read(), log = S.log || [], goal = (S.settings && S.settings.goal) || 8, start = new Date(); start.setHours(0, 0, 0, 0);
    const today = log.filter((x) => x.at >= +start), week = new Date(start); week.setDate(week.getDate() - 6);
    const list = (view === 'day' ? today : log.filter((x) => x.at >= +week)).slice(-60), fresh = seen !== null && log.length > seen;
    const f = new Intl.DateTimeFormat(he() ? 'he-IL' : 'en-US', view === 'day' ? { hour: '2-digit', minute: '2-digit' } : { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    card.querySelector('.gd-t').textContent = L('הגינה שלי', 'My garden');
    card.querySelectorAll('.gd-tabs button').forEach((b) => { b.textContent = b.dataset.v === 'day' ? L('היום', 'Today') : L('השבוע', 'This week'); b.setAttribute('aria-pressed', b.dataset.v === view); });
    let html = list.map((x, i) => { const k = kindAt(x.at), n = KINDS[k], txt = `${L(n[0], n[1])} · ${f.format(x.at)} · ${x.min} ${L('דק׳', 'min')}${x.task ? ' · ' + x.task : ''}`; return `<button type="button" class="gd-p ${fresh && i === list.length - 1 ? 'new' : ''}" data-say="${esc(txt)}" aria-label="${esc(txt)}" style="--i:${i % 12}">${svg(DRAW[k](), 'gd-s')}</button>`; }).join('');
    if (view === 'day') html += `<span class="gd-p live" id="gd-live">${svg(sprout, 'gd-s')}</span>` + Array.from({ length: Math.max(0, goal - list.length - 1) }, () => '<span class="gd-p soil" aria-hidden="true"><i></i></span>').join('');
    bed.innerHTML = html;
    // the ground runs all the way across, whatever the width
    const cols = getComputedStyle(bed).gridTemplateColumns.split(' ').length, miss = (cols - bed.children.length % cols) % cols || (bed.children.length ? 0 : cols);
    bed.insertAdjacentHTML('beforeend', '<span class="gd-p" aria-hidden="true"></span>'.repeat(miss));
    sky.classList.toggle('bow', today.length >= goal); sky.classList.toggle('fly', streak(S.days || {}) >= 3);
    const h = new Date().getHours(); sky.dataset.t = h >= 20 || h < 5 ? 'night' : h >= 17 ? 'eve' : 'day';
    say.textContent = picked || (view === 'week' && !list.length ? L('השבוע עוד לא נשתל כלום. סבב פוקוס אחד, והפרח הראשון כאן.', 'Nothing planted this week yet. One focus round and the first flower is here.') : !today.length && view === 'day' ? L('כל סבב פוקוס שותל משהו. מתחילים את הטיימר, והנבט גדל יחד איתו.', 'Every focus round plants something. Start the timer and the sprout grows with it.')
      : today.length >= goal && view === 'day' ? L('היעד היומי הושג, ויצאה קשת בענן!', 'Daily goal reached, and a rainbow came out!') : L('לוחצים על צמח כדי לראות מתי הוא נשתל.', 'Tap a plant to see when it was planted.'));
    const cnt = {}; log.forEach((x) => { const k = kindAt(x.at); cnt[k] = (cnt[k] || 0) + 1; });
    card.querySelector('.gd-shelf').innerHTML = Object.keys(KINDS).map((k) => `<span class="${cnt[k] ? '' : 'off'}">${svg(DRAW[k]())}<span><b>${cnt[k] || 0}</b><small>${L(KINDS[k][0], KINDS[k][1])} · ${L(KINDS[k][2], KINDS[k][3])}</small></span></span>`).join('');
    if (fresh && window.Play) { const n = bed.querySelector('.new'), r = n && n.getBoundingClientRect(); if (r && r.top < innerHeight && r.bottom > 0) window.Play.go(r.left + r.width / 2, r.top + 30); }
    seen = log.length; grow();
  }
  // the sprout is as tall as the part of the round that already passed
  function grow() {
    const e = document.getElementById('gd-live'); if (!e) return; const t = read().timer || {}, on = t.mode === 'focus';
    const left = t.running && t.endAt ? Math.max(0, (t.endAt - Date.now()) / 1000) : t.remaining, p = on && t.total ? Math.max(0, Math.min(1, 1 - left / t.total)) : 0;
    e.style.setProperty('--g', (.18 + p * .82).toFixed(3)); e.classList.toggle('run', !!(t.running && on));
  }
  card.addEventListener('click', (e) => {
    const v = e.target.closest('[data-v]'); if (v) { view = v.dataset.v; picked = ''; render(); return; }
    const p = e.target.closest('.gd-p[data-say]'); if (!p) return;
    picked = p.dataset.say; say.textContent = picked; p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop');
  });
  render(); setInterval(grow, 1000);
  let q; const later = () => { clearTimeout(q); q = setTimeout(render, 160); };
  addEventListener('resize', later);
  new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ['lang'] });
  ['statTotal', 'statToday', 'goalText'].forEach((id) => { const n = document.getElementById(id); n && new MutationObserver(later).observe(n, { childList: true, characterData: true, subtree: true }); });
})();
