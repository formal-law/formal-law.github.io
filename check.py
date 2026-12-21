"""Exercise a route update, rollback and rejection of changed artifacts."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from assemble import assemble

def files(root):
    return {p.relative_to(root): p.read_bytes() for p in root.rglob('*') if p.is_file()}

with TemporaryDirectory() as tmp:
    root = Path(tmp)
    inputs = {'release':root}
    def route(name):
        data = name.encode()
        (root/name).write_bytes(data)
        return dict(source='release', files={'index.html':[name, sha256(data).hexdigest()]})
    original = {'/':route('home'), 'examples':route('old'), 'israel':route('book')}
    updated = dict(original, examples=route('new'))
    assemble(original, inputs, root/'first')
    assemble(updated, inputs, root/'second')
    assemble(original, inputs, root/'restored')
    before, after = files(root/'first'), files(root/'second')
    assert before == files(root/'restored')
    assert before.keys() == after.keys()
    assert [p for p in before if before[p]!=after[p]] == [Path('examples/index.html')]
    (root/'book').write_bytes(b'other')
    try:
        assemble(updated, inputs, root/'broken')
    except ValueError as e:
        assert 'Changed artifact' in str(e)
    else:
        raise AssertionError('Changed artifact accepted')
    assert not (root/'broken').exists()
print('Independent route update, rollback and rejection of a changed artifact passed.')
