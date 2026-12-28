(() => {
  const header = document.querySelector('.corporate-header');
  const toggle = header.querySelector('.menu-toggle');
  const closeMenu = () => toggle.setAttribute('aria-expanded','false');
  toggle.addEventListener('click', event => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    if (open && event.detail === 0) header.querySelector('#primary-nav a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) closeMenu();
  });
  header.addEventListener('focusout', e => {
    if (!header.contains(e.relatedTarget)) closeMenu();
  });
  header.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded')==='true') {
      closeMenu();
      toggle.focus();
    }
  });
  const zone = document.querySelector('.zone-hero');
  if (zone) {
    const paint = () => header.classList.toggle('over-photo', window.scrollY < 24);
    paint();
    window.addEventListener('scroll', paint, {passive:true});
  }

  const toc = [...document.querySelectorAll('.toc a')];
  if (toc.length) {
    const headings = toc.map(a => document.querySelector(a.hash));
    function outline() {
      const line = header.offsetHeight + innerHeight * .25;
      const active = headings.filter(h => h.getBoundingClientRect().top <= line).pop();
      toc.forEach((link,i) => {
        if (headings[i] === active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', outline, {passive:true});
    window.addEventListener('resize', outline);
    outline();
  }

  const form = document.querySelector('.journal-search');
  if (!form) return;
  const field = form.elements.q;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-topic]')];
  const feed = document.querySelector('.feed');
  const heading = document.querySelector('#feed-title');
  const initialHeading = heading.textContent;
  const en = document.documentElement.lang === 'en';
  const more = document.querySelector('.journal-more');
  const empty = document.querySelector('.no-results');
  const count = document.querySelector('#result-count');
  const normalize = value => value.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ').trim();
  const url = new URL(location.href);
  let topic = filters.find(b => b.dataset.filter === url.searchParams.get('topic'))?.dataset.filter || 'all';
  field.value = url.searchParams.get('q') || '';
  const languageLinks = document.querySelectorAll('a[hreflang]');
  const searchIndex = new Map(cards.map(card => [card, normalize(card.textContent+' '+(card.dataset.search || ''))]));
  const pageSize = 6;
  const page = Number(url.searchParams.get('page'));
  let limit = Number.isInteger(page) && page > 0 && page <= Math.ceil(cards.length/pageSize) ? pageSize*page : pageSize;

  function render() {
    url.href = location.href;
    const query = normalize(field.value);
    const terms = query.split(' ');
    const results = cards.filter(card => {
      const inTopic = topic === 'all' ? card.dataset.topic !== 'cases' || !!query : card.dataset.topic === topic;
      return inTopic && terms.every(word => searchIndex.get(card).includes(word));
    });
    const list = results.filter(c => c.classList.contains('journal-card'));
    const visible = new Set(list.slice(0,limit));
    for (const card of cards) {
      card.hidden = card.classList.contains('cover-story') ? !results.includes(card) : !visible.has(card);
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
    feed.hidden = !list.length;
    more.hidden = limit >= list.length;
    empty.hidden = results.length !== 0;
    count.textContent = (en ? 'Results: ' : 'Найдено материалов: ') + results.length;
    heading.textContent = query ? (en ? 'Search results' : 'Результаты поиска') :
      topic === 'all' ? initialHeading : filters.find(b => b.dataset.filter === topic).textContent;
    if (query) url.searchParams.set('q',field.value.trim());
    else url.searchParams.delete('q');
    if (topic !== 'all') url.searchParams.set('topic',topic);
    else url.searchParams.delete('topic');
    if (limit > pageSize) url.searchParams.set('page', String(limit/pageSize));
    else url.searchParams.delete('page');
    for (const link of languageLinks) {
      const target = new URL(link.href);
      target.search = url.search;
      if (link.hreflang !== document.documentElement.lang) target.searchParams.delete('q');
      link.href = target.href;
    }
    if (location.protocol !== 'file:') {
      url.hash = location.hash;
      history.replaceState(null,'',url);
    }
  }
  field.addEventListener('input', () => {limit=pageSize; render()});
  form.addEventListener('submit', e => {
    e.preventDefault();
    render();
    field.blur();
    document.querySelector('.topics').scrollIntoView({block:'start'});
  });
  filters.forEach(button => button.addEventListener('click',() => {
    topic=button.dataset.filter;
    limit=pageSize;
    render();
  }));
  more.addEventListener('click',() => {
    const previous = document.querySelectorAll('.journal-card:not([hidden])').length;
    limit+=pageSize;
    render();
    document.querySelectorAll('.journal-card:not([hidden]) h3 a')[previous]?.focus({preventScroll:true});
  });
  empty.querySelector('button').addEventListener('click',() => {
    topic='all';
    limit=pageSize;
    field.value='';
    render();
    field.focus();
  });
  render();
})();
