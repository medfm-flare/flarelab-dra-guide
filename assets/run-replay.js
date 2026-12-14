// This is a local replay. Applying a step only changes the displayed evidence.
(() => {
  const demo = document.getElementById('demo');
  if (!demo) return;
  const pages = [...demo.querySelectorAll('.lesson-page')];
  const stateLabel = [
    ['Laptop session', 'Connected to Fir'],
    ['Account unknown', 'Account matched'],
    ['Queue unchecked', 'Queue inspected'],
    ['No script yet', 'Files ready'],
    ['Ready to submit', 'Job ID · <job-B>'],
    ['Job ID · <job-B>', 'Job ID · <job-B>'],
    ['Job ID · <job-B>', 'Job ID · <job-B>']
  ];
  const memory = new Map();

  function render(page, index, after, announce) {
    const scene = page.querySelector('.run-scene');
    const button = page.querySelector('.run-action');
    const next = page.querySelector('.run-advance');
    scene.dataset.phase = after ? 'after' : 'before';
    scene.querySelectorAll('[data-view]').forEach(view => { view.hidden = view.dataset.view !== scene.dataset.phase; });
    page.querySelector('[data-tracking]').textContent = stateLabel[index][Number(after)];
    button.firstChild.textContent = after ? 'Show before ' : button.dataset.action + ' ';
    button.lastElementChild.textContent = after ? '↶' : '→';
    next.hidden = !after;
    if (announce) {
      const caption = scene.querySelector('[data-view="' + scene.dataset.phase + '"] .run-caption');
      page.querySelector('.run-message').textContent = caption.textContent.trim();
    }
  }

  for (const [index, page] of pages.entries()) {
    const scene = page.querySelector('.run-scene');
    if (!scene) continue;
    const bar = page.querySelector('.run-controls');
    const button = bar.querySelector('.run-action');
    const next = page.querySelector('.lesson-pager .lesson-next');
    scene.id = page.id + '-change';
    button.setAttribute('aria-controls', scene.id);
    button.dataset.action = button.firstChild.textContent.trim();
    next.setAttribute('aria-label', next.textContent.trim());
    const nextLabel = document.createElement('span');
    nextLabel.className = 'run-next-label';
    nextLabel.textContent = next.firstChild.textContent.trim();
    next.firstChild.replaceWith(nextLabel);
    const shortLabel = document.createElement('span');
    shortLabel.className = 'run-next-short';
    shortLabel.textContent = index === pages.length - 1 ? 'Next run' : 'Next';
    shortLabel.setAttribute('aria-hidden', 'true');
    next.prepend(shortLabel);
    next.classList.add('run-advance');
    bar.append(next);
    scene.before(bar);
    bar.hidden = false;
    button.addEventListener('click', () => {
      const after = scene.dataset.phase !== 'after';
      memory.set(page.id, after);
      history.replaceState({...history.state, firStep: page.id, firAfter: after}, '');
      render(page, index, after, true);
    });
    render(page, index, false, false);
  }
  function restore() {
    const target = document.getElementById(location.hash.slice(1));
    if (target && !demo.contains(target)) return;
    const page = target?.closest('.lesson-page') || pages[0];
    const index = pages.indexOf(page);
    if (index < 0 || !page.querySelector('.run-scene')) return;
    const recorded = history.state?.firStep === page.id ? history.state.firAfter : memory.get(page.id);
    render(page, index, Boolean(recorded), false);
  }
  demo.classList.add('run-enhanced');
  window.addEventListener('hashchange', restore);
  window.addEventListener('pageshow', restore);
  restore();
})();
