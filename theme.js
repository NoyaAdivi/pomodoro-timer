/* theme.js: Pomodoro's own look and motion ("tomato garden").
   - draws an animated scene in the top section of the page
   - gathers the small language and dark-mode buttons into one quiet settings menu,
     so the top bar stays calm and never shifts (the buttons keep working exactly as before)
   Nothing here changes data. Animations stop for reduced motion or "stop animations". */
(() => {
  'use strict';
  const CFG = {"hero": "section.hero", "prepend": true, "head": ".top .top-actions", "calm": "header.top", "move": [{"sel": "#langBtn", "he": "English", "en": "עברית"}, {"sel": "#themeBtn", "he": "מצב כהה", "en": "Dark mode"}, {"sel": "#zenBtn", "he": "מצב זן, מסך מלא", "en": "Zen, full screen"}, {"sel": "#pipBtn", "he": "טיימר צף", "en": "Floating timer"}, {"sel": "#settingsBtn", "he": "הגדרות הטיימר", "en": "Timer settings"}], "float": ["🍅", "🌿", "☕", "🍃"]};
  const SCENE = `<svg viewBox="0 0 380 200" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="190" cy="192" rx="150" ry="7" fill="var(--sk-shadow)"/>
  <g class="pm-steam"><path d="M150 40q-8-10 0-20t0-20" fill="none" stroke="var(--sk-line)" stroke-width="4" stroke-linecap="round"/><path d="M232 40q-8-10 0-20t0-20" fill="none" stroke="var(--sk-line)" stroke-width="4" stroke-linecap="round"/></g>
  <g class="pm-tomato">
    <circle cx="190" cy="112" r="70" fill="var(--pm-red)" stroke="var(--pm-red-d)" stroke-width="3"/>
    <circle cx="190" cy="112" r="54" fill="var(--sk-paper)" opacity=".92"/>
    <circle class="pm-arc" cx="190" cy="112" r="44" fill="none" stroke="var(--pm-red-d)" stroke-width="10" stroke-linecap="round" stroke-dasharray="277" transform="rotate(-90 190 112)"/>
    <g class="pm-hand"><path d="M190 112V76" stroke="var(--sk-ink)" stroke-width="4" stroke-linecap="round"/></g>
    <circle cx="190" cy="112" r="5" fill="var(--sk-ink)"/>
    <path d="M190 44c-6-12-20-14-30-8 10 2 16 8 18 14-12-2-22 2-26 10 12-4 26-2 38 0 12-2 26-4 38 0-4-8-14-12-26-10 2-6 8-12 18-14-10-6-24-4-30 8z" fill="var(--pm-leaf)" stroke="var(--pm-leaf-d)" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
  <g class="pm-pot"><path d="M300 150h44l-6 34h-32z" fill="var(--pm-pot)" stroke="var(--pm-red-d)" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="pm-sprout"><path d="M322 150v-26" stroke="var(--pm-leaf-d)" stroke-width="3" stroke-linecap="round"/><path d="M322 132c-10 0-16-6-16-14 10 0 16 6 16 14zM322 128c10 0 16-6 16-14-10 0-16 6-16 14z" fill="var(--pm-leaf)" stroke="var(--pm-leaf-d)" stroke-width="2"/></g></g>
  <g class="pm-cup"><path d="M40 150h46v18a14 14 0 0 1-14 14H54a14 14 0 0 1-14-14z" fill="var(--pm-cream)" stroke="var(--pm-leaf-d)" stroke-width="2.5"/><path d="M86 156h6a8 8 0 0 1 0 16h-6" fill="none" stroke="var(--pm-leaf-d)" stroke-width="2.5"/><path class="pm-cs" d="M56 142q-5-7 0-14M70 142q-5-7 0-14" fill="none" stroke="var(--sk-line)" stroke-width="3" stroke-linecap="round"/></g>
</svg>`;
  const EN = () => (document.documentElement.lang || '').startsWith('en');
  const $ = (s, r = document) => r.querySelector(s);

  function sceneLang(root = document) { root.querySelectorAll('.sk-scene [data-en], .sk-scene[data-x] [data-en]').forEach(x => { x.textContent = EN() ? x.dataset.en : x.dataset.he; }); }
  new MutationObserver(() => sceneLang()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  function scene() {
    const host = $(CFG.hero);
    if (!host || host.querySelector('.sk-scene')) return;
    const s = document.createElement('div');
    s.className = 'sk-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    s.querySelectorAll('[data-en]').forEach(x => { x.dataset.he = x.textContent; });
    sceneLang(s);
    const anchor = CFG.after && host.querySelector(CFG.after);
    anchor ? anchor.after(s) : CFG.prepend ? host.prepend(s) : host.appendChild(s);
    host.classList.add('sk-hero');
  }

  function bgfx() {
    if (!CFG.float || document.querySelector('.sk-bgfx')) return;
    const f = document.createElement('div');
    f.className = 'sk-bgfx'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = CFG.float.map(x => `<i>${x}</i>`).join('');
    document.body.prepend(f);
  }

  function run() { if (CFG.calm) document.querySelectorAll(CFG.calm).forEach(e => e.classList.add('sk-calm')); scene(); bgfx(); }
  function start() {
    run();
    let q = false;
    new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(() => { q = false; scene(); }); } })
      .observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();

/* the menu: always in the middle of the top bar, and it never moves */
(function () {
  const ITEMS = [{"id": "timerCard", "ic": "⏱️", "he": "טיימר", "en": "Timer"}, {"id": "tasksCard", "ic": "✅", "he": "משימות", "en": "Tasks"}, {"id": "statsCard", "ic": "📊", "he": "סטטיסטיקה", "en": "Stats"}, {"id": "faq", "ic": "❓", "he": "שאלות נפוצות", "en": "FAQ"}], HOST = 'header.top';
  const EN = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  let nav;
  function label() {
    if (!nav) return;
    nav.setAttribute('aria-label', EN() ? 'Main navigation' : 'ניווט ראשי');
    nav.querySelectorAll('a').forEach((a, k) => { a.querySelector('b').textContent = EN() ? ITEMS[k].en : ITEMS[k].he; });
  }
  function spy() {
    if (!nav) return;
    let cur = '';
    for (const i of ITEMS) { const el = document.getElementById(i.id); if (el && el.offsetParent !== null && el.getBoundingClientRect().top < innerHeight * 0.45) cur = i.id; }
    nav.querySelectorAll('a').forEach(a => { const on = a.dataset.id === cur; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
  }
  function build() {
    const host = document.querySelector(HOST);
    if (!host || host.querySelector('.sk-nav')) return;
    host.classList.add('sk-has-nav');
    nav = document.createElement('div');
    nav.className = 'sk-nav'; nav.setAttribute('role', 'navigation');
    nav.innerHTML = ITEMS.map(i => `<a href="#${i.id}" data-id="${i.id}"><span aria-hidden="true">${i.ic}</span><b></b></a>`).join('');
    const brand = host.querySelector('.brand');
    brand ? brand.after(nav) : host.prepend(nav);
    nav.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      const el = document.getElementById(a.dataset.id); if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      try { window.history.replaceState(null, '', '#' + a.dataset.id); } catch (err) { }
    });
    label(); spy();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', build) : build();
})();
