import { address, fold, locationOf, readJSON, sections, sourceOf } from './book.mjs';
import { parseQuery } from './query.mjs';
import { el, icon, label, link, renderCode, renderText, renderReadings } from './render.mjs';
import { translator } from './strings.mjs';

const $ = id => document.getElementById(id);
const library = $('library'), panel = $('panel'), reading = $('reading'), page = $('page');
const find = $('find'), links = $('links'), question = $('question'), dialog = document.querySelector('dialog');
const narrow = matchMedia('(max-width: 760px)');
const compact = matchMedia('(max-width: 1120px)');
let language = 'he';
try { language = localStorage.getItem('lawbook.language') || language; } catch {}
const t = translator(language);
const number = n => n.toLocaleString('en');
let catalog, law, mode, rows, lines, active, generation = 0;
let navigation = 'books', scrollPending = false;
let worker, noticeTimer;

function localize() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll('[data-label]')) label(node, t(node.dataset.label));
  for (const node of document.querySelectorAll('[data-placeholder]')) {
    node.placeholder = t(node.dataset.placeholder);
    node.setAttribute('aria-label', node.placeholder);
  }
  $('language').textContent = language === 'en' ? 'עב' : 'EN';
  label($('language'), language === 'en' ? 'עברית' : 'English');
  for (const field of ['law', 'section', 'cites', 'rule', 'uses', 'kind']) {
    $('syntax').append(el('dt', '', field + ':'), el('dd', '', t(field)));
  }
  $('syntax').lastChild.append(el('code', '', 'rule · input · clause · comment · other'));
}

function panes(showLibrary, showQuery) {
  library.hidden = !showLibrary;
  panel.hidden = !showQuery;
  $('menu').setAttribute('aria-expanded', showLibrary);
  $('ask').setAttribute('aria-expanded', showQuery);
  const overlay = narrow.matches && (showLibrary || showQuery);
  document.querySelector('.shade').hidden = !overlay;
  document.querySelector('main').inert = overlay;
  document.body.classList.toggle('querying', showQuery);
}

function closeQuery() {
  panes(!narrow.matches && (compact.matches || !library.hidden), false);
  $('ask').focus();
}

function openQuery(value) {
  panes(!compact.matches && !library.hidden, true);
  if (value != null) question.value = value;
  question.focus();
  question.select();
}

function chooseNavigation(tab) {
  if (tab !== navigation) find.value = '';
  navigation = tab;
  $('books').setAttribute('aria-pressed', tab === 'books');
  $('contents').setAttribute('aria-pressed', tab === 'contents');
  showLinks(true);
}

function showLinks(reveal = false) {
  if (!law) return;
  const search = fold(find.value);
  const terms = search.split(' ');
  const matches = s => terms.every(word => fold(s).includes(word));
  const previous = links.scrollTop;
  const items = document.createDocumentFragment();
  const books = navigation === 'books';
  find.placeholder = t(books ? 'find' : mode === 'text' ? 'filter' : 'findRule');
  find.setAttribute('aria-label', find.placeholder);
  $('fullSearch').hidden = !search;
  if (books) {
    let group, list, count = 0;
    for (const item of catalog.laws) {
      if (search && !matches(item.title + ' ' + item.id)) continue;
      count++;
      if (group !== item.group) {
        group = item.group;
        list = el('details', 'group');
        list.open = true;
        const head = el('summary', '', t(group));
        head.append(icon('down'));
        list.append(head);
        items.append(list);
      }
      const a = link(address(item.id), '', 'law');
      a.append(icon('file'), el('span', '', item.title));
      a.lastChild.dir = 'rtl';
      a.lastChild.lang = 'he';
      if (item.id === law.id) a.setAttribute('aria-current', 'page');
      list.append(a);
    }
    $('count').textContent = number(count);
  } else if (mode === 'text') {
    for (const row of rows) {
      if (!matches(row.number + ' ' + row.title + ' ' + row.headings.join(' '))) continue;
      for (const heading of row.headings) items.append(el('h4', '', heading));
      const a = link(address(law.id, row.id), '', 'entry');
      a.dir = 'rtl';
      a.dataset.key = row.id;
      a.append(el('bdi', '', row.number), row.title || t('intro'));
      items.append(a);
    }
  } else {
    for (const row of lines) {
      if (!row.name || !matches(row.line + ' ' + row.name)) continue;
      const a = link(address(law.id, mode, row.line), '', 'entry');
      a.dataset.key = row.line;
      a.dir = 'rtl';
      a.append(el('bdi', '', row.line), row.name.replaceAll('_', ' '));
      items.append(a);
    }
  }
  if (!items.childElementCount) items.append(el('p', 'empty', t('noTitles')));
  links.replaceChildren(items);
  links.scrollTop = search ? 0 : previous;
  if (!books) trackSection();
  const selected = links.querySelector('[aria-current]');
  if (reveal && !search && selected) selected.scrollIntoView({ block: 'nearest' });
}

