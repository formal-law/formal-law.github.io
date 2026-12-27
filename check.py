"""Exercise a route update, rollback and rejection of changed artifacts."""
from hashlib import sha256
import gzip
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from assemble import assemble, public_routes
from lawbook import load_readings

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
    site = dict(original['/'], publicPath='israel', gateway=route('gateway')['files']['index.html'])
    assemble(public_routes(dict(original, **{'/':site})), inputs, root/'public')
    assert (root/'public/index.html').read_bytes() == b'gateway'
    assert (root/'public/israel/index.html').read_bytes() == b'home'
    assert not (root/'public/examples').exists()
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
    archive = root/'readings.jsonl.gz'
    data = b'{"revision":"A"}\n{"id":"one","rules":[]}\n'
    book = dict(revision='A', readings=sha256(data).hexdigest())
    archive.write_bytes(gzip.compress(data))
    assert set(load_readings(archive, book)) == {'one'}
    for changed, message in [(data.replace(b'"A"', b'"B"'), 'Wrong reading revision'),
                             (data.replace(b'"one"', b'"two"'), 'Changed readings')]:
        archive.write_bytes(gzip.compress(changed))
        try:
            load_readings(archive, book)
        except ValueError as e:
            assert message in str(e)
        else:
            raise AssertionError('Mismatched readings accepted')
print('Route update, rollback and rejection of changed artifacts and readings passed.')
