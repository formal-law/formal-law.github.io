# Formal Law

The public site opens the Israeli lawbook in Hebrew. **EN** changes the controls. Press **/** to find a title or use **Contents** for the open law. A section heading links to the section. Each paragraph and code line has a copyable link. The source link goes to the same revision in GitHub.

**Code** opens the law’s Hereby source. Follow a call to its declaration, click a declaration to find calls, or follow a numbered citation back to the text. The code icon beside a section finds clauses naming that section. If a number occurs twice, the reader leaves the citation unlinked.

## Queries

Open **Query** to search one law or the collection. Select a passage before opening the panel to search for that phrase. Results arrive in groups of 40. All searches run locally in a browser worker. A broad search can download all the text or all the code.

| Input | Matches |
| --- | --- |
| Two words separated by a space | Both words in the same paragraph, heading or code line |
| Words in double quotes | A phrase, ignoring differences in case, spacing, Hebrew punctuation and vocalization |
| A leading minus sign | Exclude the following word, phrase or filter |
| `law:` | Part of a title. Quote a multiword title |
| `section:2` | The exact printed number in the text |
| `cites:2` | An explicit section number in the opening clause label, including written endpoints of ranges |
| `rule:` | Part of a definition name, including its clauses |
| `uses:` | Calls to an exact identifier |
| `kind:input` | A code line of type `input`, `rule`, `clause`, `comment` or `other` |

Queries locate source material. They do not evaluate a case. Language models wrote the rules, and no lawyer has reviewed them.

Links use `#/directory`, `#/directory/section`, `#/directory/section/paragraph` and `#/directory/code/line`. Paragraphs and lines start at 1. Repeated numbers gain a suffix starting at `~2`. A shared link follows the deployed edition. Later revisions can change numbering or paragraph order. Use the GitHub source link to cite the exact revision.

## Public build

Use Python 3.10 or newer, Git and Node 22. Keep a checkout of [lawbook-israel](https://github.com/formal-law/lawbook-israel) beside this project. Choose a fresh destination.

```sh
python3 -B check.py
python3 -B assemble.py release.json output --public --source site=. --source lawbook=../lawbook-israel
node test.mjs
python3 -m http.server --directory output --bind localhost
```

Serve only the output. With Playwright and Chromium installed, run `node browser.cjs SITE_ROOT` with a trailing slash. Set `CHROMIUM` for an alternate browser executable.

Select **GitHub Actions** as the Pages source. The Pages workflow builds on pushes to main and manual dispatch. It checks out the book revision in the root entry of `release.json`, tests the public output and deploys that directory alone. No credentials or GitHub API access are required by readers.

To publish another edition, change `book.revision` to its full commit ID and rebuild. The exporter reads Git objects directly. It takes the title from the first line of each transcription and batches the text and code in separate content-addressed JSON files. Only the named appendix images are included. Do not check generated data into the site repository.

The release manifest also pins the browser assets. After editing those files, review the root file list and refresh its digests from this directory.

```sh
python3 - <<'PY'
from hashlib import sha256
import json
from pathlib import Path

path = Path('release.json')
release = json.loads(path.read_text())
for entry in release['/']['files'].values():
    entry[1] = sha256(Path(entry[0]).read_bytes()).hexdigest()
path.write_text(json.dumps(release, indent=2) + '\n')
PY
```

## Combined offline preview

The older examples, Israeli register and US routes stay separate from the public build. For an offline rehearsal with those routes, use the frozen artifacts below. Old example fragments and query strings at the root open the example reader in this preview. Run `node browser.cjs SITE_ROOT --preview` to include the older checks.

```sh
python3 -B assemble.py release.json preview --source site=. --source lawbook=../lawbook-israel --source pages=../dist/pages-dc2fcf8 --source us=../dist/us-4e28a48-f4c898a --source register=../dist/register-final --source examples=../dist/examples-phrasing
```

Keep old manifests and matching artifacts to reproduce a release. The US reader tests rebuild their own directory, which can differ from the frozen bytes. Keep the reading exercise answer key outside the site.
