import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { address, codeLines, fold, locationOf, referencedLines, ruleLines, sections } from './book.mjs';
import { includesLaw, parseQuery, results } from './query.mjs';

const law = { id: 'א-ב', title: 'Book Alpha' };
const source = 'Book Alpha\nPreface\n\n1. Start\n\nred ink\n\nblue ink\n\n1א. Next\n\nred blue\n\n1. Again\n\nlast';
const code = 'נתון test(x)\nהגדרה first(x)\n  לפי "1(א) note" אם test(x)\n# test(x)\nהגדרה second(x)\n  לפי "1" אם first(x)';

function hits(text, mode) {
  const query = parseQuery(text, mode);
  return includesLaw(query, law)
    ? [...results(query, law, query.mode === 'text' ? source : code)].map(h => h.href)
    : [];
}

test('preambles, repeated section numbers and encoded links', () => {
  assert.deepEqual(sections(source).map(r => r.id), ['intro', '1', '1א', '1~2']);
  assert.deepEqual(locationOf(address(law.id, '1א', 1)), {id: law.id, mode: 'text', section: '1א', part: 1});
  assert.equal(locationOf(address(law.id, 'code', 5)).mode, 'code');
  assert.equal(locationOf('#/%zz'), null);
  assert.equal(locationOf('#/test/2/0'), null);
  assert.equal(locationOf('#/test/2/3/4'), null);
  assert.equal(fold('א־ב: ג״ד'), fold('א_ב גד'));
});

test('queries combine terms within one paragraph and use exact section numbers', () => {
  assert.deepEqual(hits('ink -blue'), [address(law.id, '1', 1)]);
  assert.deepEqual(hits('red blue'), [address(law.id, '1א', 1)]);
  assert.deepEqual(hits('law:"book alpha" "blue ink"'), [address(law.id, '1', 2)]);
  assert.deepEqual(hits('law:other ink'), []);
  assert.deepEqual(hits('סעיף:1'), [address(law.id, '1'), address(law.id, '1~2')]);
  assert.deepEqual(hits('section:1א red', 'code'), [address(law.id, '1א', 1)]);
  assert.deepEqual(hits('law:Alpha'), [address(law.id)]);
});

test('structural code filters and syntax errors', () => {
  assert.deepEqual(hits('kind:input'), [address(law.id, 'code', 1)]);
  assert.deepEqual(hits('rule:first kind:clause'), [address(law.id, 'code', 3)]);
  assert.deepEqual(hits('uses:test'), [address(law.id, 'code', 3)]);
  assert.deepEqual(hits('uses:first'), [address(law.id, 'code', 6)]);
  assert.deepEqual(hits('cites:1'), [address(law.id, 'code', 3), address(law.id, 'code', 6)]);
  const interrupted = code.replace('  לפי', '# note\nנתון x(y)\n  לפי');
  assert.equal([...codeLines(interrupted)][4].rule, 'first');
  const label = 'לפי "1(א)(2),3א,4–7 text" אם test(x)';
  assert.deepEqual([...codeLines(label)][0].refs.map(r => r.id), ['1','3א','4','7']);
  for (const value of ['', 'law:', 'law:"', 'kind:bad', 'test:3', 'rule:b section:1', 'section:a']) {
    assert.throws(() => parseQuery(value), Error, value);
  }
});

test('formal comparisons span all clauses with their original line numbers', () => {
  const text = code.replace('# test(x)', '# note\nנתון x(y)\n  לפי "2" אם x(y)\n# following');
  const lines = [...codeLines(text)];
  const span = ruleLines(lines, {line: 2, name: 'first'});
  assert.deepEqual(span.map(r => r.line), [2, 3, 4, 5, 6]);
  assert.deepEqual(span.map(r => r.text), text.split('\n').slice(1, 6));
  assert.throws(() => ruleLines(lines, {line: 2, name: 'second'}));
  assert.throws(() => ruleLines(lines, {line: 1, name: 'test'}));
  assert.throws(() => ruleLines(lines.slice(0, 2), lines[1]));
});

test('Hebrew abbreviations stay intact in calls and use searches', () => {
  const text = [
    'נתון דוח_מע״מ(אדם) פתוח',
    'נתון צד_ג׳(אדם) סגור',
    'הגדרה חיוב(מ:אדם) כאשר צד_ג׳(מ)',
    '  לפי "1 דוח_מע״מ(מ)" אם דוח_מע״מ(מ) וגם צד_ג׳(מ)',
    '  לפי "2 דוח_מע״מ(מ)" אם חיוב(מ) # דוח_מע״מ(מ)'
  ].join('\n');
  const lines = [...codeLines(text)];
  const declared = new Map(lines.filter(r => r.name).map(r => [r.name, r.line]));
  assert.deepEqual(referencedLines(ruleLines(lines, lines[2]), declared), [2, 1]);
  const uses = name => [...results(parseQuery('uses:' + name), law, text)].map(r => r.caption);
  assert.deepEqual(uses('דוח_מע״מ'), ['#4']);
  assert.deepEqual(uses('צד_ג׳'), ['#3', '#4']);
  assert.deepEqual(uses('חיוב'), ['#5']);
  assert.deepEqual(uses('מ'), []);
});

