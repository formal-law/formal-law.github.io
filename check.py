"""Exercise a route update, rollback and rejection of changed artifacts."""
from hashlib import sha256
import json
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
    # The pinned catalogue must also protect the independently loaded editions.
    payload = b'edition'
    digest = sha256(payload).hexdigest()
    blob = root/'data'/(digest+'.gz')
    blob.parent.mkdir()
    blob.write_bytes(payload)
    index = json.dumps(dict(pin='A',books=[dict(editions=[dict(file=digest)])])).encode()
    (root/'catalogue').write_bytes(index)
    register = route('reading')
    register['editions'] = 'A'
    register['files']['index.json'] = ['catalogue',sha256(index).hexdigest()]
    assemble({'register':register},inputs,root/'valid')
    assert (root/'valid/register/data'/blob.name).read_bytes() == payload
    blob.write_bytes(b'unlisted revision')
    try:
        assemble({'register':register},inputs,root/'mismatch')
    except ValueError as e:
        assert 'Changed artifact' in str(e)
    else:
        raise AssertionError('Changed edition accepted')
    assert not (root/'mismatch').exists()
print('Independent route update, rollback and rejection of a changed artifact passed.')
