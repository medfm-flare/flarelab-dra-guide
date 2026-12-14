// Keep the document's fragment URLs usable as links into individual tasks.
(() => {
  const manual = document.querySelector('main.manual');
  const cover = document.getElementById('cover');
  const workbench = document.getElementById('workbench');
  const topics = document.getElementById('topics');
  const back = manual.querySelector('.reader-return');
  const chapters = [...manual.querySelectorAll(':scope > .guide-section')];
  const menu = document.querySelector('.chapter-links');
  const groups = [...topics.querySelectorAll('.topic-group')];
  const entries = [];
  for (const group of groups) {
    const heading = group.querySelector('h3').textContent;
    const menuGroup = document.createElement('div');
    menuGroup.className = 'menu-group';
    const groupName = document.createElement('strong');
    groupName.textContent = heading;
    menuGroup.append(groupName);
    for (const row of group.querySelectorAll(':scope > :is(ol, ul) > li')) {
      const link = row.querySelector('a');
      const target = document.getElementById(link.hash.slice(1));
      if (!target) continue;
      const label = link.getAttribute('aria-label') || link.firstChild.textContent.trim();
      const entry = {group, link, target, label, words: row.dataset.terms || '', chapter: !row.hasAttribute('data-lookup')};
      entries.push(entry);
      if (!entry.chapter) continue;
      const menuLink = document.createElement('a');
      menuLink.href = link.hash;
      menuLink.textContent = label;
      menuGroup.append(menuLink);
    }
    menu.append(menuGroup);
  }
  const menuLinks = [...menu.querySelectorAll('a')];
  const pageTitle = document.title;
  // Keep chapter and step headings under their guide when the cover is hidden.
  const guideTitle = document.createElement('h1');
  guideTitle.className = 'vh';
  guideTitle.textContent = 'Fir HPC guide';
  manual.prepend(guideTitle);
  let activeChapter;
  let positionFrame;

  const search = topics.querySelector('.topic-search');
  if (search) {
    const input = search.querySelector('input');
    const quickSearch = document.querySelector('.mast-index');
    quickSearch.href = '#' + input.id;
    quickSearch.textContent = 'Search';
    const status = topics.querySelector('.search-result');
    const results = topics.querySelector('.topic-matches');
    const catalog = topics.querySelector('.topic-groups');
    const ignore = new Set('a an are at can did do does for how i in is me my of on or the to what whats where which why with your'.split(' '));
    const normalize = value => value.toLowerCase()
      .replace(/\b(gpu|cpu|job|account|size)s\b/g, '$1')
      .replace(/\b(failed|failing|failures?)\b/g, 'fail')
      .replace(/[^a-z0-9]+/g, ' ').trim();
    const index = entries.map(entry => {
      const title = normalize(entry.label);
      const keywords = normalize(entry.words);
      // Keep narrow destinations ahead of incidental mentions in long transcripts.
      const commands = normalize([...entry.target.querySelectorAll('.cmd,h3,summary')].map(el => el.textContent).join(' '));
      return {...entry, title, keywords, commands};
    });
    function filterTopics() {
      const query = normalize(input.value);
      const terms = query.split(' ').filter(word => word && !ignore.has(word));
      const searching = terms.length > 0;
      results.replaceChildren();
      catalog.hidden = searching;
      results.hidden = !searching;
      status.textContent = '';
      if (!searching) return;
      const ranked = [];
      for (const item of index) {
        const source = item.title + ' ' + item.keywords;
        // Use complete words so a short command like "sh" cannot match "share".
        const direct = new Set(source.split(' '));
        const fallback = new Set(item.commands.split(' '));
        if (!terms.every(term => direct.has(term) || fallback.has(term))) continue;
        let score = terms.reduce((total, term) => total + (direct.has(term) ? 5 : 0), 0);
        if (terms.every(term => direct.has(term))) score += 20;
        if (item.title.includes(query)) score += 12;
        if (item.keywords.includes(query)) score += 7;
        if (!item.chapter && terms.length > 1 && terms.every(term => direct.has(term))) score += 3;
        ranked.push({item, score});
      }
      ranked.sort((a,b) => b.score - a.score);
      const strong = ranked.filter(hit => hit.score >= 20);
      const hits = strong.length ? strong : ranked;
      for (const {item} of hits) {
        const line = document.createElement('li');
        const resultLink = document.createElement('a');
        resultLink.href = item.link.hash;
        resultLink.textContent = item.label;
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        resultLink.append(arrow);
        line.append(resultLink);
        results.append(line);
      }
      status.textContent = hits.length
        ? hits.length + (hits.length === 1 ? ' matching topic' : ' matching topics')
        : 'No matching topics. Try a command, a cluster name or a shorter search.';
    }
    window.addEventListener('hashchange', () => {
      if (groups.some(group => '#' + group.id === location.hash)) {
        input.value = '';
        filterTopics();
      }
    });
    input.addEventListener('input', filterTopics);
    window.addEventListener('pageshow', filterTopics);
    search.hidden = false;
  }

  function fragmentTarget() {
    try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); }
    catch { return null; }
  }

  function focusContent(element) {
    if (!element.matches('a, button, input, summary, [tabindex]')) element.tabIndex = -1;
    element.focus({preventScroll: true});
  }

  function render(moveFocus, restoreScroll = true) {
    const target = fragmentTarget();
    activeChapter = target?.closest('main > .guide-section');
    const directory = target === manual || (target && topics.contains(target));
    chapters.forEach(chapter => { chapter.hidden = chapter !== activeChapter; });
    cover.hidden = Boolean(activeChapter || directory);
    workbench.hidden = cover.hidden;
    guideTitle.hidden = !cover.hidden;
    topics.hidden = Boolean(activeChapter);
    back.hidden = !activeChapter;
    document.body.classList.toggle('reading', Boolean(activeChapter));
    const heading = activeChapter?.querySelector('h2');
    const homeHeading = directory ? topics.querySelector('h2') : cover.querySelector('h1');
    const locationTitle = heading || (directory && homeHeading);
    document.title = locationTitle ? locationTitle.textContent.trim() + ' · ' + pageTitle : pageTitle;
    const pageEntry = entries.find(entry => entry.target === activeChapter);
    if (pageEntry) {
      const groupLink = back.querySelector('.reader-group');
      groupLink.href = '#' + pageEntry.group.id;
      groupLink.textContent = pageEntry.group.querySelector('h3').textContent;
      const course = entries.filter(entry => entry.group === pageEntry.group && entry.chapter);
      back.querySelector('.course-position').textContent = pageEntry.group.id === 'first-job-topics'
        ? (course.indexOf(pageEntry) + 1) + ' of ' + course.length : '';
    }
    const currentTopic = activeChapter ? '#' + activeChapter.id : directory ? '#topics' : workbench.contains(target) ? '#workbench' : '';
    menuLinks.forEach(link => {
      if (link.hash === currentTopic) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    // An old bookmark may land inside a terminal transcript or folded reference.
    for (let ancestor = target; ancestor && ancestor !== manual; ancestor = ancestor.parentElement) {
      if (ancestor.matches('details')) ancestor.open = true;
    }
    cancelAnimationFrame(positionFrame);
    positionFrame = requestAnimationFrame(() => {
      const restoredY = history.state?.guideReaderY;
      if (restoreScroll && Number.isFinite(restoredY)) {
        window.scrollTo(0, restoredY);
        if (moveFocus) focusContent(heading || homeHeading);
      } else if ((activeChapter && target === activeChapter) || target === topics || target === manual) {
        window.scrollTo(0, 0);
        if (moveFocus) focusContent(heading || homeHeading);
      } else if (target && target !== cover) {
        const place = target === manual ? topics : target;
        place.scrollIntoView({block: 'start'});
        if (moveFocus) focusContent(place);
      } else if (moveFocus) {
        window.scrollTo(0, 0);
        focusContent(cover.querySelector('h1'));
      }
    });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.classList.contains('skip-guide')) {
      event.preventDefault();
      const destination = activeChapter?.querySelector('h2') || (workbench.hidden ? topics : workbench).querySelector('h2');
      destination.scrollIntoView();
      focusContent(destination);
    } else if (link.hash === location.hash) {
      render(true, false);
    } else {
      history.replaceState({...history.state, guideReaderY: window.scrollY}, '');
    }
  });

  window.addEventListener('hashchange', () => render(true));
  window.addEventListener('pageshow', event => { if (event.persisted) render(false); });
  render(false);
})();
