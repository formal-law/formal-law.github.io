# Formal Law reading room

This is an offline site assembly rehearsal. The release manifest lists every browser asset and its SHA-256 digest. The examples support joint questions, shared subjects and links to library fields. The eight offline English and Hebrew exercises live under `examples/reading/`. Keep the answer key outside the site. The Israeli route reads the verified register. Its pinned index lists the digest of every edition. The assembler adds a link to the earlier illustrated Pages release in `israel/archive/`. The US reader and guide are local previews.

Use Python 3.10 or newer. Run `python3 -B check.py` to check route independence, rollback and rejection of mismatched bytes. Supply the source directories from the manifest and a new output path.

Use the frozen US artifacts under `dist/` for this release. Running the US reader tests rebuilds `lawbook-us/build/` with the current renderer. That output can pass every case and still differ from the bytes pinned in `release.json`.

```sh
python3 -B assemble.py release.json output --source site=. --source pages=../dist/pages-dc2fcf8 --source us=../dist/us-4e28a48-f4c898a --source register=../dist/register-final --source examples=../dist/examples-phrasing
```

Serve only the assembled output. Keep old manifests and matching artifacts to reproduce a previous release. Root queries and fragments continue to open the example reader. An old domain needs a separate compatibility route under its owner's control.

With Playwright and Chromium installed, run `node browser.cjs SITE_ROOT` against the served output. Include a trailing slash. Set `CHROMIUM` for an alternate browser executable. The smoke test checks navigation, mobile width, deep links and page errors.
