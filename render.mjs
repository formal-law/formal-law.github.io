import { address, codeLines, codeTokens, referencedLines, ruleLines, sourceOf } from './book.mjs';

export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

export function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', 'icons.svg#' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

export function label(node, text) {
  node.title = text;
  node.setAttribute('aria-label', text);
  return node;
}

export function link(href, text, cls) {
  const node = el('a', cls, text);
  node.href = href;
  return node;
}

function anchor(row, href, t) {
  row.id = href.slice(1);
  const copy = label(link(href, '', 'copy permalink'), t('copy'));
  copy.append(icon('link'));
  row.append(copy);
}

export function renderText(article, law, rows, t) {
  for (const row of rows) {
    const section = el('section', 'section');
    section.dataset.section = row.id;
    for (const title of row.headings) section.append(el('h3', 'division', title));
    const href = address(law.id, row.id);
    const heading = el('h2', 'heading');
    const title = link(href, '');
    if (row.number) {
      // A digit alone has no strong direction. Keep the period on its left
      // in the Hebrew text even with English controls.
      const number = el('bdi', 'number', row.number + '.');
      number.dir = 'rtl';
      title.append(number);
    }
    title.append(row.title || t('intro'));
    heading.append(title);
    if (row.number) {
      const cited = label(el('button', 'citeSearch'), t('citeSearch'));
      cited.dataset.cites = row.number;
      cited.append(icon('code'));
      heading.append(cited);
    }
    anchor(heading, href, t);
    section.append(heading);
    for (const [index, text] of row.paragraphs.entries()) {
      const p = el('p', 'paragraph', text);
      anchor(p, address(law.id, row.id, index + 1), t);
      section.append(p);
    }
    article.append(section);
  }
  if (law.image) {
    const image = el('img', 'appendix');
    image.src = './volumes/' + law.image;
    image.alt = t('image');
    image.loading = 'lazy';
    const a = link(image.src, '');
    a.append(image);
    article.append(a);
  }
}

// Keep each source line verbatim, linking only declared local identifiers.
function sourceListing(law, source, sections, t) {
  const lines = Array.from(codeLines(source));
  const declarations = new Map(lines.filter(r => r.name).map(r => [r.name, r.line]));
  function renderLine(row, inline = false) {
    const line = el('div', 'line ' + row.kind);
    const href = address(law.id, 'code', row.line);
    const code = el('code');
    const number = label(link(href, row.line, 'lineNo'), '#' + row.line);
    if (law.library?.includes(row.line)) {
      line.classList.add('libraryRule');
      line.dataset.label = t('shared');
    } else if (!inline && row.kind === 'rule') {
      const reading = label(link(address(law.id, 'reading', row.line), '', 'readRule'), t('readRule'));
      reading.append(icon('book'));
      line.append(reading);
    }
    line.append(number, code);
    // Let tightly written argument lists wrap between fields. A wbr
    // adds no spaces or control characters to the copied source.
    function appendSource(text) {
      let start = 0;
      for (const match of text.matchAll(/,(?=\S)/gu)) {
        code.append(text.slice(start, match.index + 1), el('wbr'));
        start = match.index + 1;
      }
      code.append(text.slice(start));
    }
    let last = 0;
    for (const {word, start, end, call, declaration} of codeTokens(row)) {
      let node;
      if (word[0] === '"') {
        node = el('span', 'citation');
        let offset = 0;
        for (const ref of start === row.text.indexOf('"') ? row.refs : []) {
          if (!sections.has(ref.id) || sections.has(ref.id + '~2')) continue;
          const a = link(address(law.id, ref.id), ref.id, 'citation');
          node.append(word.slice(offset, ref.start), label(a, t('sectionLink') + ' ' + ref.id));
          offset = ref.start + ref.id.length;
        }
        node.append(word.slice(offset));
      } else if (declarations.has(word) && (declaration || call)) {
        if (declaration) {
          node = label(el('button', 'definition', word), t('usesLink'));
          node.dataset.uses = word;
        } else {
          const target = declarations.get(word);
          node = link(address(law.id, 'code', target), word, 'call');
          node.title = lines[target - 1].text;
          if (inline) node.dataset.declaration = target;
        }
      } else if (['הגדרה', 'נתון', 'קטגוריה', 'לפי', 'אם', 'הנחה', 'סוג', 'יחידה', 'אינו', 'או', 'וגם', 'קיים'].includes(word)) {
        node = el('b', '', word);
      }
      if (node) {
        appendSource(row.text.slice(last, start));
        code.append(node);
        last = end;
      }
    }
    appendSource(row.text.slice(last));
    if (!inline) anchor(line, href, t);
    return line;
  }
  return { lines, declarations, renderLine };
}

export function renderCode(article, law, source, rows, t) {
  const { lines, renderLine } = sourceListing(law, source, new Set(rows.map(row => row.id)), t);
  const listing = el('div', 'listing');
  article.append(el('p', 'disclosure', t('model')), listing);
  for (const row of lines) listing.append(renderLine(row));
  return lines;
}

