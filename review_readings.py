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


def changes(before, after, stats, *, follow_up=False):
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
            if follow_up:
                # Keep the earlier tuning and review titles out of this draw.
                bucket = rank('next/' + law) % 10 if bucket < 7 else 10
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


def follow_up_topics(old, new):
    if new.count(' · ') < old.count(' · '):
        yield 'fields'
    if new.count(' שבו ') + new.count(' שבה ') > old.count(' שבו ') + old.count(' שבה '):
        yield 'relative'
    if new.count(' וכן ') > old.count(' וכן ') and new.count('\n') < old.count('\n'):
        yield 'pairs'
    if new.count('הייחוס') > old.count('הייחוס'):
        yield 'reference'
    if any(new.count(s) > old.count(s) for s in ('אינו מוקדם מ', 'אינו מאוחר מ')):
        yield 'calendar'


def panels(before, after, out, follow_up=False):
    stats = [Counter() for _ in range(11 if follow_up else 10)]
    counts_by_topic = (dict(general=16, long=8, fields=4, relative=4, pairs=4, reference=4, calendar=4)
                       if follow_up else dict(general=20, count=4, conjunction=4, alternatives=4, absence=4, value=4))
    pools = {k: [] for k in counts_by_topic}
    for bucket, candidates in changes(before, after, stats, follow_up=follow_up):
        if bucket not in (8, 9):
            continue
        seen = set()
        for row in sorted(candidates, key=lambda p: rank(f'line/{p[0]}/{p[1]}')):
            law, line, old, new = row
            length = max(len(old), len(new))
            if follow_up and bucket == 8 and 650 < length <= 1600:
                categories = ['long']
            elif length > 650:
                continue
            elif bucket == 8:
                categories = ['general']
            else:
                categories = follow_up_topics(old, new) if follow_up else topics(old, new)
            for k in categories:
                if k not in seen:
                    pools[k].append(row)
                    seen.add(k)

    for i, counts in enumerate(stats):
        print(i, dict(counts))
    selected = {}
    for k, pool in pools.items():
        n = counts_by_topic[k]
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
    parser.add_argument('--follow-up', action='store_true', help='Draw separate short, long and targeted samples')
    args = parser.parse_args()
    panels(args.before, args.after, args.out, args.follow_up)
