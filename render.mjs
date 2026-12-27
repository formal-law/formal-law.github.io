import { address, codeLines } from './book.mjs';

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
    if (row.number) title.append(el('bdi', 'number', row.number));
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
export function renderCode(article, law, source, rows, t) {
  const lines = Array.from(codeLines(source));
  const declarations = new Map(lines.filter(r => r.name).map(r => [r.name, r.line]));
  const sections = new Set(rows.map(row => row.id));
  const listing = el('div', 'listing');
  article.append(el('p', 'disclosure', t('model')), listing);
  for (const row of lines) {
    const line = el('div', 'line ' + row.kind);
    const href = address(law.id, 'code', row.line);
    const code = el('code');
    const number = label(link(href, row.line, 'lineNo'), '#' + row.line);
    line.append(number, code);
    let last = 0;
    const tokens = /"(?:[^"]|"")*"|#[^\n]*|[\p{L}\d_]+/gu;
    for (const match of row.text.matchAll(tokens)) {
      const word = match[0];
      const end = match.index + word.length;
      let node;
      if (word[0] === '"') {
        node = el('span', 'citation');
        let offset = 0;
        for (const ref of match.index === row.text.indexOf('"') ? row.refs : []) {
          if (!sections.has(ref.id) || sections.has(ref.id + '~2')) continue;
          const a = link(address(law.id, ref.id), ref.id, 'citation');
          node.append(word.slice(offset, ref.start), label(a, t('sectionLink') + ' ' + ref.id));
          offset = ref.start + ref.id.length;
        }
        node.append(word.slice(offset));
      } else if (declarations.has(word) && row.text[end] === '(') {
        if (declarations.get(word) === row.line) {
          node = label(el('button', 'definition', word), t('usesLink'));
          node.dataset.uses = word;
        } else {
          node = link(address(law.id, 'code', declarations.get(word)), word, 'call');
        }
      } else if (['הגדרה', 'נתון', 'קטגוריה', 'לפי', 'אם', 'הנחה', 'סוג', 'יחידה', 'אינו', 'או', 'וגם', 'קיים'].includes(word)) {
        node = el('b', '', word);
      }
      if (node) {
        code.append(row.text.slice(last, match.index), node);
        last = end;
      }
    }
    code.append(row.text.slice(last));
    anchor(line, href, t);
    listing.append(line);
  }
  return lines;
}
