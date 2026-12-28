(() => {
  const url = new URL(location.href);
  const names = [
    'Карточки', 'Цена', 'Строки', 'Графит',
    'Линия', 'Центр', 'Серебро', 'Обложка',
    'Название', 'Стоимость', 'Активность', 'Услуги',
    'Цена на кнопке', 'Единый блок', 'Цена сверху', 'Сравнение',
    'Строки с ценой', 'Цена и условия', 'Графитовые карточки'
  ];
  const en = document.documentElement.lang === 'en';
  const review = !en && (document.body.hasAttribute('data-review') || url.searchParams.get('review') === '1');
  const reviewOptions = [
    [13, 'Бордовый'], [19, 'Графит'], [17, 'Строки']
  ];
  const options = review ? reviewOptions : names.map((name, i) => [i + 1, name]).filter(([id]) => id !== 15 && id !== 18);
  const requested = en ? 0 : Number(url.searchParams.get('plans'));
  const initial = options.some(([id]) => id === requested) ? requested : 19;

  const section = document.querySelector('#packages');
  const plans = section.querySelector('.plans');
  const picker = document.createElement('nav');
  picker.className = review ? 'plan-picker plan-picker--review' : 'plan-picker';
  picker.setAttribute('aria-label', en ? 'Package layout' : 'Оформление пакетов');

  const cards = Array.from(plans.querySelectorAll('.plan'), card => {
    const heading = card.querySelector('h3');
    const description = card.querySelector('p');
    const action = card.querySelector('[data-package]');
    const name = action.dataset.package;
    const text = description.textContent;
    const condition = text.replace(/^Для\s+компаний\s+(?:с\s+количеством\s+)?/u, '').replace(/\.$/, '');
    return {
      heading, description, name, text,
      action, price: card.querySelector('.price').textContent,
      label: action.textContent, ariaLabel: action.getAttribute('aria-label'),
      fullName: heading.textContent,
      activity: condition[0].toUpperCase() + condition.slice(1)
    };
  });

  function show(number, updateUrl = true) {
    section.dataset.plans = number;
    section.classList.toggle('classic-plans', number >= 5 && number <= 8);
    section.classList.toggle('compare-plans', number >= 9);
    const priceButton = reviewOptions.some(([id]) => id === number);
    section.classList.toggle('price-plans', priceButton);
    for (const card of cards) {
      card.heading.textContent = number === 9 || number >= 12 ? card.name : card.fullName;
      card.description.textContent = number === 11 ? card.activity : card.text;
      card.action.textContent = priceButton ? card.price : card.label;
      card.action.setAttribute('aria-label', priceButton ? card.price + ' — ' + card.ariaLabel : card.ariaLabel);
    }
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(number === options[index][0]));
    });
    if (!updateUrl) return;
    const activeUrl = new URL(location.href);
    activeUrl.searchParams.set('plans', number);
    if (!document.body.hasAttribute('data-review')) activeUrl.hash = 'packages';
    history.replaceState(null, '', activeUrl);
  }

  const buttons = options.map(([id, name], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const label = String(index + 1).padStart(2, '0');
    button.textContent = review ? label + ' · ' + name : label;
    button.title = name;
    button.setAttribute('aria-label', label + ' · ' + name);
    button.onclick = () => show(id);
    picker.append(button);
    return button;
  });
  if (review) plans.before(picker);
  show(initial, false);
})();
