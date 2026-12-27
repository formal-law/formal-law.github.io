import { sourceOf } from './book.mjs';
import { includesLaw, results } from './query.mjs';

// Pull one page at a time. A new search terminates the old worker and its fetches.
async function* scan(query, laws) {
  const candidates = laws.filter(law => includesLaw(query, law));
  const titlesOnly = query.terms.every(term => term.field === 'law');
  let file;
  for (const [i, law] of candidates.entries()) {
    if (law[query.mode] !== file) {
      file = law[query.mode];
      postMessage({ progress: [i + 1, candidates.length] });
    }
    const source = titlesOnly ? '' : await sourceOf(law, query.mode);
    for (const result of results(query, law, source)) {
      yield { ...result, title: law.title };
    }
  }
}

let iterator, next;
self.onmessage = async ({ data }) => {
  try {
    if (data.query) {
      iterator = scan(data.query, data.laws);
      next = await iterator.next();
    }
    const hits = [];
    while (!next.done && hits.length < 40) {
      hits.push(next.value);
      next = await iterator.next();
    }
    postMessage({ hits, done: next.done });
  } catch {
    postMessage({ error: true });
  }
};
