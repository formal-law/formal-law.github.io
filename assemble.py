"""Assemble a static site from explicit, hashed files in a release manifest."""
import argparse
from hashlib import sha256
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from lawbook import publish

def relative(path):
    p = Path(path)
    if p.is_absolute() or not p.parts or '..' in p.parts or p.as_posix() != path:
        raise ValueError(f'Invalid release path {path}')
    return p

def public_routes(manifest):
    """Keep the private rehearsal's historical register out of the public URL."""
    reader = manifest['/']
    if 'publicPath' not in reader:
        return {'/': reader}
    root = dict(source=reader['source'], files={'index.html': reader['gateway']})
    return {'/': root, relative(reader['publicPath']).as_posix(): reader}


def assemble(manifest, sources, output):
    if output.exists() or output.is_symlink():
        raise ValueError('Choose a new destination')
    with TemporaryDirectory(dir=output.parent) as work:
        stage = Path(work)/'site'
        stage.mkdir()
        for route, release in manifest.items():
            dest = stage if route == '/' else stage/relative(route)
            base = sources[release['source']].resolve()
            if 'index.html' not in release['files']:
                raise ValueError(f'Missing entry point for {route}')
            def install(name, src, digest):
                path = (base/relative(src)).resolve(strict=True)
                if not path.is_relative_to(base):
                    raise ValueError(f'Outside source root {src}')
                data = path.read_bytes()
                if sha256(data).hexdigest() != digest:
                    raise ValueError(f'Changed artifact {src}')
                target = dest/relative(name)
                if name=='index.html' and release.get('archive'):
                    data=data.replace(b'<meta charset="utf-8">', b'<meta charset="utf-8"><meta name="archive">', 1)
                if route == '/' and name == 'index.html' and 'examples' in manifest:
                    # Historical Hereby links belong to the combined offline preview only.
                    data = data.replace(b'<!-- preview routes -->', (
                        b'<script>if(!location.hash.startsWith("#/") && (location.hash || location.search))'
                        b'location.replace("./examples/"+location.search+location.hash)</script>'))
                target.parent.mkdir(exist_ok=True, parents=True)
                with target.open('xb') as stream:
                    stream.write(data)
            for name, (src, digest) in release['files'].items():
                install(name, src, digest)
            if 'book' in release:
                publish(sources['lawbook'], release['book'], dest, sources.get('readings'))
            # Only allow content-addressed edition files from the pinned index.
            if release.get('editions'):
                index = json.loads((dest/'index.json').read_bytes())
                if index['pin'] != release['editions']:
                    raise ValueError('Wrong register revision')
                for book in index['books']:
                    for edition in book['editions']:
                        digest=edition['file']
                        if not re.fullmatch('[a-f0-9]{64}',digest):
                            raise ValueError('Invalid edition hash')
                        path=f'data/{digest}.gz'
                        install(path,path,digest)
        (stage/'.nojekyll').touch()
        stage.rename(output)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('destination', type=Path)
    parser.add_argument('--source', action='append', default=[], metavar='NAME=DIR')
    parser.add_argument('--public', action='store_true',
                        help='Build only the lawbook, excluding private preview routes')
    args = parser.parse_args()
    sources = {name:Path(path) for name,path in (pair.split('=',1) for pair in args.source)}
    manifest = json.loads(args.manifest.read_text())
    if args.public:
        manifest = public_routes(manifest)
    assemble(manifest, sources, args.destination)