// Use only the exact declaration lines. A field name cannot establish
// a qualification, and an anonymous field supplies no role to infer.
function showReferences(panel, span, source, t) {
  const used = referencedLines(span, source.declarations);
  if (!used.length) return;
  const details = el('details', 'references');
  const summary = el('summary');
  const caption = el('span', '', t('references'));
  caption.dir = 'auto';
  summary.append(icon('down'), caption, el('bdi', '', used.length));
  details.append(summary);
  details.ontoggle = () => {
    if (!details.open || details.childElementCount > 1) return;
    for (const number of used) {
      const line = source.renderLine(source.lines[number - 1], true);
      line.dataset.declaration = number;
      details.append(line);
    }
  };
  // Pair a declaration with *all* uses in this excerpt, including
  // calls whose arguments appear in different orders.
  function mark(event) {
    const active = event.target.closest('[data-declaration]')?.dataset.declaration;
    for (const node of panel.querySelectorAll('[data-declaration]')) {
      node.classList.toggle('related', node.dataset.declaration === active);
    }
  }
  function clear() {
    for (const node of panel.querySelectorAll('.related')) node.classList.remove('related');
  }
  panel.addEventListener('focusin', mark);
  panel.addEventListener('focusout', clear);
  panel.addEventListener('pointerover', mark);
  panel.addEventListener('pointerleave', clear);
  panel.append(details);
}

// Share the index for this reading view, without fetching the code until
// someone asks for it. Failed loads can be retried without losing the passage.
function comparison(law, sections, t) {
  let source;
  return (rule, section) => {
    const actions = el('div', 'ruleActions');
    const toggle = el('button', 'compareRule');
    const jump = link(address(law.id, 'code', rule.line), '', 'ruleSource');
    jump.append(icon('code'), t('codeLine') + ' ' + rule.line);
    const panel = el('div', 'listing excerpt');
    panel.id = 'source-' + rule.line;
    toggle.setAttribute('aria-controls', panel.id);
    function expand(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.replaceChildren(icon('down'), t(open ? 'hideCode' : 'showCode'));
    }
    expand(false);
    async function load() {
      if (panel.childElementCount || panel.hasAttribute('aria-busy')) return;
      panel.setAttribute('aria-busy', 'true');
      panel.textContent = t('loading');
      try {
        if (!source) {
          const text = await sourceOf(law, 'code');
          if (!panel.isConnected) return;
          source ??= sourceListing(law, text, sections, t);
        }
        const span = ruleLines(source.lines, rule);
        panel.replaceChildren(...span.map(row => source.renderLine(row, true)));
        showReferences(panel, span, source, t);
      } catch {
        panel.textContent = t('codeError');
        const retry = el('button', 'retryCode', t('retry'));
        retry.onclick = () => {
          toggle.focus({preventScroll: true});
          panel.replaceChildren();
          load();
        };
        panel.append(retry);
      } finally {
        panel.removeAttribute('aria-busy');
      }
    }
    toggle.onclick = () => {
      expand(panel.hidden);
      if (!panel.hidden) load();
    };
    actions.append(toggle, jump);
    section.append(actions, panel);
  };
}

// Only a small set of display nodes is accepted. Addresses are built here,
// so an exported phrase can never supply HTML or an external link.
export function renderReadings(article, law, rules, rows, t) {
  const definitions = new Set(rules.map(r => r.line));
  const sections = new Map(rows.map(r => [r.id, r]));
  const addComparison = comparison(law, sections, t);
  function render(part) {
    if (typeof part === 'string') return part;
    const [tag, ...children] = part;
    if (tag === 'section') {
      const [id] = children;
      const row = sections.get(id);
      if (!row) throw Error('Missing reading reference');
      const section = sections.has(id + '~2') ? el('span', 'sectionRef')
        : label(link(address(law.id, id), '', 'sectionRef'), t('sectionLink'));
      if (row.number) section.append('§ ', el('bdi', '', row.number));
      else section.textContent = row.title || t('intro');
      return section;
    }
    if (tag === 'a') {
      const line = children.shift();
      const target = definitions.has(line) ? 'reading' : 'code';
      const a = label(link(address(law.id, target, line), '', 'term'),
        target === 'reading' ? t('readRule') : t('codeLine') + ' ' + line);
      a.append(...children.map(render));
      return a;
    }
    if (tag === 'table') {
      const wrapper = el('div', 'schedule');
      wrapper.tabIndex = 0;
      const table = el('table');
      table.append(...children.map(render));
      for (const group of table.tBodies) {
        if (group.rows.length > 1) group.rows[1].cells[0].colSpan = table.tHead.rows[0].cells.length;
      }
      wrapper.append(table);
      return wrapper;
    }
    if (!['strong', 'bdi', 'ol', 'li', 'div', 'small', 'thead', 'tbody', 'tr', 'th', 'td'].includes(tag)) throw Error('Invalid reading');
    const node = el(tag);
    node.append(...children.map(render));
    return node;
  }
  article.append(el('p', 'disclosure', t('readingNote')));
  for (const rule of rules) {
    const section = el('section', 'passage');
    const wording = el('div', 'wording ' + rule.kind);
    wording.append(...rule.body.map(render));
    section.append(wording);
    if (rule.kind === 'explicit') section.append(el('p', 'disclosure', t('explicit')));
    addComparison(rule, section);
    anchor(section, address(law.id, 'reading', rule.line), t);
    article.append(section);
  }
}
