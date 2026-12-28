// Local preview. Replace this adapter with confirmed form acceptance at integration.
async function previewChecklist(payload, sample) {
  if (!sample || new URLSearchParams(location.search).get('simulate') === 'error') {
    throw new Error('Checklist unavailable');
  }
  const pdf = Uint8Array.from(atob(sample.split(',')[1]), c => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([pdf], {type:'application/pdf'}));
}

window.submitChecklist = async (form, status) => {
  if (form.dataset.busy || !form.reportValidity()) return;
  const locale = form.dataset.locale;
  const en = locale === 'en';
  const payload = { ...Object.fromEntries(new FormData(form)), locale };
  const submit = form.querySelector('.submit');
  form.dataset.busy = 'true';
  submit.disabled = true;
  try {
    const url = await previewChecklist(payload, form.dataset.testChecklist);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Mansors-test-' + locale + '.pdf';
    link.textContent = en ? 'Download again' : 'Скачать еще раз';
    link.style.cssText = 'color:inherit;text-decoration:underline;text-underline-offset:3px';
    status.replaceChildren(en ? 'Checklist ready. ' : 'Чек-лист готов. ', link);
    form.querySelector('.actions').hidden = true;
    form.addEventListener('input', () => {
      URL.revokeObjectURL(url);
      form.querySelector('.actions').hidden = false;
      submit.disabled = false;
      delete form.dataset.busy;
    }, {once:true});
    link.click();
  } catch {
    delete form.dataset.busy;
    submit.disabled = false;
    status.textContent = en ? 'Download failed. Please try again.' : 'Не удалось скачать файл. Попробуйте еще раз.';
  }
};
