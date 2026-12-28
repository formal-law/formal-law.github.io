// The route always identifies a source location, independently of the UI state.
export function address(id, section, paragraph) {
  return '#/' + [id, section, paragraph].filter(x => x != null).map(encodeURIComponent).join('/');
}

export function locationOf(hash, fallback) {
  if (!hash || hash === '#/') return { id: fallback, mode: 'text' };
  if (!hash.startsWith('#/')) return null;
  try {
    const path = hash.slice(2).split('/').map(decodeURIComponent);
    const [id, section, part] = path;
    if (!id || path.length > 3 || section === '' || (part != null && !/^[1-9]\d*$/.test(part))) return null;
    const mode = ['code', 'reading'].includes(section) ? section : 'text';
    return { id, mode, section, part: part && Number(part) };
  } catch {
    return null;
  }
}

export function fold(s) {
  return s.toLowerCase().replace(/[\u0591-\u05bd\u05bf\u05c1-\u05c7"׳״'“”]/gu, '')
    .replace(/[-_:־–—\s]+/gu, ' ').trim();
}

const numbered = /^(\d+[א-ת\d]*)\. (.+)$/u;
const division = /^(?:(?:פרק|סימן) (?!זה )|חלק (?:[א-ת\d'׳״"]+ *[:–-]|מקדמי$))/u;
const appendix = /^(?:לוחות השוואה|ה?תוספת(?: [א-ת\d'׳״"()]+){0,3}|לוח [א-ת\d'׳״"]+(?: \(.+\))?)$/u;

export function sections(source) {
  // The first line is the title. Some preambles use single line breaks.
  const body = source.slice(source.indexOf('\n') + 1).trim();
  const blocks = body.split(/\r?\n[ \t]*\r?\n+/);
  if (blocks[0].split('\n').some(line => numbered.test(line))) {
    blocks.unshift(...blocks.shift().split('\n'));
  }
  const rows = [], seen = new Map();
  let pending = [], current, schedules = 0;
  function start(key, number, title) {
    const n = (seen.get(key) || 0) + 1;
    seen.set(key, n);
    const id = n === 1 ? key : key + '~' + n;
    current = { id, number, title, headings: pending, paragraphs: [] };
    rows.push(current);
    pending = [];
  }
  for (const block of blocks) {
    const label = numbered.exec(block);
    if (label) {
      start(label[1], label[1], label[2]);
    } else if (appendix.test(block)) {
      start('a' + ++schedules, '', block);
    } else if (division.test(block) && !block.includes('\n') && block.length < 110) {
      pending.push(block);
    } else {
      if (!current) start('intro', '', '');
      current.paragraphs.push(...pending, block);
      pending = [];
    }
  }
  if (pending.length) {
    if (!current) start('intro', '', '');
    current.paragraphs.push(...pending);
  }
  return rows;
}

// Only link numbers written in the leading citation. Subsection numbers,
// ranges' interiors and amending-act years do not identify additional sections.
function citations(text) {
  const label = /^\s*לפי\s+"(\d[^"\s]*)/u.exec(text)?.[1];
  if (!label || /\(תש[א-ת]+\)/u.test(label)) return [];
  const refs = [];
  for (const match of label.matchAll(/(?:^|[,–])(\d+[א-ת\d]*)(?=[(,–]|$)/gu)) {
    refs.push({ id: match[1], start: 1 + match.index + match[0].length - match[1].length });
  }
  return refs;
}

export function* codeLines(source) {
  let rule = '', line = 0;
  for (const text of source.trimEnd().split('\n')) {
    const head = /^(הגדרה|נתון)\s+([^\s(]+)/.exec(text);
    // Comments and input declarations can intervene between clauses of one rule.
    if (head?.[1] === 'הגדרה') rule = head[2];
    const kind = head?.[1] === 'נתון' ? 'input' : head ? 'rule' :
      /^\s*לפי\s/.test(text) ? 'clause' : /^#/.test(text) ? 'comment' : 'other';
    const refs = kind === 'clause' ? citations(text) : [];
    yield { line: ++line, text, name: head?.[2], kind, refs,
      rule: kind === 'rule' || kind === 'clause' ? rule : '' };
  }
}

// Names may contain geresh or gershayim. Tokenize labels and comments
// whole so that code, uses: searches and inline references agree.
export function* codeTokens(row) {
  const tokens = /"(?:[^"]|"")*"|#[^\n]*|[\p{L}\p{M}\d_׳״]+/gu;
  let head = row.name;
  for (const match of row.text.matchAll(tokens)) {
    const word = match[0], start = match.index, end = start + word.length;
    const applied = row.text[end] === '(';
    const declaration = applied && word === head;
    if (declaration) head = undefined;
    yield { word, start, end, declaration, call: applied && !declaration && word[0] !== '"' };
  }
}

// Return each direct dependency once in order of first use. The rule's
// own signature already appears above its clauses, even for recursion.
export function referencedLines(span, declarations) {
  const used = new Set();
  for (const row of span) {
    if (row.kind !== 'clause' && row !== span[0]) continue;
    for (const token of codeTokens(row)) {
      if (token.call && declarations.has(token.word)) used.add(declarations.get(token.word));
    }
  }
  used.delete(span[0].line);
  return [...used];
}

// A reading points to one definition in the published source. Keep the
// uninterrupted span through its last clause, including intervening inputs.
export function ruleLines(lines, reading) {
  const first = reading.line - 1;
  const head = lines[first];
  if (head?.kind !== 'rule' || head.name !== reading.name) throw Error('Mismatched rule');
  let last = first;
  for (let i = first + 1; i < lines.length && lines[i].kind !== 'rule'; i++) {
    if (lines[i].kind === 'clause') last = i;
  }
  if (last === first) throw Error('Missing clauses');
  return lines.slice(first, last + 1);
}

export async function readJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Could not load ' + path);
  return response.json();
}

// Keep only the most recently read volume of each type in memory.
const cache = new Map();
export async function sourceOf(law, mode) {
  const file = law[mode];
  if (cache.get(mode)?.file !== file) {
    cache.set(mode, { file, data: readJSON('./volumes/' + file) });
  }
  const entry = cache.get(mode);
  try {
    const source = (await entry.data)[law.id];
    if (mode === 'reading' ? !Array.isArray(source) : typeof source !== 'string') throw new Error('Incomplete volume');
    return source;
  } catch (error) {
    if (cache.get(mode) === entry) cache.delete(mode);
    throw error;
  }
}
