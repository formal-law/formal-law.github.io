import { address, codeLines, fold, sections } from './book.mjs';

const fields = new Map(Object.entries({
  law: 'law', חוק: 'law', section: 'section', סעיף: 'section',
  cites: 'cites', מפנה: 'cites', rule: 'rule', כלל: 'rule', kind: 'kind', סוג: 'kind', uses: 'uses', משתמש: 'uses'
}));

// A space combines conditions. Quotes bind a phrase. No user input is executed.
export function parseQuery(input, mode = 'text') {
  const terms = [];
  const token = /(-)?(?:([\p{L}]+):)?(?:"([^"]+)"|([^\s"]+))(?:\s+|$)/uy;
  let i = 0;
  input = input.trim();
  while (i < input.length) {
    token.lastIndex = i;
    const match = token.exec(input);
    if (!match) throw new Error('syntax');
    const [, minus, key, phrase, word] = match;
    const field = key ? fields.get(key.toLowerCase()) : 'text';
    if (!field) throw new Error('field');
    const raw = phrase ?? word;
    const value = fold(raw);
    if (!value || (!key && /^[\p{L}]+:$/u.test(raw)) || (['section', 'cites'].includes(field) && !/^\d+[א-ת\d]*$/u.test(raw)))
      throw new Error('syntax');
    if (field === 'kind' && !['rule', 'input', 'clause', 'comment', 'other'].includes(value))
      throw new Error('kind');
    terms.push({ field, value, exclude: Boolean(minus) });
    i = token.lastIndex;
  }
  if (!terms.length) throw new Error('empty');
  const code = terms.some(t => ['rule', 'kind', 'uses', 'cites'].includes(t.field));
  const text = terms.some(t => t.field === 'section');
  if (text && code) throw new Error('mixed');
  return { mode: code ? 'code' : text ? 'text' : mode, terms };
}

function matches(term, value, exact = false) {
  return term.exclude !== (exact ? value === term.value : value.includes(term.value));
}

export function includesLaw(query, law) {
  return query.terms.every(t => t.field !== 'law' || matches(t, fold(law.title)));
}

export function* results(query, law, source) {
  const terms = query.terms.filter(t => t.field !== 'law');
  if (!terms.length) {
    yield { href: address(law.id, query.mode === 'text' ? null : query.mode), text: law.title };
    return;
  }
  const words = terms.filter(t => t.field === 'text');
  const filters = terms.filter(t => t.field !== 'text');
  const contains = text => {
    if (!words.length) return true;
    const line = fold(text);
    return words.every(t => matches(t, line));
  };
  if (query.mode === 'reading') {
    function phrase(part) {
      if (typeof part === 'string') return part;
      if (part[0] === 'section') return '';
      const text = part.slice(part[0] === 'a' ? 2 : 1).map(phrase).join('');
      return ['li', 'div', 'ol', 'th', 'td'].includes(part[0]) ? ' ' + text + ' ' : text;
    }
    for (const rule of source) {
      const text = rule.body.map(phrase).join('').replace(/\s+/g, ' ').trim();
      if (contains(text)) yield {href: address(law.id, 'reading', rule.line), caption: '#' + rule.line, text};
    }
    return;
  }
  if (query.mode === 'text') {
    for (const row of sections(source)) {
      if (!filters.every(t => matches(t, row.number, true))) continue;
      const href = address(law.id, row.id);
      const caption = [row.number, row.title].filter(Boolean).join('. ');
      if (!words.length || contains([...row.headings, caption].join(' '))) {
        yield { href, caption, text: row.paragraphs[0] || caption };
        if (!words.length) continue;
      }
      for (const [index, text] of row.paragraphs.entries()) {
        if (contains(text)) yield { href: href + '/' + (index + 1), caption, text };
      }
    }
    return;
  }
  for (const row of codeLines(source)) {
    if (!row.text.trim() || !contains(row.text)) continue;
    const ok = filters.every(term => {
      if (term.field === 'cites') return term.exclude !== row.refs.some(ref => ref.id === term.value);
      if (term.field === 'kind') return matches(term, row.kind, true);
      if (term.field === 'rule') return matches(term, fold(row.rule));
      // Look for a call in the body, excluding declaration names, comments and labels.
      const body = row.text.replace(/^(?:נתון|הגדרה)\s+\S+?\(/u, '(')
        .replace(/"[^"]*"/g, '').split('#')[0];
      const calls = body.matchAll(/([\p{L}_\d]+)\(/gu);
      return term.exclude !== Array.from(calls).some(m => fold(m[1]) === term.value);
    });
    if (ok) yield { href: address(law.id, 'code', row.line), caption: '#' + row.line, text: row.text };
  }
}
