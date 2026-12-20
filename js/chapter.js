/* Chapter navigation for C2.
 * Each chapter is its own page and URL. When a visitor reaches the end of a
 * chapter and keeps scrolling deliberately, the next
 * chapter loads (a normal navigation, so Back/Forward work). Nothing is
 * intercepted while reading, inside PDFs, lightboxes, videos or form fields,
 * and the next chapter is always reachable by its link or the menu.
 */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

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

  // A real section link stays in the heading and remains usable on return.
  const heading = document.querySelector('.is-chapter .page-head');
  const destination = document.querySelector('#projects, #featured, #two-d, #cv-education');
  if (heading && destination) {
    const cue = document.createElement('a');
    cue.className = 'scroll-cue';
    cue.href = '#' + destination.id;
    cue.innerHTML = '<span class="down-icon" aria-hidden="true">↓</span>';
    cue.append(destination.dataset.cue || ({ projects: 'Explore projects', featured: 'Explore games', 'two-d': 'View gallery',
      'cv-education': 'Read text version' })[destination.id]);
    heading.append(cue);
    // Keep the existing CV anchors usable when the HTML version is collapsed.
    const cv = destination.closest('details.cv-text');
    if (cv) {
      cue.addEventListener('click', () => { cv.open = true; });
      const reveal = () => {
        const section = document.getElementById(location.hash.slice(1));
        if (!section || !cv.contains(section) || cv.open) return;
        cv.open = true;
        section.scrollIntoView();
      };
      addEventListener('hashchange', reveal);
      reveal();
    }
    // Filtering can hide the first group of games entirely.
    if (destination.id === 'featured') {
      const sync = () => {
        const first = document.querySelector('.band[id]:not([hidden])');
        cue.hidden = !first;
        if (first) cue.href = '#' + first.id;
      };
      sync();
      new MutationObserver(sync).observe(document.querySelector('main'), {
        subtree: true, attributes: true, attributeFilter: ['hidden']
      });
    }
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
        if (!ok) return fail('The game could not be loaded here. Open it in a new tab instead.');
        // Only contain scroll after the visitor enters the game. While passing
        // over an unfocused frame the surrounding article still scrolls.
        const doc = frame.contentDocument;
        if (!doc) return;
        const win = doc.defaultView;
        // The companion auto-focuses New Game when it boots. Focus alone
        // must not capture the wheel while the visitor is reading the article.
        let playing = false;
        const setPlaying = value => {
          playing = value;
          doc.documentElement.style.overscrollBehaviorY = value ? 'contain' : '';
        };
        const engage = () => setPlaying(true);
        if (document.activeElement === frame) frame.blur();
        win.addEventListener('pointerdown', engage, true);
        win.addEventListener('blur', () => setPlaying(false));
        let keyboardEntry = false;
        doc.addEventListener('focusin', () => { if (keyboardEntry) engage(); });
        document.addEventListener('keydown', event => { keyboardEntry = event.key === 'Tab'; }, true);
        document.addEventListener('pointerdown', () => { keyboardEntry = false; }, true);
        document.addEventListener('fullscreenchange', () => setPlaying(document.fullscreenElement === frame));
        win.addEventListener('keydown', event => {
          if (['Tab', 'Enter', ' '].includes(event.key)) engage();
          if (!playing && event.key !== 'Escape') return;
          if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
              event.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
          if (event.key === 'Escape' && !document.fullscreenElement && !doc.querySelector('dialog[open], [role="dialog"]')) {
            box.querySelector('.game-bar a')?.focus({ preventScroll: true });
            return;
          }
          if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(event.key)) return;
          if (event.key === ' ' && event.target.closest?.('button, summary, [role="button"]')) return;
          // Let controls and scrollable game panels handle their own keys.
          for (let el = event.target; el; el = el.parentElement) {
            if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(win.getComputedStyle(el).overflowY)) return;
          }
          event.preventDefault();
        });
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
  } else if (onward && tag && /^[a-z0-9-]+$/.test(tag) &&
             document.querySelector('a.chip[data-tag="' + tag + '"]')) {
    const url = '../game-design.html#tag=' + tag;
    setBack(url, 'filtered games');
    setNext(url, 'Filtered games', 'Return to');
  }

  // The page meter is independent of the optional gesture at the end of a chapter.
  const dial = document.querySelector('.page-dial');
  if (!dial) return;
  const meter = dial.querySelector('.dial-meter');
  const percent = meter.querySelector('span'), arc = meter.querySelector('.dial-arc');
  const topButton = dial.querySelector('[data-edge="top"]');
  const bottomButton = dial.querySelector('[data-edge="bottom"]');
  const link = document.querySelector('[data-next-chapter]');
  const passive = { passive: true };
  const range = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const atEnd = () => range() > 1 && scrollY >= range() - 1;
  let frame = 0, lastPercent = -1, wasReady = false, arrived = 0;
  const draw = () => {
    frame = 0;
    const max = range(), y = Math.max(0, Math.min(max, scrollY));
    const top = y <= 1, bottom = max - y <= 1;
    const value = bottom ? 100 : top ? 0 : Math.min(99, Math.max(1, Math.round(100 * y / max)));
    if (value !== lastPercent) {
      lastPercent = value;
      percent.textContent = value + '%';
      meter.setAttribute('aria-valuenow', value);
      arc.style.strokeDashoffset = String(100 - value);
    }
    if (topButton.getAttribute('aria-disabled') !== String(top)) topButton.setAttribute('aria-disabled', top);
    if (bottomButton.getAttribute('aria-disabled') !== String(bottom)) bottomButton.setAttribute('aria-disabled', bottom);
    if (link && wasReady !== (bottom && max > 1)) {
      wasReady = bottom && max > 1;
      arrived = performance.now();
      link.classList.toggle('is-ready', wasReady);
      reset();
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
  dial.hidden = false;
  ['scroll', 'resize', 'load', 'pageshow'].forEach(type => addEventListener(type, schedule, passive));
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  schedule();

  function jump(event) {
    const button = event.currentTarget;
    if (button.getAttribute('aria-disabled') === 'true') return;
    const down = button === bottomButton;
    // Move the focus origin for keyboard users without adding a history entry.
    const region = document.querySelector(down ? '.page-foot' : '#main');
    if (region && event.detail === 0) {
      const temporary = !region.hasAttribute('tabindex');
      if (temporary) region.tabIndex = -1;
      region.focus({preventScroll: true});
      if (temporary) region.addEventListener('blur', () => region.removeAttribute('tabindex'), {once: true});
    }
    window.scrollTo({top: down ? range() : 0, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  topButton.addEventListener('click', jump);
  bottomButton.addEventListener('click', jump);

  if (!link) return;
  const chapter = document.querySelector('.c2-nav a[href="' + link.getAttribute('href') + '"]');
  link.querySelector('.onward-label').textContent = 'Next chapter' + (chapter ? ' · ' + chapter.dataset.chapter : '');
  link.insertAdjacentHTML('beforeend', `
    <span class="continue-action" aria-hidden="true"><span class="down-icon">↓</span></span>
    <span class="chapter-track" aria-hidden="true"></span>
    <span class="chapter-hint" aria-hidden="true"></span>`);
  const hint = link.querySelector('.chapter-hint');
  const about = document.querySelector('.cover + #about');
  const blocked = el => el?.closest?.('object, iframe, video, audio, embed, input, textarea, select, button, summary, dialog, [contenteditable], [data-no-chapter], .reach') ||
    document.querySelector('[data-lightbox-root]:not([hidden]), dialog[open]') || (panel && !panel.hidden) || document.fullscreenElement;
  const modified = e => e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey;
  const settled = () => wasReady && atEnd() && performance.now() - arrived >= 320;
  let going = false, amount = 0, lastWheel = -Infinity, idle, pending, pull, coverTimer, coverStart = false;
  const progress = (value, text) => {
    amount = Math.min(1, Math.max(0, value));
    link.style.setProperty('--progress', amount);
    if (hint.textContent !== text) hint.textContent = text;
  };
  function reset() {
    clearTimeout(idle);
    clearTimeout(pending);
    pending = null;
    pull = null;
    if (amount || hint.textContent) progress(0, '');
  }
  // Never navigate from a partial gesture. A short full state leaves time to cancel.
  function finish() {
    progress(1, '');
    clearTimeout(idle);
    pending = setTimeout(() => {
      if (!going && settled() && !document.hidden && !blocked(null)) {
        going = true;
        location.assign(link.href);
      } else reset();
    }, reduced.matches ? 120 : 210);
  }
  addEventListener('pageshow', () => {
    going = false;
    arrived = performance.now();
    lastWheel = -Infinity;
    reset();
  });
  addEventListener('pagehide', reset);
  addEventListener('blur', reset);
  addEventListener('resize', reset);
  document.addEventListener('visibilitychange', reset);
  // Complete a short, intentional scroll from the top of the cover. A longer
  // gesture can travel as far as the reader wants. Never pull them back up.
  const cancelCover = () => { clearTimeout(coverTimer); coverStart = false; };
  const finishCover = () => {
    if (!coverStart) return;
    clearTimeout(coverTimer);
    coverTimer = setTimeout(() => {
      cancelCover();
      if (!blocked(document.activeElement) && scrollY >= 32 && about.getBoundingClientRect().top > 96)
        about.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
    }, 110);
  };
  // Native keyboard scrolling stays on this page. Enter on the link still works.
  const cancel = () => { cancelCover(); reset(); };
  addEventListener('pointerdown', cancel, passive);
  addEventListener('keydown', cancel);
  dial.addEventListener('click', cancel);

  // Wait for a pause after arrival, then require both distance and sustained input.
  // Cap each event so a single notch or a large trackpad burst cannot change pages.
  addEventListener('wheel', e => {
    const now = performance.now(), gap = now - lastWheel;
    lastWheel = now;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const dy = e.deltaY * unit;
    if (going || modified(e) || blocked(e.target) || e.deltaY <= 0 || Math.abs(e.deltaX) >= e.deltaY) {
      cancel(); return;
    }
    if (!wasReady || !atEnd()) {
      if (amount) reset();
      if (about && scrollY <= dy + 2 && gap >= 140) coverStart = true;
      finishCover();
      return;
    }
    cancelCover();
    if (!settled() || pending || pull || (!amount && gap < 190)) return;
    const step = Math.min(dy / 380, amount ? gap / 660 : .2, .25);
    if (amount + step >= .999) { finish(); return; }
    progress(amount + step, 'Keep scrolling');
    clearTimeout(idle);
    idle = setTimeout(reset, 1250);
  }, passive);

  // Start a separate, vertical swipe at the bottom. Drag back or lift early to cancel.
  const swipeLength = () => Math.max(100, Math.min(144, innerHeight * .16));
  const distance = t => {
    if (!pull || !t) return 0;
    const dy = pull.y - t.clientY;
    return dy > 1.4 * Math.abs(pull.x - t.clientX) ? dy : 0;
  };
  addEventListener('touchstart', e => {
    cancel();
    if (going || e.touches.length !== 1 || blocked(e.target)) return;
    const t = e.touches[0], end = settled();
    if (end || (about && scrollY <= 2)) pull = {x: t.clientX, y: t.clientY, end};
  }, passive);
  addEventListener('touchmove', e => {
    if (!pull?.end) return;
    if (e.touches.length !== 1 || !atEnd()) { reset(); return; }
    const value = distance(e.touches[0]) / swipeLength();
    progress(value, value >= 1 ? 'Release to continue' : value > 0 ? 'Keep swiping' : '');
  }, passive);
  addEventListener('touchcancel', reset, passive);
  addEventListener('touchend', e => {
    if (!pull) return;
    const dy = distance(e.changedTouches[0]), end = pull.end;
    pull = null;
    if (blocked(e.target) || e.defaultPrevented) { reset(); return; }
    if (end && settled() && amount === 1 && dy >= swipeLength()) { finish(); return; }
    reset();
    if (!end && dy >= 40) { coverStart = true; finishCover(); }
  }, passive);
})();
