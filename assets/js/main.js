(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const host = url => { try { return new URL(url).host; } catch { return url; } };

  /* ---------- Projects (from assets/js/projects.js) ---------- */
  const projects = window.PROJECTS || [];
  const newTab = '<span class="sr-only"> (opens in a new tab)</span>';
  const chips = tags => `<ul class="chips" aria-label="Tech">${tags.map(t => `<li class="chip">${esc(t)}</li>`).join('')}</ul>`;
  const actions = p => `
    <a class="btn-s" href="${esc(p.caseStudyUrl)}">Case study<span class="sr-only">: ${esc(p.name)}</span></a>
    <a class="btn-g" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Live site<span class="sr-only">: ${esc(p.name)}</span>${newTab}</a>`;
  const note = p => p.note ? `<p class="note">${esc(p.note)}</p>` : '';

  const workList = $('#work-list');
  if (workList) {
    workList.innerHTML = projects.filter(p => p.featured).map(p => `
      <li>
        <article aria-labelledby="proj-${esc(p.id)}" data-parallax="-30">
          <div class="win-wrap">
            <div class="win">
              <div class="win-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(host(p.liveUrl))}</span></div>
              <div class="win-view" tabindex="0" role="region" aria-label="Scrollable preview of the ${esc(p.name)} website" data-lenis-prevent-wheel><img src="${esc(p.previewImage)}" width="1200" height="${p.previewHeight || 3000}" loading="lazy" decoding="async" alt="Full-page screenshot of the ${esc(p.name)} website"></div>
            </div>${p.mobileImage ? `
            <div class="phone">
              <div class="phone-view" tabindex="0" role="region" aria-label="Scrollable mobile preview of the ${esc(p.name)} website" data-lenis-prevent-wheel><img src="${esc(p.mobileImage)}" width="390" height="${p.mobileHeight || 2000}" loading="lazy" decoding="async" alt="Mobile screenshot of the ${esc(p.name)} website"></div>
            </div>` : ''}
          </div>
          <div class="proj-meta">
            <div>
              <p class="proj-type">${esc(p.type)}</p>
              <h3 class="proj-name" id="proj-${esc(p.id)}">${esc(p.name)}</h3>
              <p class="proj-blurb">${esc(p.blurb)}</p>
              ${chips(p.tags)}
            </div>
            <div class="proj-actions"><div class="btn-row">${actions(p)}</div>${note(p)}</div>
          </div>
        </article>
      </li>`).join('');
  }

  const more = $('#more-work');
  const rest = projects.filter(p => !p.featured);
  if (more && rest.length) {
    const grid = $('.more-grid', more);
    const empty = $('.more-empty', more);
    grid.innerHTML = rest.map(p => `
      <li class="card" data-platform="${esc(p.platformTag)}">
        <img src="${esc(p.previewImage)}" width="1200" height="750" loading="lazy" decoding="async" alt="Screenshot of ${esc(p.name)}">
        <div class="card-body">
          <p class="proj-type">${esc(p.type)}</p>
          <h3 class="proj-name">${esc(p.name)}</h3>
          <p class="proj-blurb">${esc(p.blurb)}</p>
          ${chips(p.tags)}
          <div class="btn-row card-actions">${actions(p)}</div>${note(p)}
        </div>
      </li>`).join('');
    $$('.filter', more).forEach(btn => btn.addEventListener('click', () => {
      $$('.filter', more).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      $$('.card', grid).forEach(c => {
        const show = btn.dataset.filter === 'all' || c.dataset.platform === btn.dataset.filter;
        c.hidden = !show;
        shown += show;
      });
      empty.hidden = shown > 0;
    }));
    more.hidden = false;
  }

  /* ---------- Services switch (tabs, linkable via #businesses / #agencies) ---------- */
  const tabs = $$('[role="tab"]');
  const svcTitle = $('#svc-title');
  let scramble = (el, text) => { el.textContent = text; };

  function selectTab(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (svcTitle && svcTitle.dataset.title !== tab.dataset.title) {
      svcTitle.dataset.title = tab.dataset.title;
      scramble(svcTitle, tab.dataset.title);
    }
    if (focus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      selectTab(tab);
      history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
    });
    tab.addEventListener('keydown', e => {
      const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (n) { e.preventDefault(); tabs[(i + n + tabs.length) % tabs.length].click(); tabs[(i + n + tabs.length) % tabs.length].focus(); }
      if (e.key === 'Home') { e.preventDefault(); tabs[0].click(); tabs[0].focus(); }
      if (e.key === 'End') { e.preventDefault(); tabs.at(-1).click(); tabs.at(-1).focus(); }
    });
  });

  const tabForHash = hash => tabs.find(t => '#' + t.getAttribute('aria-controls') === hash);
  if (tabs.length) {
    const t = tabForHash(location.hash);
    selectTab(t || tabs[0]);
  }

  /* ---------- Smooth scroll + anchors ---------- */
  let lenis = null;
  const headerH = () => ($('.site-header') || { offsetHeight: 0 }).offsetHeight + 16;

  function goTo(hash, push) {
    const tab = tabForHash(hash);
    if (tab) selectTab(tab);
    const target = tab ? $('#services') : (hash === '#top' ? document.body : $(hash));
    if (!target) return false;
    if (lenis) lenis.scrollTo(target === document.body ? 0 : target, { offset: -headerH() });
    else target === document.body ? scrollTo(0, 0) : target.scrollIntoView({ block: 'start' });
    if (push) history.pushState(null, '', hash);
    return true;
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip-link') || a.getAttribute('href').length < 2) return;
    if (goTo(a.getAttribute('href'), true)) e.preventDefault();
  });
  addEventListener('hashchange', () => { if (tabForHash(location.hash)) goTo(location.hash); });

  // Initial hash: jump natively (Lenis isn't synced yet), and again on load since rendered work and fonts move things
  const jump = () => {
    const h = location.hash;
    const el = tabForHash(h) ? $('#services') : (h.length > 1 && h !== '#top' ? document.getElementById(h.slice(1)) : null);
    if (el) el.scrollIntoView({ block: 'start' });
  };
  if (location.hash) { jump(); addEventListener('load', () => requestAnimationFrame(jump)); }

  /* ---------- Previews: user-scrollable, plus a slow auto-scroll (one pass ~52s) that yields to the user ---------- */
  const PASS_MS = 52000, RESUME_MS = 4000, END_HOLD_MS = 2500;
  function previewScroll(el) {
    let pos = 0, dir = 1, expected = 0, last = 0, holdUntil = 0, raf = 0;
    let rested = performance.now(), hover = false, touching = false, visible = false;
    const touch = () => { rested = performance.now(); };
    el.addEventListener('wheel', touch, { passive: true });
    el.addEventListener('pointerdown', touch);
    el.addEventListener('pointerup', touch);
    el.addEventListener('keydown', touch);
    el.addEventListener('touchstart', () => { touching = true; }, { passive: true });
    el.addEventListener('touchend', () => { touching = false; touch(); });
    el.addEventListener('touchcancel', () => { touching = false; touch(); });
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hover = false; touch(); } });
    el.addEventListener('scroll', () => {
      if (Math.abs(el.scrollTop - expected) > 1.5) { pos = expected = el.scrollTop; touch(); } // not our own scroll
    }, { passive: true });
    if (reduce) return;
    const tick = t => {
      raf = visible ? requestAnimationFrame(tick) : 0;
      const dt = Math.min(t - last, 64);
      last = t;
      if (hover || touching || t - rested < RESUME_MS || t < holdUntil) return;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) return;
      pos = Math.min(max, Math.max(0, pos + dir * max * dt / PASS_MS));
      el.scrollTop = pos;
      expected = el.scrollTop;
      if (pos >= max || pos <= 0) { dir = pos <= 0 ? 1 : -1; holdUntil = t + END_HOLD_MS; }
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }).observe(el);
  }
  $$('.win-view, .phone-view').forEach(previewScroll);

  /* ---------- Motion. Everything below is skipped under reduced motion. ---------- */
  if (reduce) return;

  const bar = $('.progress-bar');
  const setBar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', setBar, { passive: true });
  setBar();

  // Text scramble: keeps spaces so wrapping stays stable, locks height to avoid layout shift
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  scramble = (el, text = el.textContent) => {
    const run = (el._scr || 0) + 1;
    el._scr = run;
    el.setAttribute('aria-label', text);
    el.style.minHeight = el.offsetHeight + 'px';
    const frames = 36;
    let f = 0;
    const tick = () => {
      if (el._scr !== run) return;
      const done = Math.floor((f / frames) * text.length);
      el.textContent = [...text].map((c, i) => (i < done || c === ' ') ? c : glyphs[(Math.random() * glyphs.length) | 0]).join('');
      if (f++ < frames) requestAnimationFrame(tick);
      else { el.textContent = text; el.removeAttribute('aria-label'); el.style.minHeight = ''; }
    };
    tick();
  };

  // The rest waits until the page has loaded and the main thread is idle, so it never delays first paint or input.
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 200));
  const start = () => idle(startMotion, { timeout: 2000 });
  document.readyState === 'complete' ? start() : addEventListener('load', start);

  function startMotion() {
    const gsap = window.gsap;

    if (window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.1 });
      if (gsap) {
        lenis.on('scroll', () => window.ScrollTrigger && window.ScrollTrigger.update());
        gsap.ticker.add(t => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }

    if (finePointer) {
      const spot = document.createElement('div');
      spot.className = 'spotlight';
      spot.setAttribute('aria-hidden', 'true');
      document.body.append(spot);
      let x = 0, y = 0, queued = false;
      addEventListener('pointermove', e => {
        x = e.clientX; y = e.clientY;
        spot.classList.add('on');
        if (!queued) {
          queued = true;
          requestAnimationFrame(() => { spot.style.transform = `translate(${x}px,${y}px)`; queued = false; });
        }
      }, { passive: true });
      document.addEventListener('pointerleave', () => spot.classList.remove('on'));
    }

    // Scramble headings as they scroll in (no GSAP needed)
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const el = e.target;
      if (!el._seen) {
        el._seen = true;
        // Already on screen (or scrolled past) when motion starts: leave it as it is
        if (e.boundingClientRect.top < innerHeight) { io.unobserve(el); return; }
        if (el._prep) el._prep();
        return;
      }
      if (e.isIntersecting) { io.unobserve(el); el._go(); }
    }), { rootMargin: '0px 0px -12% 0px' });
    const watch = (el, go, prep) => { el._go = go; el._prep = prep; io.observe(el); };

    $$('[data-scramble]').forEach(el => watch(el, () => scramble(el, el.dataset.title || el.textContent)));

    if (!gsap) return;

    // Magnetic buttons
    if (finePointer) {
      $$('.btn-s, .btn-g').forEach(btn => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
        btn.addEventListener('pointermove', e => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.25);
          yTo((e.clientY - r.top - r.height / 2) * 0.35);
        });
        btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
      });
    }

    // Scroll reveals
    const hide = targets => () => gsap.set(targets, { y: 40, opacity: 0 });
    $$('[data-reveal]').forEach(el => watch(el,
      () => gsap.to(el, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }), hide(el)));
    $$('[data-stagger]').forEach(list => watch(list,
      () => gsap.to(list.children, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08 }), hide(list.children)));

    // Count-up stats
    $$('[data-count]').forEach(el => {
      const o = { v: 0 };
      watch(el, () => gsap.to(o, {
        v: parseInt(el.dataset.count, 10), duration: 1.6, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(o.v); }
      }), () => { el.textContent = '0'; });
    });

    // Parallax: transforms only, so no layout shift
    if (!window.ScrollTrigger) return;
    gsap.registerPlugin(window.ScrollTrigger);
    $$('[data-parallax]').forEach(el => {
      const d = parseFloat(el.dataset.parallax) || -30;
      gsap.fromTo(el, { y: -d }, {
        y: d, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }
})();
