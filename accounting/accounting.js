const accountingEnglish = document.documentElement.lang === 'en';
const requestForm = document.querySelector('#full-request');
const choice = requestForm.querySelector('.choice');
const packageField = requestForm.elements.namedItem('package');
const planButtons = document.querySelectorAll('.plan [data-package]');
const floatingRequest = document.querySelector('.consultation-float');
const requestLabel = floatingRequest.querySelector('.action__text');
const originalRequestLabel = requestLabel.textContent;
const contact = document.getElementById('contact');
const hero = document.querySelector('.account-hero');
const feedback = requestForm.querySelector('[data-request-status]');

function selectPackage(name) {
  packageField.value = name;
  choice.hidden = !name;
  choice.querySelector('span').textContent = name ? (accountingEnglish ? 'Selected — ' : 'Выбрано — ') + name : '';
  feedback.textContent = '';
  for (const button of planButtons) {
    const selected = name === button.dataset.package;
    button.closest('.plan').classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  updateFloatingRequest();
}

function updateFloatingRequest() {
  const atContact = contact.getBoundingClientRect().top < window.innerHeight;
  const persistent = document.body.dataset.request === '2';
  const selected = [...planButtons].find(button => button.dataset.package === packageField.value);
  const label = persistent && selected
    ? originalRequestLabel + ' · ' + selected.closest('.plan').querySelector('.price').textContent
    : originalRequestLabel;
  if (requestLabel.textContent !== label) requestLabel.textContent = label;
  const hidden = (!persistent && !packageField.value) || atContact || hero.getBoundingClientRect().bottom > 0;
  if (hidden && floatingRequest.contains(document.activeElement)) {
    const target = atContact ? contact.querySelector('h2') : document.querySelector('#main');
    target.tabIndex = -1;
    target.focus({preventScroll: true});
  }
  floatingRequest.hidden = hidden;
}

const visibility = new IntersectionObserver(updateFloatingRequest);
document.body.addEventListener('requestmodechange', updateFloatingRequest);
visibility.observe(hero);
visibility.observe(contact);
window.addEventListener('pageshow', updateFloatingRequest);
window.addEventListener('resize', updateFloatingRequest);

for (const button of planButtons) {
  button.addEventListener('click', () => {
    const name = button.dataset.package;
    selectPackage(packageField.value === name ? '' : name);
  });
}
document.querySelector('.bespoke [data-package]').addEventListener('click', event => {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    selectPackage(event.currentTarget.dataset.package);
  }
});
choice.querySelector('button').addEventListener('click', () => {
  selectPackage('');
  requestForm.elements.namedItem('name').focus();
});
requestForm.addEventListener('submit', event => {
  event.preventDefault();
  feedback.textContent = accountingEnglish ? 'Local preview. Your request has not been sent.' : 'Локальный просмотр. Заявка не отправлена.';
});
requestForm.querySelector('fieldset').disabled = false;
