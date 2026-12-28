# Formal Law

The [Israeli lawbook](https://formal-law.github.io/israel/) opens in Hebrew. While there is one book, the public root forwards to that path and preserves existing links. **EN** changes the controls. Press **/** to find a title or use **Contents** for the open law. A section heading links to the section. Each paragraph and code line has a copyable link. The source link goes to the same revision in GitHub.

**Rules in words** presents the definitions in Hebrew using the [Hebrew renderer](https://github.com/formal-law/reader/tree/main/register) and the [Israeli register’s vocabulary](https://github.com/formal-law/israel/tree/main/reader). Follow a term to its definition or input, a section number or appendix heading to the law, or a code line to inspect the rule. The renderer keeps identifiers when vocabulary for a specific declaration is missing. Some rules require the explicit form to show all their conditions. Shared calendar calculations stay in Code. A link to an earlier reading of a helper opens that source line. Each reading has a copyable link.

**Show formal rule** opens the published definition and all its clauses under a reading. Use this to check a participant’s position, a negation or the scope of an exception. The panel uses the original lines from the same code volume as the Code tab, including any declarations or comments between clauses. Line numbers open the surrounding source. Closing the panel leaves the reading in place.

Expand **Referenced inputs and rules** under the code to see each declaration once, in order of first use. In the [two partners example](https://formal-law.github.io/israel/#/חוק-שיפוט-בענייני-התרת-נישואין-מקרים-מיוחדים-וסמכות-בין-לאומית/reading/43), compare the order of applicant and respondent at line 41 with both uses at line 44. Hover over a name or focus it with the keyboard to highlight the corresponding calls and declaration together. The line number opens the full source. An unnamed position in the model will still have only its type.

**Code** opens the law’s Hereby source. Follow a call to its declaration, click a declaration to find calls, or follow a numbered citation back to the text. The book icon beside a definition opens its Hebrew reading. The code icon beside a section finds clauses naming that section. If a number occurs twice, the reader leaves the citation unlinked.

See the [Hebrew wording review](HEBREW.md), [follow-up on participants and dates](HEBREW-TIME.md), [test of participant labels](HEBREW-ROLES.md), [returning to the original fields in lists](HEBREW-LISTS.md) and [names versus assertions](HEBREW-LABELS.md) for paired examples, blind reading exercises, remaining ambiguities and instructions for comparing two exports.

See [inclusive cutoffs and amount comparisons](HEBREW-CUTOFFS.md) for the written resignation example and [the Hereby planner assessment](READING-DESIGN.md) for a trial of reusable roles, vocabulary and date policies.

## Queries

Open **Query** to search one law or the collection. Select a passage before opening the panel to search for that phrase. Results arrive in groups of 40. All searches run locally in a browser worker. A broad search can download all the volumes for the selected view.

| Input | Matches |
| --- | --- |
| Two words separated by a space | Both words in the same paragraph, heading, reading or code line |
| Words in double quotes | A phrase, ignoring differences in case, spacing, Hebrew punctuation and vocalization |
| A leading minus sign | Exclude the following word, phrase or filter |
| `law:` | Part of a title. Quote a multiword title |
| `section:2` | The exact printed number in the text |
| `cites:2` | An explicit section number in the opening clause label, including written endpoints of ranges |
| `rule:` | Part of a definition name, including its clauses |
| `uses:` | Calls to an exact identifier |
| `kind:input` | A code line of type `input`, `rule`, `clause`, `comment` or `other` |

Queries locate source material. They do not evaluate a case. Language models wrote the rules, and no lawyer has reviewed them.

Under `/israel/`, links use `#/directory`, `#/directory/section`, `#/directory/section/paragraph`, `#/directory/reading/line` and `#/directory/code/line`. Paragraphs and lines start at 1. Repeated numbers gain a suffix starting at `~2`. A shared link follows the deployed edition. Later revisions can change numbering or paragraph order. Use the GitHub source link to cite the exact revision.

## Public build

Use Python 3.10 or newer, Git, Node 22.12+ and Lean via elan. The Pages workflow checks out the five public source repositories listed in the root of `release.json`. For a local build, put `lawbook-israel` with its full history, `hereby`, `reader`, `lawbook-tools` and `israel` beside this project at the listed revisions. Use fresh destinations. Run these commands from the site project.

```sh
work=$(mktemp -d)
(cd ../hereby && lake build law)
(cd ../israel && python3 -B tools/publish.py "$work/register")
node ../israel/check-conventions.mjs "$work/register"
node export-readings.mjs "$work/register" "$work/readings.jsonl.gz"
python3 -B check.py
python3 -B assemble.py release.json output --public --source site=. --source lawbook=../lawbook-israel --source readings="$work/readings.jsonl.gz"
node test.mjs
python3 -m http.server --directory output --bind localhost
```

Serve only the output. With Playwright and Chromium installed, run `node browser.cjs SITE_ROOT` with a trailing slash. Set `CHROMIUM` for an alternate browser executable.

Select **GitHub Actions** as the Pages source. The Pages workflow builds on pushes to main and manual dispatch. It checks out the book revision in the root entry of `release.json`, tests the public output and deploys that directory alone. No credentials or GitHub API access are required by readers.

The publisher checks the journal against the Git history before running Hereby. The exporter uses the latest edition of each law, the checked planner where its annotations apply, and the register’s Hebrew grammar and explicit printer. It emits display nodes and local references. Assembly checks the revision, the uncompressed readings digest and each law’s code against `lawbook-israel`. The site loads text, readings and code in separate content-addressed files. Opening a law only needs its text. No generated readings or register files belong in Git.

The export distinguishes the checked sentence planner, structured Hebrew
and the explicit printer. Its vocabulary report counts phrased headings
and identifier calls within structured readings. These counts help locate
gaps. They do not measure fluency. A term followed by smaller text keeps
the participants in declaration order. Select the term to inspect its
definition or input. Inferred grammatical roles can be wrong.

For a new edition, update `book.revision` and the matching `renderer` commits, regenerate the readings and review them. Set `book.readings` to the SHA-256 from `gzip -dc "$work/readings.jsonl.gz" | sha256sum` before assembly.

The release manifest also pins the browser assets. After editing those files, review the root file list and refresh its digests from this directory.

```sh
python3 - <<'PY'
from hashlib import sha256
import json
from pathlib import Path

path = Path('release.json')
release = json.loads(path.read_text())
for entry in [release['/']['gateway'], *release['/']['files'].values()]:
    entry[1] = sha256(Path(entry[0]).read_bytes()).hexdigest()
path.write_text(json.dumps(release, indent=2) + '\n')
PY
```

## Combined offline preview

The combined preview retains the reader at the root and the historical register at its old preview path. The public build uses the root gateway and the new lawbook path only. For an offline rehearsal with those routes, use the frozen artifacts below. Old example fragments and query strings at the root open the example reader in this preview. Run `node browser.cjs SITE_ROOT --preview` to include the older checks.

```sh
python3 -B assemble.py release.json preview --source site=. --source lawbook=../lawbook-israel --source readings="$work/readings.jsonl.gz" --source pages=../dist/pages-dc2fcf8 --source us=../dist/us-4e28a48-f4c898a --source register=../dist/register-final --source examples=../dist/examples-phrasing
```

Keep old manifests and matching artifacts to reproduce a release. The US reader tests rebuild their own directory, which can differ from the frozen bytes. Keep the reading exercise answer key outside the site.