function trackSection() {
  if (navigation === 'books' || !law || library.hidden) return;
  const y = reading.getBoundingClientRect().top + 55;
  // Entries remain in document order even in a filtered table of contents.
  const entries = links.querySelectorAll('[data-key]');
  let low = 0, high = entries.length;
  while (low < high) {
    const i = (low + high) >> 1;
    const key = entries[i].dataset.key;
    const href = mode === 'text' ? address(law.id, key) : address(law.id, mode, key);
    if ($(href.slice(1)).getBoundingClientRect().top <= y) low = i + 1;
    else high = i;
  }
  const selected = entries[Math.max(0, low - 1)];
  if (selected && !selected.hasAttribute('aria-current')) {
    links.querySelector('[aria-current]')?.removeAttribute('aria-current');
    selected.setAttribute('aria-current', 'location');
    if (!find.value) selected.scrollIntoView({ block: 'nearest' });
  }
}

function draw(source) {
  document.title = law.title + ' · ' + t('brand');
  const content = document.createDocumentFragment();
  const sourceLink = link('https://github.com/' + catalog.repository + '/blob/' + catalog.revision +
    '/' + encodeURIComponent(law.id) + '/' + (mode === 'text' ? 'text.he.txt' : 'rules.law'), t('source'));
  sourceLink.append(icon('source'));
  sourceLink.target = '_blank';
  sourceLink.rel = 'noopener';
  const meta = el('div', 'meta');
  meta.dir = document.documentElement.dir;
  const title = el('h1');
  title.append(link(address(law.id), law.title));
  content.append(el('div', 'category', t(law.group)), title, meta);
  if (mode === 'text') {
    renderText(content, law, rows, t);
    lines = null;
  } else if (mode === 'reading') {
    lines = source;
    renderReadings(content, law, source, rows, t);
  } else {
    lines = renderCode(content, law, source, rows, t);
  }
  const count = mode === 'text' ? rows.filter(r => r.number).length : lines.length;
  meta.append(number(count) + ' ' + t({text:'sections', reading:'rules', code:'lines'}[mode]), el('i'), sourceLink);
  content.append(el('footer', '', t('review')));
  page.replaceChildren(content);
  $('copyLaw').href = address(law.id);
  $('textTab').href = address(law.id);
  for (const view of ['text','reading','code']) {
    if (view === mode) $(view + 'Tab').setAttribute('aria-current', 'page');
    else $(view + 'Tab').removeAttribute('aria-current');
  }
}

function focusRoute(route) {
  active?.classList.remove('selected');
  $('missing')?.remove();
  const target = mode === 'text' ? route.section : route.part;
  // Switching views at a deep link keeps the same definition in focus.
  const current = mode === 'code' && target ? lines[target - 1] : null;
  // An input declaration may occur between clauses of the same rule.
  const rule = current?.rule && lines.find(row => row.kind === 'rule' && row.name === current.rule);
  $('readingTab').href = address(law.id, 'reading', law.library?.includes(rule?.line) ? null : rule?.line);
  $('codeTab').href = address(law.id, 'code', mode === 'reading' ? target : null);
  active = target ? $(address(law.id, route.section, route.part).slice(1)) : null;
  if (active) {
    active.classList.add('selected');
    active.scrollIntoView({ block: 'start' });
  } else {
    if (target) {
      const message = el('p', 'error', t('missing'));
      message.id = 'missing';
      page.prepend(message);
    }
    reading.scrollTop = 0;
  }
}

