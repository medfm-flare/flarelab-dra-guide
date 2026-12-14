// Keep each tutorial addressable, including nested fragment links and browser history.
(() => {
  const readers = [...document.querySelectorAll('[data-walkthrough]')].map(section => {
    const pages = [...section.querySelectorAll('.lesson-page')];
    const outline = section.querySelector('.lesson-outline');
    const links = [...outline.querySelectorAll('a')];
    const label = document.createElement('label');
    label.className = 'lesson-step-choice';
    label.append('Jump to step');
    const picker = document.createElement('select');
    links.forEach((link, index) => {
      picker.add(new Option((index + 1) + ' · ' + link.lastElementChild.textContent, link.hash));
    });
    picker.addEventListener('change', () => { location.hash = picker.value; });
    label.append(picker);
    outline.append(label);
    outline.classList.add('has-chooser');
    return { section, pages, links, picker };
  });

  function sync() {
    const target = document.getElementById(location.hash.slice(1));
    for (const {section, pages, links, picker} of readers) {
      let page = target?.closest('.lesson-page');
      if (!page || !section.contains(page)) {
        // A checklist link can open from inside a step. Keep that step for the return trip.
        page = target && target !== section && section.contains(target)
          ? pages.find(item => !item.hidden) : pages[0];
      }
      if (!page) continue;
      for (const item of pages) item.hidden = item !== page;
      picker.value = '#' + page.id;
      for (const link of links) {
        if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      }
      if (target && section.contains(target)) {
        const disclosure = target.closest('details');
        if (disclosure) disclosure.open = true;
      }
    }
  }

  sync();
  window.addEventListener('hashchange', sync);
  window.addEventListener('pageshow', sync);
})();
