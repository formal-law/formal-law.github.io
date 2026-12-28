"""Pair two wording exports of one edition for a blinded Hebrew reading exercise."""
import argparse
from collections import Counter
import gzip
from hashlib import sha256
import json
from pathlib import Path


def rank(text):
    return int(sha256(text.encode()).hexdigest(), 16)


def render(rule):
    """Keep indentation and ordered references. Leave citation numbers off the ballot."""
    links = []

    def part(node, depth=0):
        if isinstance(node, str):
            return node
        tag, *children = node
        if tag in ('a', 'section'):
            links.append((tag, children.pop(0)))
        text = ''.join(part(child, depth + (tag == 'li')) for child in children)
        if tag in ('li', 'tr'):
            return '\n' + '  ' * depth + '- ' + text
        return text + {'div': '\n', 'td': ' | ', 'th': ' | '}.get(tag, '')

    return ''.join(map(part, rule['body'])).strip(), links


def changes(before, after, stats):
    with gzip.open(before) as old, gzip.open(after) as new:
        if json.loads(next(old)) != json.loads(next(new)):
            raise ValueError('Different editions')
        for a, b in zip(old, new, strict=True):
            left, right = json.loads(a), json.loads(b)
            first, second = left.pop('rules'), right.pop('rules')
            law = left['id']
            if left != right:
                raise ValueError(f'Source or library changed in {law}')
            bucket = rank(law) % 10
            stats[bucket]['laws'] += 1
            candidates = []
            for r, s in zip(first, second, strict=True):
                stats[bucket]['rules'] += 1
                if r == s:
                    continue
                line = r['line']
                x, links = render(r)
                y, targets = render(s)
                if (line, r['name'], r['kind'], links) != (s['line'], s['name'], s['kind'], targets):
                    raise ValueError(f'Declaration, rendering mode or references changed in {law} at {line}')
                if x != y:
                    stats[bucket]['changed'] += 1
                    candidates.append((law, line, x, y))
            if candidates:
                stats[bucket]['affected'] += 1
                yield bucket, candidates


def topics(old, new):
    # Retrieval cues for the second panel. A reviewer decides what changed.
    if any(s in new and s not in old for s in ('מתקיימים כל התנאים הבאים', 'מתקיים לפחות אחד מהתנאים הבאים')):
        yield 'count'
    if new.count(' וכן ') > old.count(' וכן '):
        yield 'conjunction'
    if 'אחד משני התנאים' in new and 'אחד משני התנאים' not in old:
        yield 'alternatives'
    if 'אין ' in new and new.count('מתקיים התנאי ״') > old.count('מתקיים התנאי ״'):
        yield 'absence'
    if 'זהות בין' in old and 'זהות בין' not in new:
        yield 'value'


def panels(before, after, out):
    stats = [Counter() for _ in range(10)]
    pools = {k: [] for k in ('general', 'count', 'conjunction', 'alternatives', 'absence', 'value')}
    for bucket, candidates in changes(before, after, stats):
        if bucket < 8:
            continue
        seen = set()
        for row in sorted(candidates, key=lambda p: rank(f'line/{p[0]}/{p[1]}')):
            law, line, old, new = row
            if max(len(old), len(new)) > 650:
                continue
            for k in ['general'] if bucket == 8 else topics(old, new):
                if k not in seen:
                    pools[k].append(row)
                    seen.add(k)

    for i, counts in enumerate(stats):
        print(i, dict(counts))
    selected = {}
    for k, pool in pools.items():
        n = 20 if k == 'general' else 4
        available = (row for row in sorted(pool, key=lambda p: rank('law/' + p[0])) if row[0] not in selected)
        for _, row in zip(range(n), available):
            selected[row[0]] = (k, row)

    out.mkdir()
    with (out/'key.tsv').open('w', encoding='utf8') as key:
        print('pair', 'new', 'cue', 'law', 'line', sep='\t', file=key)
        for i, law in enumerate(sorted(selected, key=lambda s: rank('order/' + s)), 1):
            k, (_, line, x, y) = selected[law]
            flip = rank(f'side/{law}/{line}') % 2
            if flip:
                x, y = y, x
            pair = f'P{i:02}'
            (out/f'{pair}.txt').write_text(f'{pair}\n\nA\n{x}\n\nB\n{y}\n', encoding='utf8')
            print(pair, 'A' if flip else 'B', k, law, line, sep='\t', file=key)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('before', type=Path)
    parser.add_argument('after', type=Path)
    parser.add_argument('out', type=Path, help='New private directory for ballots and key')
    args = parser.parse_args()
    panels(args.before, args.after, args.out)
