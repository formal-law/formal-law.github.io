// Run on the publisher's verified register. Only display text, structure and
// source locations cross the boundary to the public Pages build.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createGzip, gunzipSync } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { codeLines, sections } from './book.mjs';

const [register, output] = process.argv.slice(2);
if (!output) throw Error('Usage: node export-readings.mjs REGISTER readings.jsonl.gz');
const path = name => resolve(register, name);
const load = name => import(pathToFileURL(path(name)));
const json = name => JSON.parse(readFileSync(path(name)));
const {lexicon, definition} = await load('hebrew.js');
const {vocabularyFor} = await load('terms.js');
const {words} = await load('he.js');
const {bindings, printer} = await load('structure.js');
const {cardinality} = await load('keys.mjs');
const {planner} = await load('planner.mjs');
const {layout} = await load('planned.js');
const {readingIndex} = await load('reading.mjs');

const counts = {planned: 0, structured: 0, explicit: 0};
// Structural success alone says nothing about the remaining identifiers.
// Count the actual calls emitted by the register, excluding the planner
// and explicit printer, which use different representations.
const vocabulary = {headings: 0, phrasedHeadings: 0, calls: 0, identifierCalls: 0,
  readingsWithIdentifiers: 0};
const entities = {amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'"};

// Consume the register's limited markup. Keep only the typographic structure
// and numbered local links. There is no HTML, URL or executable code in a node.
function parts(fragment) {
  const root = [], stack = [root];
  for (const token of fragment.split(/(<[^>]+>)/gu)) {
    if (!token) continue;
    const parent = stack.at(-1);
    if (!token.startsWith('<')) {
      parent.push(token.replace(/&(amp|lt|gt|quot|#39);/g, (_, key) => entities[key]));
      continue;
    }
    const [,end,tag] = /^<(\/?)(span|a|bdi|strong|ol|li|div|small)\b/u.exec(token) ?? [];
    if (!tag) throw Error('Unknown register markup ' + token);
    if (end) {
      const [open, ...content] = stack.pop();
      assert.equal(open, tag);
      const destination = stack.at(-1);
      if (tag === 'span') destination.push(...content);
      else if (tag === 'a' && !content[0]) destination.push(...content.slice(1));
      else destination.push([tag, ...content]);
    } else {
      const node = [tag];
      if (tag === 'a') node.push(Number(/data-call="(\d+)"/.exec(token)?.[1]) || 0);
      stack.push(node);
    }
  }
  assert.equal(stack.length, 1);
  return root;
}

function compose(doc) {
  // The register preserves printed appendix numbers. The site's anchors use
  // document order. Require a unique title match before connecting the two.
  const rows = sections(doc.text);
  const references = new Map();
  for (const {id, title} of doc.sections) {
    if (id === '0') references.set(id, 'intro');
    else if (/^\d/u.test(id)) references.set(id, id.replace('[2]', '~2'));
    else {
      const matches = rows.filter(row => row.id.startsWith('a') && row.title === title);
      if (matches.length === 1) references.set(id, matches[0].id);
    }
  }
  const lex = lexicon(doc, vocabularyFor(doc), cardinality);
  const lines = new Map();
  for (const row of codeLines(doc.source)) if (row.name) lines.set(row.name, row.line);
  const call = node => lines.get(node[1]) || 0;
  const explicit = printer(words, call);
  const record = 'records/' + doc.id + '.json';
  let plan, index;
  if (existsSync(path(record))) {
    plan = planner(doc, json(record), 'he');
    if (plan.book.notes.length) plan = null;
    else index = readingIndex(doc);
  }

  return doc.relations.flatMap((rule, i) => {
    // Preserve the original index for planner addresses. Shared operations
    // are available in Code, outside the sequence of legal provisions.
    if (rule.library) return [];
    assert.equal(rule.line, lines.get(rule.name));
    const row = {line: rule.line, name: rule.name};
    const cite = j => rule.clauses[j].sections.map(id => {
      assert(references.has(id), 'Unresolved citation in ' + doc.id + ' at ' + rule.line);
      return ['section', references.get(id)];
    });
    const add = (kind, body) => {
      counts[kind]++;
      return {...row, kind, body};
    };

    // Prefer the planner's checked sentences when the annotated vocabulary
    // still fits. Never substitute a sampled book or an earlier edition.
    if (plan?.book.rows.get(rule.name)?.languages.he) {
      const candidate = plan.provision(rule, {limit: 20000});
      if (!candidate.declined && candidate.worded) {
        const html = layout(plan, candidate, i, {
          head: (_, text) => '<strong>' + text + '</strong>',
          link: (id, text) => {
            let site = index.byId.get(id);
            if (site?.op === 'not') site = index.byId.get(id + '.l');
            if (site?.op === 'call') return '<a data-call="' + call(site.node) + '">' + text + '</a>';
          },
          cite: () => ''
        });
        const body = parts(html)[0].slice(1);
        const grounds = [...html.matchAll(/data-ground="(\d+)"/g)].map(m => Number(m[1]));
        assert.deepEqual(grounds, rule.clauses.map((_, k) => k));
        for (const [k, ground] of grounds.entries()) body[body.length - grounds.length + k].push(...cite(ground));
        return add('planned', body);
      }
    }

    const origins = [];
    const result = definition(rule, lex, (node, env, origin) => {
      origins.push(origin.wording.kind);
      return call(node);
    }, undefined, {tables: true, conclusions: true});
    const guard = text => ['div', 'תחום ההגדרה – ', ...parts(text),
      '. מחוץ לתחום זה התשובה תלויה בקביעה חיצונית לגבי הצירוף הנבדק.'];
    if (result) {
      const phrase = result.conclusion;
      vocabulary.headings++;
      if (phrase || lex.statement(rule.name)) vocabulary.phrasedHeadings++;
      vocabulary.calls += origins.length;
      const raw = origins.filter(kind => kind === 'identifier').length;
      vocabulary.identifierCalls += raw;
      if (raw) vocabulary.readingsWithIdentifiers++;
      const title = !phrase && !lex.statement(rule.name);
      const heading = phrase
        ? phrase.parts.map(p => typeof p === 'string' ? p : p.text).join(phrase.separator)
        : lex.statement(rule.name)?.positive ?? lex.term(rule.name);
      const body = [title ? ['div',['strong', heading]] : ['strong', heading]];
      if (result.coverage) body.push(guard(result.coverage), 'בתחום זה');
      if (result.groups) {
        const {lead, items, headings} = result.groups;
        body.push(title ? '' : phrase ? ' ' : ' – ', ...parts(lead), ':');
        if (headings) {
          const first = rule.clauses[0].sections;
          const shared = rule.clauses.every(c => c.sections.length === first.length &&
            c.sections.every((id, j) => id === first[j]));
          const head = ['tr', ...headings.map(label => ['th', label])];
          if (shared) body.push(...cite(0));
          else head.push(['th', 'מקור']);
          const rows = items.map(({cells, condition}, j) => {
            const row = ['tr', ...cells.map(cell => ['td', ...parts(cell)])];
            if (!shared) row.push(['td', ...cite(j)]);
            const group = ['tbody', row];
            if (condition) group.push(['tr', ['td', 'תנאי נוסף לשורה זו – ', ...parts(condition)]]);
            return group;
          });
          body.push(['table', ['thead', head], ...rows]);
        } else {
          body.push(['ol', ...items.map((item, j) => ['li', ...parts(item), ...cite(j)])]);
        }
      } else {
        // A nominal title is a topic. Introduce a complete sentence
        // beneath it instead of leaving a free-standing “if” clause.
        const text = title && !result.coverage
          ? result.text.replace(/^(לעניין .*?, )?אם /u, '$1הכלל מתקיים אם ')
          : result.text;
        const joined = (phrase || lex.statement(rule.name)) && !result.coverage && text.startsWith('אם ');
        body.push(title ? '' : joined ? ' ' : ' – ', ...parts(text), text.endsWith('</ol>') ? '' : '.', ...cite(0));
      }
      return add('structured', body);
    }

    // For unsupported frames keep the complete binding and expression tree.
    const body = [['strong', rule.name.replaceAll('_', ' ')]];
    if (rule.roles.length) body.push(' (', ...parts(bindings(rule.roles)), ')');
    if (rule.coverage) body.push(guard(explicit(rule.coverage, rule.roles)));
    for (const [j, c] of rule.clauses.entries()) {
      const witness = c.witnesses.length
        ? (c.witnesses.length === 1 ? 'קיים ' : 'קיימים ') + bindings(c.witnesses) + ' כך שמתקיים ' : '';
      body.push(['div', j ? 'או אם ' : 'אם ', ...parts(witness + explicit(c.body, rule.roles.concat(c.witnesses))), '.', ...cite(j)]);
    }
    return add('explicit', body);
  });
}

async function* readings() {
  const {pin, books} = json('index.json');
  yield JSON.stringify({revision: pin}) + '\n';
  for (const [i, book] of books.entries()) {
    const {file} = book.editions.at(-1);
    const data = readFileSync(path('data/' + file + '.gz'));
    assert.equal(createHash('sha256').update(data).digest('hex'), file);
    const doc = JSON.parse(gunzipSync(data));
    assert.equal(doc.id, book.id);
    const hash = createHash('sha256').update(doc.source).digest('hex');
    const rules = compose(doc);
    const library = doc.relations.filter(r => r.library).map(r => r.line);
    yield JSON.stringify({id: book.folder, hash, rules, library}) + '\n';
    if ((i + 1) % 200 === 0) console.log(i + 1, counts);
  }
}
await pipeline(readings(), createGzip(), createWriteStream(output, {flags:'wx'}));
console.log(counts);
console.log('Vocabulary in structured readings', vocabulary);
