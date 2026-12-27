"""Export only the reading files at a pinned lawbook-israel commit."""
from hashlib import sha256
import json
import re
import subprocess


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()


def snapshot(repo, revision):
    """Read Git objects so uncommitted edits and untracked files stay private."""
    if not re.fullmatch(r'[a-f0-9]{40}', revision):
        raise ValueError('Expected a full book revision')
    git = ['git', '-C', repo]
    tree = subprocess.check_output([*git, 'ls-tree', '-rz', revision])
    files = {}
    for entry in tree.split(b'\0')[:-1]:
        metadata, path = entry.decode().split('\t', 1)
        mode, kind, oid = metadata.split()
        if path.split('/')[-1] not in ('text.he.txt', 'rules.law', 'תוספת.png'):
            continue
        if mode != '100644' or kind != 'blob' or not re.fullmatch(r'[\w-]+/[^/]+', path):
            raise ValueError(f'Invalid book file {path}')
        slug, name = path.split('/')
        files.setdefault(slug, {})[name] = oid
    if not files:
        raise ValueError('Empty lawbook')
    with subprocess.Popen([*git, 'cat-file', '--batch'], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as batch:
        def read(oid):
            batch.stdin.write(oid.encode() + b'\n')
            batch.stdin.flush()
            found, kind, size = batch.stdout.readline().decode().split()
            data = batch.stdout.read(int(size))
            if (found != oid or kind != 'blob' or len(data) != int(size)
                    or batch.stdout.read(1) != b'\n'):
                raise ValueError('Incomplete Git object')
            return data

        for slug, paths in files.items():
            if not {'text.he.txt', 'rules.law'} <= paths.keys():
                raise ValueError(f'Incomplete law {slug}')
            yield slug, {name: read(oid) for name, oid in paths.items()}


def group(slug):
    if slug.startswith('חוק-יסוד-'):
        return 'basic'
    if slug.startswith('חוק-'):
        return 'acts'
    if slug.startswith('פקודת-'):
        return 'ordinances'
    return 'other'


def publish(repo, book, dest):
    """Batch small files for book-wide queries. Text and code load independently."""
    folder = dest / 'volumes'
    folder.mkdir()
    laws, buckets = [], {'text': {}, 'code': {}}
    sizes = dict.fromkeys(buckets, 0)

    def flush(key):
        if not buckets[key]:
            return
        data = encode(buckets[key])
        filename = sha256(data).hexdigest() + '.json'
        (folder / filename).write_bytes(data)
        for law in laws:
            if law['id'] in buckets[key]:
                law[key] = filename
        buckets[key].clear()
        sizes[key] = 0

    for slug, files in snapshot(repo, book['revision']):
        title = files['text.he.txt'].decode().splitlines()[0].strip()
        if not title:
            raise ValueError(f'Empty title {slug}')
        law = dict(id=slug, title=title, group=group(slug))
        if 'תוספת.png' in files:
            image = files['תוספת.png']
            if not image.startswith(b'\x89PNG\r\n\x1a\n'):
                raise ValueError('Invalid appendix')
            law['image'] = sha256(image).hexdigest() + '.png'
            (folder / law['image']).write_bytes(image)
        laws.append(law)
        for key, name in [('text', 'text.he.txt'), ('code', 'rules.law')]:
            data = files[name]
            if sizes[key] + len(data) > 768 * 1024:
                flush(key)
            buckets[key][slug] = data.decode()
            sizes[key] += len(data)
    for key in buckets:
        flush(key)
    order = ['basic', 'acts', 'ordinances', 'other']
    laws.sort(key=lambda law: (order.index(law['group']), law['id']))
    (dest / 'catalog.json').write_bytes(encode(dict(**book, laws=laws)))