async function navigate() {
  if (!catalog) return;
  const token = ++generation;
  const route = locationOf(location.hash, catalog.laws[0].id);
  const next = catalog.laws.find(item => item.id === route?.id);
  if (!next) return fail('missing');
  // Old links to arithmetic helpers still resolve to their precise source.
  if (route.mode === 'reading' && next.library?.includes(route.part)) {
    route.section = route.mode = 'code';
    history.replaceState(null, '', address(next.id, 'code', route.part));
  }
  const changed = law !== next || mode !== route.mode;
  try {
    if (changed || page.getAttribute('aria-busy') === 'true') {
      page.setAttribute('aria-busy', 'true');
      const text = await sourceOf(next, 'text');
      const source = route.mode === 'text' ? null : await sourceOf(next, route.mode);
      if (token !== generation) return;
      if (law !== next && $('scope').value === 'current') resetSearch();
      law = next;
      mode = route.mode;
      rows = sections(text);
      draw(source);
      if (!$('hits').childElementCount) $('target').value = mode;
      samples();
      page.setAttribute('aria-busy', 'false');
    }
    focusRoute(route);
    if (changed) showLinks(true);
    else trackSection();
  } catch (error) {
    if (token === generation) fail('error', error);
  }
}

function fail(key, error) {
  if (error) console.error(error);
  law = null;
  page.setAttribute('aria-busy', 'false');
  page.replaceChildren(el('p', 'error', t(key)),
    key === 'missing' ? link('#/', t('home')) : link(location.href, t('retry'), 'retry'));
  reading.scrollTop = 0;
}

function samples() {
  const first = rows.find(r => r.number);
  const examples = ['kind:rule', 'kind:input'];
  if (first) examples.unshift('section:' + first.number, 'cites:' + first.number);
  const phrase = rows.find(r => r.title.split(' ').length >= 2)?.title;
  if (phrase) examples.unshift('"' + phrase.split(' ').slice(0, 2).join(' ').replaceAll('"', '') + '"');
  $('samples').replaceChildren(el('div', '', t('try')));
  for (const text of examples) {
    const btn = el('button', '', text);
    btn.dir = 'ltr';
    btn.onclick = () => {
      question.value = text;
      $('target').value = 'text';
      runQuery();
    };
    $('samples').append(btn);
  }
}

function resetSearch() {
  worker?.terminate();
  worker = null;
  $('hits').replaceChildren();
  $('message').textContent = '';
  $('more').hidden = true;
}

function snippet(text, terms) {
  const term = terms.find(t => !t.exclude && t.field === 'text');
  const start = term ? Math.max(0, text.toLowerCase().indexOf(term.value) - 48) : 0;
  return (start ? '…' : '') + text.slice(start, start + 190) + (start + 190 < text.length ? '…' : '');
}

function runQuery() {
  if (!law) return;
  resetSearch();
  let query;
  try {
    query = parseQuery(question.value, $('target').value);
  } catch (error) {
    const key = { kind: 'badKind', field: 'field', mixed: 'mixed', empty: 'empty' }[error.message];
    $('message').textContent = t(key || 'invalid');
    question.focus();
    return;
  }
  $('target').value = query.mode;
  const message = $('message'), hits = $('hits');
  message.textContent = t('searching');
  $('hints').querySelector('details').open = false;
  panel.scrollTop = 0;
  worker = new Worker(new URL('./search.mjs', import.meta.url), { type: 'module' });
  worker.onerror = () => { message.textContent = t('error'); };
  worker.onmessage = ({ data }) => {
    if (data.error) return worker.onerror();
    if (data.progress) {
      message.textContent = t('searching') + ' ' + data.progress.join(' / ');
      return;
    }
    for (const hit of data.hits) {
      const a = link(hit.href, '', 'result');
      a.dir = 'rtl';
      const label = [hit.title, hit.caption].filter(Boolean).join(' · ');
      a.append(el('strong', '', label));
      if (hit.text !== hit.title) a.append(el('span', '', snippet(hit.text, query.terms)));
      hits.append(a);
    }
    const n = hits.childElementCount;
    message.textContent = n ? number(n) + (data.done ? '' : '+') + ' ' + t('hits') : t('none');
    $('more').hidden = data.done;
    if (data.done) {
      worker.terminate();
      worker = null;
    }
  };
  worker.postMessage({ query, laws: $('scope').value === 'all' ? catalog.laws : [law] });
}

