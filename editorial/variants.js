// Shared local review mode. Query parameters work with or without the control strips.
(() => {
  const root = document.body;
  const initial = new URL(location.href);
  const lang = document.documentElement.lang;
  const en = lang === 'en';
  const review = initial.searchParams.get('review');
  const compare = review === '1';
  const groups = new Map();
  const strips = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const defaults = en ? {} : {feature:2, clock:3, markers:2, navmark:2};
  if (window.meydanLayouts) defaults.palette = 2;
  if (!en && root.classList.contains('page-blog')) defaults.cards = 4;
  if (!en && root.classList.contains('page-article')) { defaults.placement = 2; defaults.digits = 3; }
  const locked = {sequence:1, request:2, placement:2, digits:3, form:1};
  if (!en) Object.assign(locked, {guide:2, cards:root.classList.contains('page-blog') ? 4 : 1, images:1, motion:1, markers:2, clock:3, intro:1});
  const settings = [
    ...(window.meydanLayouts || []),
    ...(!en ? [['.corporate-header','navmark','Активная страница','Линия ниже|Точка']] : []),
    ['#intro','intro','Обложка','Текст|Фон|Кадр справа','Opening','Text|Backdrop|Side photo'],
    ['#intro','photo','Фотография','Колонны|Панорама|Закат','Image','Columns|Skyline|Dusk'],
    ...(en ? [['#topics','nav','Topics','Line|Tabs']] : []),
    ...(!en ? [
      ['#guide','feature','Главный гид',{1:'Рядом с фото',2:'На фото',3:'По центру',5:'Постер'}],
      ['.accounting #packages','request','Кнопка заявки','После выбора|Постоянно']
    ] : []),
    ['#guide','guide','Кнопка','Заливка|Контур','Button','Solid|Outline'],
    ['.guide-head','clock','Время чтения','С часами|Текст|С линией','Reading time','Clock|Text'],
    ['#summary, .guide-body > ul:first-of-type','markers','Списки','Точки|Штрихи|Номера','Lists','Dots|Dashes|Numbers'],
    ...(en ? [['#consult','cta','Consultation','Burgundy|Paper|Photo']] : []),
    ['#feed, #related','cards','Превью','Сетка|Карточки|Строки|Разная сетка|Разные строки|Колонка новостей|Разворот|Обложка|Оглавление','Previews','Grid|Cards|Rows'],
    ...(!en ? [
      ['#feed, #related','images','Фото','У всех|У части'],
      ['#feed, #related','motion','Наведение','Приближение|Смена тона']
    ] : []),
    ['.accounting #resources','trust','Логотипы','Ресурсы со ссылками|Как в прототипе','Logos','Linked resources|As in the prototype'],
    ...(!window.meydanLayouts ? [['#contact','form','Заявка','Исходная|Компактная','Form','Original|Compact']] : []),
    ...(!en ? [
      ['#contact','placement','Шаги','Исходные|Внизу','Steps','Original|At the bottom']
    ] : []),
    ...(!en ? [
      ['.page-article #contact','digits','Оформление','Цифры|С чертой|Колонки|Штрихи'],
      ['.accounting #contact','sequence','Оформление','Исходное|Колонки|Дорожка|Линейки|Надстрочные']
    ] : [])
  ];
  const cover = document.querySelector('.guide-photo img');
  const originalCover = cover && {src:cover.src, set:cover.srcset};
  const studio = new URL('../studio/', document.currentScript.src);
  function apply(key,value) {
    if (key === 'trust') {
      document.querySelector('#trust-title').textContent = en
        ? (value === '2' ? 'Trusted and recognised' : 'Useful resources')
        : (value === '2' ? 'Нам доверяют и нас признают' : 'Полезные ресурсы');
      for (const a of document.querySelectorAll('#resources .resources a')) {
        if (!a.dataset.destination) a.dataset.destination = a.getAttribute('href');
        if (value === '2') a.removeAttribute('href');
        else a.href = a.dataset.destination;
      }
    }
    if (key === 'shot' && cover) {
      if (value === '1') {
        cover.srcset = originalCover.set;
        cover.src = originalCover.src;
      } else {
        cover.removeAttribute('srcset');
        cover.src = new URL(value === '2' ? 'office.webp' : 'dusk.jpg', studio).href;
      }
    }
    root.dataset[key] = value;
    if (key === 'official') window.setMeydanSource?.(value);
    if (key === 'request') root.dispatchEvent(new Event('requestmodechange'));
    if (key === 'guide' || key === 'more') {
      const button = document.querySelector(key === 'guide' ? '.cover-byline>span:first-child' : '.related-label a');
      for (const cls of ['action','action--link']) button.classList.toggle(cls,value === '2');
    }
    if (key === 'about' || key === 'features') {
      document.getElementById(key).dataset.layout = value;
      if (key === 'features') window.setMeydanFeatures?.(value);
    }
    for (const button of groups.get(key) || []) button.setAttribute('aria-pressed', String(button.value === value));
  }
  function save(key,value,id) {
    const url = new URL(location.href);
    url.searchParams.set(key,value);
    if (id) url.hash = id;
    if (location.protocol !== 'file:') history.replaceState(history.state,'',url);
    syncLinks();
  }
  document.querySelector('.account-backgrounds')?.addEventListener('backgroundchange', e => syncLinks(e.detail));
  function syncLinks(url = new URL(location.href)) {
    for (const a of document.querySelectorAll('a[hreflang]')) {
      const target = new URL(a.href);
      if (target.origin !== url.origin) continue;
      target.search = url.search;
      if (a.hreflang !== lang) target.searchParams.delete('q');
      a.href = target.href;
    }
    if (!url.searchParams.has('review')) return;
    for (const a of document.querySelectorAll('.journal-card h3 a,.cover-story h2 a,.related-label a,.guide-trail a')) {
      const target = new URL(a.href);
      const sameSection = new URL('.',target).href === new URL('.',url).href;
      const contact = sameSection || en ? ['form','placement','digits'] : [];
      for (const name of ['review',...contact]) {
        if (url.searchParams.has(name)) target.searchParams.set(name,url.searchParams.get(name));
      }
      a.href = target.href;
    }
  }
  if (document.querySelector('#related')) { apply('more', '2'); apply('hover', '1'); }
  for (const [selector,key,label,choices,enLabel,enChoices] of settings) {
    const section = document.querySelector(selector);
    if (!section) continue;
    if (key in locked) { apply(key,String(locked[key])); continue; }
    const title = en && enLabel || label;
    const options = en && enChoices || choices;
    const entries = typeof options === 'string'
      ? options.split('|').map((name,i) => [String(i+1),name])
      : Object.entries(options);
    const selected = initial.searchParams.get(key);
    const allowed = entries.filter(([id]) => key !== 'cards' || id !== '2');
    const current = allowed.some(([id]) => id === selected) ? selected : String(defaults[key] ?? allowed[0][0]);
    if (!groups.has(key)) groups.set(key,[]);
    apply(key,current);
    if (!compare || allowed.length < 2) continue;
    if (!strips.has(section)) {
      const strip = document.createElement('div');
      strip.className = 'review-strip';
      strip.dataset.for = section.id || key;
      section.before(strip);
      strips.set(section,strip);
    }
    const strip = strips.get(section);
    const group = document.createElement('div');
    group.dataset.option = key;
    group.setAttribute('role','group');
    group.setAttribute('aria-label',title);
    const caption = document.createElement('span');
    caption.textContent = title;
    group.append(caption);
    allowed.forEach(([id,name]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.value = id;
      b.textContent = name;
      b.title = title + ' · ' + name;
      b.setAttribute('aria-pressed',String(b.value === current));
      b.addEventListener('click',() => {
        if (root.dataset[key] === b.value) return;
        const top = strip.getBoundingClientRect().top;
        apply(key,b.value);
        save(key,b.value,section.id || 'top');
        const shift = strip.getBoundingClientRect().top - top;
        if (Math.abs(shift) > 1) window.scrollBy({top:shift,behavior:'instant'});
        if (!reduced.matches && key !== 'hover') section.animate([{opacity:.68},{opacity:1}],{duration:260});
      });
      groups.get(key).push(b);
      group.append(b);
    });
    strip.append(group);
  }
  syncLinks();
  if (!compare || !strips.size) return;
  root.classList.add('review-active');
  // Anchor destinations need room for their own controls. The sticky header
  // already contributes scroll-padding on the root element.
  const fitStrip = strip => {
    const h = strip.offsetHeight + parseFloat(getComputedStyle(strip).marginBottom);
    strip.nextElementSibling.style.setProperty('--review-offset', Math.ceil(h + 6) + 'px');
  };
  const resize = new ResizeObserver(entries => entries.forEach(e => fitStrip(e.target)));
  for (const strip of strips.values()) {
    fitStrip(strip);
    resize.observe(strip);
  }
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'review-toggle';
  function updateLabel(on) {
    toggle.textContent = en ? (on?'Hide controls':'Show controls') : (on?'Скрыть варианты':'Показать варианты');
    toggle.setAttribute('aria-expanded',String(on));
  }
  updateLabel(true);
  toggle.addEventListener('click', () => {
    const target = [...strips.keys()].find(el => el.getBoundingClientRect().bottom > innerHeight * .25 && el.offsetHeight);
    const y = target?.getBoundingClientRect().top;
    const off = root.classList.toggle('review-hidden');
    updateLabel(!off);
    save('review',off?'0':'1');
    if (target && scrollY > 0) window.scrollBy({top:target.getBoundingClientRect().top-y,behavior:'instant'});
  });
  root.append(toggle);
  if (window.meydanLayouts) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      root.classList.toggle('mf-comparing',visible.size > 0);
    });
    for (const id of ['about','features']) observer.observe(document.getElementById(id));
  }
})();
