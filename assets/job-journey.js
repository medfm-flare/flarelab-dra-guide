// Enhance the five linked stages in place. With scripts off each remains a readable figure.
(() => {
  const journey = document.querySelector('#overview .job-journey');
  if (!journey) return;
  const route = journey.querySelector('.journey-route');
  const stops = [...route.querySelectorAll('a')];
  const panels = stops.map(link => document.getElementById(link.hash.slice(1)));
  if (!stops.length || panels.some(panel => !panel)) return;

  route.setAttribute('role', 'tablist');
  route.setAttribute('aria-label', 'Job path stages');
  for (const [index, stop] of stops.entries()) {
    stop.setAttribute('role', 'tab');
    stop.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', stop.id);
    panels[index].tabIndex = 0;
  }
  journey.classList.add('journey-enhanced');

  function activate(index) {
    for (const [i, stop] of stops.entries()) {
      stop.setAttribute('aria-selected', String(i === index));
      stop.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    }
  }
  function followFragment() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (index >= 0 || location.hash === '#overview') activate(Math.max(0, index));
  }
  function choose(index) {
    activate(index);
    const fragment = '#' + panels[index].id;
    if (location.hash !== fragment) {
      try { history.replaceState(history.state, '', fragment); } catch { /* Reading works in restricted file viewers. */ }
    }
  }
  for (const [index, stop] of stops.entries()) {
    stop.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(index);
    });
    stop.addEventListener('keydown', event => {
      const next = {
        ArrowLeft: (index + stops.length - 1) % stops.length,
        ArrowRight: (index + 1) % stops.length,
        Home: 0, End: stops.length - 1, ' ': index
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      choose(next);
      stops[next].focus();
    });
  }
  activate(0);
  followFragment();
  window.addEventListener('hashchange', followFragment);
  window.addEventListener('pageshow', followFragment);
})();
