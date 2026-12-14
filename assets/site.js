// Guide interactions: copy buttons, the demo checklist,
// click-to-enlarge captures, the demo step bar and the phone-only folds.
(function () {
  'use strict';
  const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  const DONE_MS = 1400;
  const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ZOOM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  // Resolves true when the text reached the clipboard.
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  // Clipboard blocked: leave the text selected so Cmd/Ctrl+C still works.
  function selectText(el) {
    const range = document.createRange(); range.selectNodeContents(el);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  }

  function addCopy(el) {
    if (el.querySelector(':scope > .copy')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'copy'; btn.setAttribute('aria-label', 'Copy to clipboard'); btn.innerHTML = COPY_ICON;
    btn.addEventListener('click', () => {
      const text = el.dataset.text || el.textContent.trim();
      copyText(text).then((ok) => {
        if (!ok) { selectText(el); return; }
        btn.classList.add('done'); btn.setAttribute('aria-label', 'Copied');
        setTimeout(() => { btn.classList.remove('done'); btn.setAttribute('aria-label', 'Copy to clipboard'); }, DONE_MS);
      });
    });
    el.append(btn);
  }

  function initChecklist(box) {
    const key = 'checklist:' + box.id;
    const inputs = Array.from(box.querySelectorAll('input[type=checkbox]'));
    const bar = box.querySelector('.meter i');
    const count = box.querySelector('.count');
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { saved = []; }
    inputs.forEach((inp, i) => { inp.checked = saved.includes(i); });
    function render() {
      const done = inputs.filter((inp) => inp.checked).length;
      if (bar) bar.style.width = (100 * done / inputs.length) + '%';
      if (count) count.textContent = done + ' of ' + inputs.length + ' ready';
      const next = inputs.map((inp, i) => (inp.checked ? i : -1)).filter((i) => i >= 0);
      try { localStorage.setItem(key, JSON.stringify(next)); } catch (e) { /* storage blocked: progress just isn't remembered */ }
    }
    inputs.forEach((inp) => inp.addEventListener('change', render));
    render();
  }

  // Click a capture to enlarge it. Without <dialog>, image links still open the image itself.
  function initZoom() {
    const links = Array.from(document.querySelectorAll('a.cap, a.shot'));
    const terms = Array.from(document.querySelectorAll('.term'));
    if (typeof HTMLDialogElement === 'undefined' || (!links.length && !terms.length)) return;
    const dlg = document.createElement('dialog');
    dlg.className = 'zoom'; dlg.setAttribute('aria-label', 'Enlarged capture');
    dlg.innerHTML = '<button type="button" class="zclose" aria-label="Close">' + CLOSE_ICON + '</button><div class="zbody"></div><p class="zcap"></p>';
    document.body.append(dlg);
    const body = dlg.querySelector('.zbody');
    const cap = dlg.querySelector('.zcap');
    const captionOf = (el) => {
      const fig = el.closest('figure');
      const fc = fig && fig.querySelector('figcaption');
      return fc ? fc.textContent.trim() : '';
    };
    const open = (node, caption) => { body.replaceChildren(node); cap.textContent = caption; dlg.showModal(); };
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === body || e.target.closest('.zclose')) dlg.close(); });
    dlg.addEventListener('close', () => body.replaceChildren());

    links.forEach((a) => {
      a.setAttribute('aria-haspopup', 'dialog');
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        const thumb = a.querySelector('img');
        const img = new Image();
        img.src = a.href; img.alt = thumb ? thumb.alt : '';
        img.addEventListener('click', () => img.classList.toggle('full'));
        open(img, captionOf(a));
      });
    });
    terms.forEach((term) => {
      const bar = term.querySelector('.bar');
      if (!bar) return;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'zbtn'; btn.setAttribute('aria-label', 'Enlarge this capture'); btn.innerHTML = ZOOM_ICON;
      btn.addEventListener('click', () => {
        const copy = term.cloneNode(true);
        copy.querySelectorAll('.zbtn').forEach((b) => b.remove());
        open(copy, captionOf(term));
      });
      bar.append(btn);
    });
  }

  // Demo step bar: mark the step being read.
  function initStepbar(nav) {
    if (!('IntersectionObserver' in window)) return;
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const steps = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
    const inView = new Set();
    const mark = () => {
      const now = steps.findIndex((s) => inView.has(s));
      if (now < 0) return;
      links.forEach((a, i) => {
        if (i === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
        a.classList.toggle('past', i < now);
      });
    };
    let observer;
    let previousInset;
    function observeSteps() {
      const stickyTop = parseFloat(getComputedStyle(nav).top) || 0;
      const inset = Math.ceil(stickyTop + nav.offsetHeight + 16);
      if (inset === previousInset) return;
      previousInset = inset;
      if (observer) observer.disconnect();
      inView.clear();
      observer = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) inView.add(en.target); else inView.delete(en.target); });
        mark();
      }, { rootMargin: '-' + inset + 'px 0px -25% 0px' });
      steps.filter(Boolean).forEach((s) => observer.observe(s));
    }
    observeSteps();
    window.addEventListener('resize', observeSteps);
  }

  function initChapterMenu(menu) {
    const summary = menu.querySelector('summary');
    document.addEventListener('click', (event) => {
      if (!menu.open) return;
      const link = event.target.closest('.chapter-links a');
      if (link || !menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        summary.focus();
      }
    });
  }

  // Reference sections start closed on a phone, open everywhere else. A link into one opens it.
  function initFolds() {
    const folds = Array.from(document.querySelectorAll('details.fold'));
    if (!folds.length) return;
    const small = window.matchMedia('(max-width: 720px)');
    const openFor = (hash) => {
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!target) return;
      const fold = target.querySelector(':scope > details.fold') || target.closest('details.fold');
      if (fold) fold.open = true;
    };
    if (small.matches) folds.forEach((d) => { d.open = false; });
    small.addEventListener('change', (e) => { if (!e.matches) folds.forEach((d) => { d.open = true; }); });
    openFor(location.hash);
    window.addEventListener('hashchange', () => openFor(location.hash));
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (a) openFor(a.getAttribute('href'));
    });
  }

  window.FlareGuide = { addCopy, copyText };
  document.querySelectorAll('[data-copy]').forEach(addCopy);
  document.querySelectorAll('.ready[id]').forEach(initChecklist);
  document.querySelectorAll('.stepbar').forEach(initStepbar);
  document.querySelectorAll('.chapter-menu').forEach(initChapterMenu);
  initFolds();
  initZoom();
})();
