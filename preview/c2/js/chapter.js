/* Chapter navigation for C2.
 * Each chapter is its own page and URL. When a visitor reaches the end of a
 * chapter and keeps scrolling deliberately, a progress line fills and the next
 * chapter loads (a normal navigation, so Back/Forward work). Nothing is
 * intercepted while reading, inside PDFs, lightboxes, videos or form fields,
 * and the next chapter is always reachable by its link or the menu.
 */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu (mobile index) */
  const btn = document.querySelector('[data-c2-menu]'), panel = document.getElementById('c2-index');
  if (btn && panel) {
    const set = open => { btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; btn.querySelector('span').textContent = open ? 'Close' : 'Index'; document.documentElement.style.overflow = open ? 'hidden' : ''; if (open) requestAnimationFrame(() => panel.querySelector('a')?.focus()); };
    btn.addEventListener('click', () => set(panel.hidden));
    panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    matchMedia('(min-width: 1121px)').addEventListener('change', e => {
      if (e.matches && !panel.hidden) set(false);
    });
    addEventListener('keydown', e => {
      if (panel.hidden || e.key !== 'Tab') return;
      const last = panel.querySelector('a:last-child');
      if (e.shiftKey && document.activeElement === btn) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); btn.focus(); }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
  }

  /* Scroll cue. Chapter pages, and detail pages whose <main> asks for one with
   * data-scroll-cue, show a quiet "keep scrolling" hint while the visitor is at
   * the top of a long page. It is shown once per page view, never restarts, and
   * goes away on the first deliberate move down (wheel, keys, touch, scroll, or
   * focus moving into an embedded game). Purely decorative: aria-hidden, no
   * pointer events, nothing is scrolled for the visitor. */
  const mainEl = document.getElementById('main');
  const wantsCue = !document.body.classList.contains('is-cover') && (document.body.classList.contains('is-chapter') || !!(mainEl && mainEl.hasAttribute('data-scroll-cue')));
  if (wantsCue && scrollY < 40 && document.documentElement.scrollHeight > innerHeight * 1.5) {
    const cue = document.createElement('div');
    cue.className = 'scroll-cue'; cue.setAttribute('aria-hidden', 'true');
    cue.innerHTML = '<span class="scroll-cue-t">Scroll to explore the next section</span><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 5l4.5 4.5L11.5 5"/></svg>';
    const heading = document.querySelector('.page-head, .page--cocoa .work-head');
    if (heading) heading.append(cue);
    else document.body.append(cue);
    let gone = false, ty = null;
    const opts = { passive: true };
    const off = () => { removeEventListener('wheel', onWheel, opts); removeEventListener('keydown', onKey); removeEventListener('scroll', onScroll, opts); removeEventListener('touchstart', onTS, opts); removeEventListener('touchmove', onTM, opts); removeEventListener('blur', onBlur); };
    const dismiss = () => { if (gone) return; gone = true; off(); cue.classList.add('is-gone'); cue.classList.remove('is-on'); setTimeout(() => cue.remove(), reduce ? 0 : 600); };
    function onWheel(e) { if (e.deltaY > 0) dismiss(); }
    function onKey(e) { if (['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'].includes(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) dismiss(); }
    function onScroll() { if (scrollY > 60) dismiss(); }
    function onTS(e) { ty = e.touches[0].clientY; }
    function onTM(e) { if (ty != null && ty - e.touches[0].clientY > 24) dismiss(); }
    function onBlur() { setTimeout(() => { if (document.activeElement && document.activeElement.tagName === 'IFRAME') dismiss(); }, 0); }
    addEventListener('wheel', onWheel, opts); addEventListener('keydown', onKey); addEventListener('scroll', onScroll, opts);
    addEventListener('touchstart', onTS, opts); addEventListener('touchmove', onTM, opts); addEventListener('blur', onBlur);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone) cue.classList.add('is-on'); }));
  }

  /* Embedded game ([data-game-embed]). Without JavaScript, or where the frame
   * is narrower than the game's layout needs, the page keeps the screenshot and
   * the "open in a new tab" link. Otherwise the game loads in place when it
   * comes near the viewport. If it does not load, the screenshot comes back
   * with a short message. The frame carries data-no-chapter, and chapter
   * navigation already ignores iframes, so play never triggers a transition. */
  document.querySelectorAll('[data-game-embed]').forEach(box => {
    const stage = box.querySelector('.game-stage'), msg = box.querySelector('.game-msg'), fsBtn = box.querySelector('[data-game-fullscreen]');
    const src = box.getAttribute('data-game-embed'), MIN = 860;
    let frame = null, timer = 0, io = null;
    const fail = text => { clearTimeout(timer); if (frame) frame.remove(); frame = null; box.classList.remove('is-embedded'); box.classList.add('is-failed'); if (msg) { msg.textContent = text; msg.hidden = false; } };
    const mount = () => {
      if (frame || box.classList.contains('is-failed')) return;
      frame = document.createElement('iframe');
      frame.title = box.getAttribute('data-game-title') || 'Embedded game';
      frame.setAttribute('allow', 'fullscreen; autoplay');
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('data-no-chapter', '');
      frame.addEventListener('load', () => {
        clearTimeout(timer);
        let ok = true;
        try { ok = !!frame.contentDocument && !!frame.contentDocument.getElementById('root'); } catch (_) { ok = true; }
        if (!ok) fail('The game could not be loaded here. Open it in a new tab instead.');
      });
      timer = setTimeout(() => fail('The game is taking too long to load here. Open it in a new tab instead.'), 30000);
      frame.src = src;
      stage.append(frame);
      box.classList.add('is-embedded');
    };
    const roomy = () => stage.clientWidth >= MIN;
    const watch = () => {
      if (frame || io || !roomy()) return;
      if (!('IntersectionObserver' in window)) { mount(); return; }
      io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); mount(); } }, { rootMargin: '600px 0px' });
      io.observe(stage);
    };
    watch();
    addEventListener('resize', () => { if (!frame && !io) watch(); }, { passive: true });
    if (fsBtn) {
      const canFs = document.fullscreenEnabled || document.webkitFullscreenEnabled;
      if (!canFs) fsBtn.remove();
      else fsBtn.addEventListener('click', () => {
        if (!frame) return;
        const req = frame.requestFullscreen || frame.webkitRequestFullscreen;
        if (req) Promise.resolve(req.call(frame)).then(() => frame.focus()).catch(() => {});
      });
    }
  });

  // Preserve context in shareable URLs. Only accept locally known destinations.
  const query = new URLSearchParams(location.search);
  const tag = query.get('tag');
  const slug = location.pathname.split('/').pop().replace(/\.html$/, '');
  const onward = document.querySelector('.onward-link');
  const setBack = (url, label) => {
    document.querySelectorAll('.back-link').forEach(a => {
      a.href = url;
      a.lastChild.textContent = ' Back to ' + label;
    });
  };
  const setNext = (url, title, label) => {
    onward.href = url;
    onward.querySelector('.onward-title').firstChild.textContent = title + ' ';
    onward.querySelector('.onward-label').textContent = label;
  };
  if (onward && query.get('from') === 'research' &&
      ['boston-bilingual-pioneer-media', 'threshold'].includes(slug)) {
    setBack('../research.html#' + slug, 'Research');
    document.body.dataset.chapterName = 'Research';
    document.body.dataset.chapterIndex = '1';
    document.body.classList.replace('ch-03', 'ch-02');
    if (slug === 'threshold') setNext('../research.html', 'All research', 'Return to');
    else setNext('threshold.html?from=research', 'Threshold', 'Next project');
    document.querySelectorAll('.c2-nav a, .c2-index a').forEach(a => {
      if (a.pathname.endsWith('/research.html')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.c2-rail i').forEach((el, i) => el.classList.toggle('is-on', i === 1));
  } else if (onward && tag && /^[a-z0-9-]+$/.test(tag) &&
             document.querySelector('a.chip[data-tag="' + tag + '"]')) {
    const url = '../game-design.html#tag=' + tag;
    setBack(url, 'filtered games');
    setNext(url, 'Filtered games', 'Return to');
  }

  const link = document.querySelector('[data-next-chapter]');
  if (!link) return;
  // Home now has a second section and the same scroll boundary as other chapters.
  const NEXT = { 'research.html': ['02', 'Research'], 'game-design.html': ['03', 'Game Design'], 'art.html': ['04', '2D & 3D Art'], 'community.html': ['05', 'Community & Content'], 'cv.html': ['06', 'CV'], 'contact.html': ['07', 'Contact'] };
  const target = link.getAttribute('href'); const meta = NEXT[target.split('/').pop()];
  if (!meta) return;

  // The floating hint is independent of the About link on the cover.
  let bar = link.querySelector('.np i');
  let hint = null;
  {
    hint = document.createElement('div'); hint.className = 'chapter-hint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = `<span class="c2-next"><span class="nl">Next chapter</span><span class="nt"><b>${meta[0]}</b>${meta[1]}</span><span class="np"><i></i></span></span>`;
    document.body.append(hint); bar = hint.querySelector('.np i');
  }
  const THRESHOLD = 520;           // px of deliberate scroll beyond the end
  let intent = 0, atEndSince = 0, idle = 0, going = false;
  const ARM_MS = 650;
  let lastWheel = 0, armed = false;
  const atEnd = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const setP = p => { const v = Math.max(0, Math.min(1, p)); (hint || link).style.setProperty('--progress', v.toFixed(3)); if (bar) bar.parentElement.style.setProperty('--progress', v.toFixed(3)); if (hint) hint.classList.toggle('is-on', v > 0.02 || (atEnd() && document.documentElement.scrollHeight > innerHeight * 1.2)); };
  const blocked = el => !!(el && el.closest && el.closest('object, iframe, video, audio, embed, input, textarea, select, dialog, [data-lightbox-root]:not([hidden]), .c2-index:not([hidden]), [data-no-chapter]')) || !!document.querySelector('[data-lightbox-root]:not([hidden])') || (panel && !panel.hidden);
  const go = () => { if (going) return; going = true; setP(1); location.href = target; };
  const relax = () => { clearTimeout(idle); idle = setTimeout(() => { intent = 0; setP(0); }, 900); };
  const onScroll = () => { if (atEnd()) { if (!atEndSince) atEndSince = performance.now(); } else { atEndSince = 0; intent = 0; setP(0); armed = false; } };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  // Wheel / trackpad. The gesture that carries the visitor to the end of a
  // chapter can never continue past it: the boundary only "arms" after the
  // wheel has been completely still for ARM_MS while at the end. Trackpad and
  // mouse momentum keep emitting events, so a reading fling cannot arm it.
  addEventListener('wheel', e => {
    const now = performance.now(), quiet = now - lastWheel; lastWheel = now;
    if (going || blocked(e.target)) return;
    if (e.deltaY < 0) { armed = false; intent = 0; setP(0); return; }
    if (!atEnd()) { armed = false; return; }
    if (!armed) { if (quiet >= ARM_MS && atEndSince && now - atEndSince >= ARM_MS) armed = true; else return; }
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    intent += Math.min(dy, 120); setP(intent / THRESHOLD); relax();
    if (intent >= THRESHOLD) go();
  }, { passive: true });

  // Touch: pull up beyond the end.
  let y0 = null;
  addEventListener('touchstart', e => { y0 = atEnd() && !blocked(e.target) ? e.touches[0].clientY : null; }, { passive: true });
  addEventListener('touchmove', e => { if (y0 == null || going) return; const pull = y0 - e.touches[0].clientY; if (pull > 0) setP(pull / 180); }, { passive: true });
  addEventListener('touchend', e => { if (y0 == null) return; const pull = y0 - (e.changedTouches[0]?.clientY ?? y0); y0 = null; if (pull >= 180) go(); else setP(0); });

  // Keyboard: at the end, PageDown / Space / ↓ twice continues.
  let presses = 0;
  addEventListener('keydown', e => {
    if (e.repeat || e.defaultPrevented || document.activeElement.closest('button, summary') || going || blocked(document.activeElement) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!['PageDown', ' ', 'ArrowDown', 'Spacebar'].includes(e.key) || !atEnd()) { presses = 0; return; }
    if (performance.now() - atEndSince < 300) return;
    presses++; setP(presses / 2); relax(); if (presses >= 2) go();
  });

  // The explicit link always works immediately.
  link.addEventListener('click', () => { going = true; });
  if (reduce && bar) bar.style.transition = 'none';
})();
