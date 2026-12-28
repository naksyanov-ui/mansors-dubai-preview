(() => {
  const en = document.documentElement.lang === 'en';
  const photoBase = en ? '../../accounting/' : '';
  const hero = document.querySelector('.account-hero');
  const header = document.querySelector('.corporate-header');
  const picker = document.querySelector('.account-backgrounds');
  const tones = picker.querySelectorAll('[data-tone]');
  const select = picker.querySelector('select');
  const scene = hero.querySelector('.account-scene img');
  const replay = picker.querySelector('.background-replay');
  const params = new URL(location.href).searchParams;
  const initial = params.get('hero');
  const chosen = initial === 'red' ? params.get('shot') : initial;
  // Older preview links used short names. New links use the number on the panel.
  const photos = [...select.options];
  const saved = photos.find(option => option.value === chosen || option.text === chosen);
  if (saved) select.value = saved.value;
  let photoTone = params.get('tone') === 'photo' || initial === 'photo' ? 'photo' : 'wine';

  const toggle = picker.querySelector('.background-toggle');
  const controls = picker.querySelector('#background-options');
  toggle.addEventListener('click', () => {
    controls.hidden = !controls.hidden;
    toggle.setAttribute('aria-expanded', String(!controls.hidden));
    toggle.title = en ? (controls.hidden ? 'Show panel' : 'Collapse panel') : controls.hidden ? 'Показать панель' : 'Свернуть панель';
    window.scrollTo({top:0,behavior:'instant'});
  });

  const numbers = document.createElement('div');
  numbers.className = 'background-numbers';
  const choices = photos.map(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option.text;
    button.addEventListener('click', () => {
      select.value = option.value;
      compare(photoTone);
    });
    numbers.append(button);
    return button;
  });
  select.before(numbers);

  function setBackground(tone) {
    photoTone = tone;
    document.documentElement.toggleAttribute('data-account-photo', tone === 'photo');
    const id = select.selectedOptions[0].dataset.id;
    if (hero.dataset.shot !== select.value) {
      scene.sizes = '100vw';
      scene.srcset = `${photoBase}pexels-${id}-1000.webp 1000w, ${photoBase}pexels-${id}-2240.webp 2240w`;
      scene.src = `${photoBase}pexels-${id}-2240.webp`;
      hero.dataset.shot = select.value;
    }
    hero.classList.toggle('soft-light', tone === 'wine' && select.selectedOptions[0].hasAttribute('data-soft'));
    hero.classList.toggle('window-view', select.selectedOptions[0].hasAttribute('data-window'));
    hero.dataset.background = tone;
    choices.forEach((button,index) => {
      button.setAttribute('aria-pressed', String(select.selectedIndex === index));
    });
    for (const button of tones) {
      button.setAttribute('aria-pressed', String(button.dataset.tone === tone));
    }
    updateOnScroll();
  }

  function compare(tone) {
    window.scrollTo({top:0,behavior:'instant'});
    setBackground(tone);
    const url = new URL(location.href);
    const number = select.selectedOptions[0].text;
    url.searchParams.set('hero', number);
    url.searchParams.delete('shot');
    url.searchParams.set('tone', photoTone);
    url.hash = 'top';
    if (location.protocol !== 'file:') history.replaceState(history.state, '', url);
    picker.dispatchEvent(new CustomEvent('backgroundchange', {detail: url}));
  }
  for (const button of tones) {
    button.addEventListener('click', () => compare(button.dataset.tone));
  }
  select.addEventListener('change', () => compare(photoTone));
  for (const button of picker.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => {
      select.selectedIndex = (select.selectedIndex + Number(button.dataset.step) + select.length) % select.length;
      compare(photoTone);
    });
  }
  replay.addEventListener('click', () => {
    window.scrollTo({top:0,behavior:'instant'});
    playIntro(true).catch(dismissIntro);
  });
  picker.classList.toggle('backgrounds-client', params.get('review') !== '1');
  picker.hidden = params.get('backgrounds') === '0';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  let frame = 0;

  function updateOnScroll() {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    const leavingHero = bounds.top < -12;
    header.classList.toggle('motion-header-filled', leavingHero);
    if (!reducedMotion.matches && !root.dataset.heroLoad) {
      const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
      hero.style.setProperty('--progress', progress);
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateOnScroll);
  }

  function resetPointer() {
    hero.style.removeProperty('--mx');
    hero.style.removeProperty('--my');
  }

  addEventListener('scroll', scheduleUpdate, {passive:true});
  addEventListener('resize', scheduleUpdate);
  hero.addEventListener('pointerleave', resetPointer);
  hero.addEventListener('pointermove', event => {
    if (reducedMotion.matches || root.dataset.heroLoad || !finePointer.matches || event.pointerType === 'touch') return;
    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', (event.clientX - bounds.left) / bounds.width - .5);
    hero.style.setProperty('--my', (event.clientY - bounds.top) / bounds.height - .5);
  });

  const root = document.documentElement;
  const loader = document.querySelector('.hero-loader');
  let uncover;
  let release;
  let run = 0;

  function dismissIntro() {
    run++;
    clearTimeout(release);
    uncover?.cancel();
    uncover = null;
    delete root.dataset.heroLoad;
  }

  async function playIntro(isReplay = false) {
    dismissIntro();
    if (reducedMotion.matches) return;
    const current = run;
    hero.classList.remove('running');
    resetPointer();
    hero.style.removeProperty('--progress');
    root.dataset.heroLoad = 'pending';

    // Only replay deliberately holds the logo. A normal visit follows real readiness.
    const remaining = isReplay ? 12000 : Math.max(0, window.accountLoadDeadline - performance.now());
    const timeout = new Promise(resolve => { release = setTimeout(resolve, remaining); });
    const ready = Promise.allSettled([
      scene.decode(),
      document.fonts.load('400 64px Literata', en ? 'Accounting' : 'Бухгалтерия'),
      document.fonts.load('400 18px "Roboto Variable"', en ? 'Packages VAT' : 'Пакеты VAT'),
      document.readyState === 'loading'
        ? new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}))
        : null,
      isReplay ? new Promise(resolve => setTimeout(resolve, 480)) : null
    ]);
    await Promise.race([ready, timeout]);
    if (current !== run) return;
    clearTimeout(release);
    if (scrollY > 20) return dismissIntro();

    // Uncover only the part of the viewport below the hero, including in review mode.
    root.dataset.heroLoad = 'opening';
    const gap = loader.getBoundingClientRect().bottom - hero.getBoundingClientRect().bottom;
    if (gap > 0 && loader.animate) {
      uncover = loader.animate([
        {clipPath:'inset(0 0 0px 0)'},
        {clipPath:`inset(0 0 ${gap}px 0)`}
      ], {duration:560,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
      await uncover.finished.catch(() => {});
    }
    if (current !== run) return;
    dismissIntro();
    hero.classList.add('running');
    updateOnScroll();
  }
  addEventListener('pagehide', dismissIntro);
  addEventListener('hashchange', dismissIntro);
  addEventListener('keydown', event => {
    if (root.dataset.heroLoad && (event.key === 'Escape' || event.key === 'Tab')) dismissIntro();
  });
  reducedMotion.addEventListener('change', event => {
    dismissIntro();
    if (!event.matches) { hero.classList.add('running'); updateOnScroll(); return; }
    hero.classList.remove('running');
    resetPointer();
    hero.style.removeProperty('--progress');
  });

  scene.addEventListener('error', () => { scene.style.visibility = 'hidden'; });
  scene.addEventListener('load', () => { scene.style.removeProperty('visibility'); });
  setBackground(photoTone);
  clearTimeout(window.accountLoadGuard);
  if (root.dataset.heroLoad === 'pending') playIntro().catch(dismissIntro);
  else if (!reducedMotion.matches && !location.hash) hero.classList.add('running');
})();