test('readings are searchable by wording with deep links to their definitions', () => {
  const source = [{line: 11, body: [['strong', 'Heading'], ['ol', ['li', 'red ', ['a', 2, 'blue']]],
    ['section', '19']]}];
  const search = text => [...results(parseQuery(text, 'reading'), law, source)];
  const [hit] = search('heading "red blue"');
  assert.equal(hit.href, address(law.id, 'reading', 11));
  assert.equal(locationOf(hit.href).mode, 'reading');
  assert.equal(hit.text, 'Heading red blue');
  assert.deepEqual(search('red -blue'), []);
  assert.deepEqual(search('19'), []);
});

function checkRules(code, readings, ids, library = []) {
  const lines = Array.from(codeLines(code));
  const heads = lines.filter(r => r.name);
  const declarations = new Set(heads.map(r => r.line));
  const byName = new Map(heads.map(r => [r.name, r.line]));
  assert.equal(byName.size, heads.length);
  const linked = new Set();
  const rules = heads.filter(r => r.kind === 'rule' && !library.includes(r.line));
  assert.equal(rules.length + library.length, heads.filter(r => r.kind === 'rule').length);
  assert.equal(readings.length, rules.length);
  function check(token) {
    if (typeof token === 'string') return;
    const [tag, ...children] = token;
    if (tag === 'section') return assert(ids.has(children[0]));
    if (tag === 'a') {
      const line = children.shift();
      assert(declarations.has(line));
      linked.add(line);
    }
    else assert(['div', 'small', 'strong', 'bdi', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td'].includes(tag));
    children.forEach(check);
  }
  for (const [i, reading] of readings.entries()) {
    assert.equal(reading.line, rules[i].line);
    assert.equal(reading.name, rules[i].name);
    const span = ruleLines(lines, reading);
    assert.equal(span.at(-1).kind, 'clause');
    for (const row of span) {
      if (row.kind === 'clause') assert.equal(row.rule, reading.name);
    }
    assert(['planned', 'structured', 'explicit'].includes(reading.kind));
    assert(reading.body.length);
    linked.clear();
    reading.body.forEach(check);
    linked.delete(reading.line);
    // The register export resolves calls from parsed terms independently
    // of the site's source tokenizer. Check agreement in both directions.
    assert.deepEqual(new Set(referencedLines(span, byName)), linked, reading.name);
  }
}

test('every exported text round-trips and every paragraph is addressable', () => {
  const root = process.env.SITE || 'output/israel';
  const catalog = JSON.parse(readFileSync(root + '/catalog.json'));
  const pin = JSON.parse(readFileSync('release.json'))['/'].book;
  assert.equal(catalog.revision, pin.revision);
  assert.equal(catalog.repository, pin.repository);
  assert.ok(catalog.laws.length);
  const ids = new Set();
  const cache = new Map();
  const normalize = s => s.replace(/\s/g, '');
  let count = 0, ruleCount = 0;
  for (const law of catalog.laws) {
    assert(!ids.has(law.id));
    ids.add(law.id);
    if (law.image) assert(existsSync(root + '/volumes/' + law.image));
    let code, sectionIds;
    for (const mode of ['text', 'code', 'reading']) {
      const file = law[mode];
      if (!cache.has(file)) {
        const bytes = readFileSync(root + '/volumes/' + file);
        assert.equal(createHash('sha256').update(bytes).digest('hex') + '.json', file);
        if (cache.size >= 6) cache.delete(cache.keys().next().value);
        cache.set(file, JSON.parse(bytes));
      }
      const raw = cache.get(file)[law.id];
      if (mode === 'reading') {
        checkRules(code, raw, sectionIds, law.library);
        ruleCount += raw.length;
        continue;
      }
      assert(raw.length > 0);
      if (mode === 'code') {
        code = raw;
        continue;
      }
      const rows = sections(raw);
      assert(rows.length);
      sectionIds = new Set(rows.map(row => row.id));
      assert.equal(sectionIds.size, rows.length);
      const reconstructed = [law.title];
      for (const row of rows) {
        reconstructed.push(...row.headings, row.number ? row.number + '. ' + row.title : row.title, ...row.paragraphs);
        for (let i = 1; i <= row.paragraphs.length; i++) {
          const route = locationOf(address(law.id, row.id, i));
          assert(route.id === law.id && route.section === row.id && route.part === i && route.mode === 'text');
          count++;
        }
      }
      assert.equal(normalize(reconstructed.join('\n')) === normalize(raw), true, law.id);
    }
  }
  console.log(ids.size, 'titles and', count, 'paragraphs and', ruleCount, 'readings');
});