async function copy(url) {
  try {
    await navigator.clipboard.writeText(url);
    $('notice').textContent = t('copied');
    $('notice').hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 1800);
  } catch {
    window.prompt(t('copyManual'), url);
  }
}

function bindControls() {
  $('menu').onclick = () => {
    panes(library.hidden, !compact.matches && !panel.hidden);
    if (!library.hidden) {
      showLinks(true);
      find.focus();
    }
  };
  $('ask').onclick = () => {
    if (!panel.hidden) return closeQuery();
    const selection = window.getSelection();
    if (selection && page.contains(selection.anchorNode) && selection.toString().trim()) {
      openQuery('"' + selection.toString().trim().slice(0, 140).replaceAll('"', '') + '"');
      $('target').value = mode;
    } else openQuery();
  };
  $('dismiss').onclick = closeQuery;
  document.querySelector('.shade').onclick = () => panes(false, false);
  $('language').onclick = () => {
    try {
      localStorage.setItem('lawbook.language', language === 'en' ? 'he' : 'en');
      location.reload();
    } catch { /* Storage is unavailable in some private browsing contexts. */ }
  };
  $('size').onclick = () => $('size').setAttribute('aria-pressed', page.classList.toggle('large'));
  $('about').onclick = () => dialog.showModal();
  $('close').onclick = () => dialog.close();
  $('books').onclick = () => chooseNavigation('books');
  $('contents').onclick = () => chooseNavigation('contents');
  find.oninput = () => showLinks();
  find.onkeydown = event => {
    if (event.key === 'Enter') links.querySelector('a')?.click();
  };
  $('search').onsubmit = event => { event.preventDefault(); runQuery(); };
  question.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      runQuery();
    }
  };
  $('scope').onchange = $('target').onchange = resetSearch;
  $('more').onclick = () => {
    $('more').hidden = true;
    $('message').textContent = t('searching');
    worker.postMessage({});
  };
  $('fullSearch').onclick = () => {
    openQuery(find.value);
    $('scope').value = 'all';
    $('target').value = 'text';
    runQuery();
  };
  document.addEventListener('click', event => {
    const target = event.target.closest('a,button');
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (target.dataset.uses || target.dataset.cites) {
      openQuery(target.dataset.uses ? 'uses:' + target.dataset.uses : 'cites:' + target.dataset.cites);
      $('scope').value = 'current';
      return runQuery();
    }
    if (target.classList.contains('retry')) {
      event.preventDefault();
      return location.reload();
    }
    if (!target.hash?.startsWith('#/')) return;
    if (target.classList.contains('copy')) {
      event.preventDefault();
      return copy(target.href);
    }
    if (narrow.matches) panes(false, false);
    if (target.hash === location.hash) {
      event.preventDefault();
      navigate();
    }
  });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') {
      if (!panel.hidden) closeQuery();
      else if (narrow.matches) panes(false, false);
      return;
    }
    if (event.target.matches('input, textarea, select')) return;
    if (event.key === '/') {
      event.preventDefault();
      panes(true, !compact.matches && !panel.hidden);
      chooseNavigation('books');
      find.focus();
      find.select();
    }
  });
  reading.onscroll = () => {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => { scrollPending = false; trackSection(); });
  };
  for (const query of [narrow, compact]) query.onchange = () => {
    panes(!narrow.matches && (!compact.matches || panel.hidden), !panel.hidden);
  };
  window.onhashchange = navigate;
}

localize();
panes(!narrow.matches, false);
bindControls();
try {
  catalog = await readJSON('./catalog.json');
  $('revision').href = 'https://github.com/' + catalog.repository + '/tree/' + catalog.revision;
  $('revision').textContent = catalog.repository + ' @ ' + catalog.revision.slice(0, 9);
  await navigate();
} catch (error) {
  fail('error', error);
}
