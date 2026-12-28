// A single choice keeps the approved layout active without a comparison strip.
window.meydanLayouts = [
  ['.mf-hero', 'sky', 'Opening', {4:'Masthead'}],
  ['.mf-hero', 'brief', 'Intro', {1:'Current'}],
  ['.mf-hero', 'palette', 'Palette', {2:'Burgundy and graphite'}],
  ['#overview', 'facts', 'Partnership', {2:'Editorial'}],
  ['#about', 'about', 'What it is', {3:'Panorama'}],
  ['#features', 'features', 'Features', {8:'Highlights'}],
  ['#features', 'hierarchy', 'Highlights', {2:'Label'}],
  ['#setup', 'steps', 'Numbers', {5:'Oversized A'}],
  ['#official', 'official', 'Source', {10:'Wordmark'}],
  ['#contact', 'digits', 'Numbers', {3:'Above'}],
  ['#contact', 'placement', 'Steps', {2:'At the bottom'}],
  ['#contact', 'form', 'Form', {1:'Original'}]
];

// Reuse the same wording and nodes when switching presentations.
(() => {
  const name = document.querySelector('.mf-name');
  const [city, ...rest] = name.textContent.trim().split(/\s+/);
  const word = document.createElement('span');
  word.textContent = city;
  name.replaceChildren(word, ' ' + rest.join(' '));
  const lead = document.querySelector('.mf-identity p');
  const brief = document.createElement('div');
  brief.className = 'mf-brief';
  lead.before(brief);
  brief.append(lead, document.querySelector('.mf-identity .mf-actions'));
  const drawings = [
    'M5 23a11 11 0 1 0 22 0 11 11 0 1 0-22 0M16 12c-6 6-6 16 0 22 6-6 6-16 0-22M5 23h22M24 8h10v10M34 8 23 19',
    'M5 7h12v10H5zM23 7h12v10H23zM14 24h12v10H14zM11 17v4h18v-4M20 21v3',
    'M25 34H7V5h25v13M13 12h13M13 17h9M13 22h5M21 27a7 7 0 1 0 14 0 7 7 0 1 0-14 0M25 27l2 2 4-5',
    'M4 21h32M7 21v13M33 21v13M12 21V7h16v14M18 16h4M22 26h11M22 21v5',
    'M4 15 20 5l16 10H4ZM8 19v11M16 19v11M24 19v11M32 19v11M4 34h32',
    'M4 34h32M7 34V17l9-5v22M16 34V6l10 5v23M26 34V20l7-3v17M21 14v2m0 4v2m0 4v2'
  ];
  const list = document.querySelector('#features .full-reasons');
  const articles = [...list.querySelectorAll('article')];
  const chapters = document.createElement('div');
  chapters.className = 'mf-chapters';
  chapters.setAttribute('role','group');
  chapters.setAttribute('aria-label','Choose a group of features');
  let chapter = 0;
  function selectChapter(index) {
    chapter = index;
    articles.forEach((item,i) => {item.hidden = Math.floor(i/2) !== index});
    [...chapters.children].forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)));
  }
  for (const [i,label] of ['Ownership & activities','License & office','Banking & trade'].entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click',()=>selectChapter(i));
    chapters.append(button);
  }
  const items = articles.map((article,i) => {
    const content = article.querySelector('div');
    const heading = content.querySelector('h3');
    const description = content.querySelector('p');
    const stat = document.createElement('strong');
    const statText = heading.textContent.match(/^(100\s*%|Up\s+to\s+3)\s+/i)?.[0];
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    details.open = i === 0;
    details.append(summary);
    const ns = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(ns,'svg');
    icon.setAttribute('viewBox','0 0 40 40');
    icon.setAttribute('aria-hidden','true');
    icon.setAttribute('class','mf-symbol');
    const line = document.createElementNS(ns,'path');
    line.setAttribute('d',drawings[i]);
    icon.append(line);
    return mode => {
      if (mode === '5') {
        summary.append(heading);
        details.append(description);
        content.replaceChildren(details);
      } else if (content.contains(details)) content.replaceChildren(heading,description);
      if (statText && mode === '8' && !heading.contains(stat)) {
        stat.textContent = statText.trim();
        heading.replaceChildren(stat,' '+heading.textContent.substring(statText.length));
      } else if (mode !== '8' && heading.contains(stat)) {
        heading.textContent = heading.textContent;
      }
      if (mode === '6' || mode === '7') article.prepend(icon);
      else icon.remove();
    };
  });
  window.setMeydanFeatures = mode => {
    items.forEach(set => set(mode));
    if (mode === '7') {
      list.before(chapters);
      selectChapter(chapter);
    } else {
      chapters.remove();
      articles.forEach(item => {item.hidden = false});
    }
  };
  const shell = document.querySelector('#official .section-shell');
  const mark = shell.querySelector('.mf-mark');
  const copy = shell.querySelector('div');
  const title = copy.querySelector('h2');
  const action = shell.querySelector('.action');
  const panel = document.createElement('details');
  const summary = document.createElement('summary');
  panel.append(summary);
  window.setMeydanSource = mode => {
    if (mode === '11') {
      summary.append(title);
      panel.append(copy,action);
      shell.replaceChildren(panel);
    } else if (shell.contains(panel)) {
      copy.prepend(title);
      shell.replaceChildren(mark,copy,action);
    }
  };
})();
