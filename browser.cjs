const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function check(browser, root) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto(root, {waitUntil: "networkidle"});
  await page.waitForSelector('article .paragraph');
  const oldRoot = root;
  if (!process.argv.includes('--preview') && !root.endsWith('/israel/')) {
    root += 'israel/';
    assert.equal(page.url(), root);
  }
  const title = await page.locator('h1').innerText();
  assert(title);
  assert.equal(await page.locator('.law[aria-current]').count(), 1);
  // Check the glyph positions, since the DOM order alone cannot test bidi layout.
  async function checkNumber() {
    assert(await page.locator('.number').first().evaluate(number => {
      const text = number.firstChild;
      const x = i => {
        const range = new Range();
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        return range.getBoundingClientRect().x;
      };
      return text.data.endsWith('.') && x(text.length - 1) < x(0);
    }));
  }
  await checkNumber();
  await page.click('#readingTab');
  await page.waitForSelector('.passage .wording strong');
  const first = page.locator('.passage').first();
  const href = await first.locator('.copy').getAttribute('href');
  const term = (await first.locator('strong').first().innerText()).match(/\p{L}+/u)[0];
  const toggle = first.locator('.compareRule');
  const panel = first.locator('.excerpt');
  const before = page.url();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(await toggle.getAttribute('aria-controls'), await panel.getAttribute('id'));
  // When the code fetch fails, retry in place and preserve the reading link.
  await page.route('**/volumes/*.json', route => route.abort(), {times: 1});
  await toggle.press('Enter');
  await first.locator('.retryCode').click();
  await panel.locator('.clause').first().waitFor();
  assert.equal(page.url(), before);
  const comparison = await panel.locator('code').allTextContents();
  const lineNumbers = await panel.locator('.lineNo').allTextContents();
  assert.equal(await panel.locator('[id]').count(), 0);
  const references = panel.locator('.references');
  const summary = references.locator('summary');
  assert.equal(await references.locator('code').count(), 0);
  await summary.press('Enter');
  await references.locator('code').first().waitFor();
  const declarations = await references.locator('code').allTextContents();
  const targets = await references.locator('.lineNo').allTextContents();
  assert.equal(new Set(targets).size, targets.length);
  const call = panel.locator('.clause .call[data-declaration="' + targets[0] + '"]').first();
  assert.equal(await call.getAttribute('title'), declarations[0]);
  await call.focus();
  assert.equal(await references.locator('.related .lineNo').innerText(), targets[0]);
  await summary.focus();
  assert.equal(await panel.locator('.related').count(), 0);
  await references.locator('.definition').first().hover();
  assert(await call.evaluate(a => a.classList.contains('related')));
  assert.equal(page.url(), before);
  await toggle.click();
  assert(await panel.isHidden());
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await first.locator('.ruleSource').click();
  await page.waitForSelector('.rule.selected');
  const full = await page.locator('.listing .line code').allTextContents();
  assert.deepEqual(comparison, lineNumbers.map(n => full[Number(n) - 1]));
  assert.deepEqual(declarations, targets.map(n => full[Number(n) - 1]));
  assert.equal(await page.locator('#readingTab').getAttribute('href'), href);
  await page.click('.rule.selected .readRule');
  await page.waitForSelector('.passage.selected');
  await page.reload();
  await page.waitForSelector('.passage.selected');
  assert.equal(page.url(), root + href);
  await page.click('#ask');
  assert.equal(await page.inputValue('#target'), 'reading');
  await page.fill('#question', term);
  await page.click('#run');
  await page.waitForSelector('.result[href*="/reading/"]');
  assert.equal(await page.locator('.result').first().getAttribute('href'), href);
  await page.click('#dismiss');
  await page.locator('.passage.selected .sectionRef').first().click();
  await page.waitForSelector('.heading.selected');
  const destination = await page.locator('.paragraph .copy').nth(1).getAttribute('href');
  await page.goto(oldRoot + destination);
  await page.waitForSelector('.paragraph.selected');
  assert.equal(page.url(), root + destination);
  await page.reload();
  await page.waitForSelector('.paragraph.selected');
  assert.equal(await page.locator('.paragraph.selected').getAttribute('id'), destination.slice(1));

  await page.locator('#contents').click();
  await page.locator('.entry').first().click();
  await page.waitForSelector('.heading.selected');
  await page.locator('#ask').click();
  const section = await page.locator('.section').first().getAttribute('data-section');
  await page.locator('#question').fill('section:' + section);
  await page.locator('#run').click();
  await page.waitForSelector('.result');
  await page.locator('.result').first().click();
  await page.locator('#question').fill('kind:rule');
  await page.locator('#question').press('Enter');
  await page.locator('.result[href*="/code/"]').first().click();
  await page.waitForSelector('.rule.selected');
  await page.locator('#dismiss').click();
  await page.locator('a.call').first().click();
  await page.waitForSelector('.selected .definition');
  await page.locator('a.citation').first().click();
  await page.waitForSelector('.heading.selected');

  await page.locator('#books').click();
  const second = await page.locator('.law').nth(1).innerText();
  await page.locator('#find').fill(second);
  await page.locator('#links a').first().click();
  await page.waitForFunction(t => document.querySelector('h1')?.innerText === t, second);
  await page.goBack();
  await page.waitForFunction(t => document.querySelector('h1')?.innerText === t, title);

  await page.setViewportSize({width: 375, height: 780});
  await page.locator('#library').waitFor({state: 'hidden'});
  for (const id of ['menu', 'menu', 'ask', 'dismiss', 'language']) {
    await page.locator('#' + id).click();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.waitForSelector('html[lang=en] .paragraph');
  assert.equal(await page.locator('article').getAttribute('dir'), 'rtl');
  await checkNumber();
  await page.click('#readingTab');
  await page.waitForSelector('.passage');
  await first.getByRole('button', {name: 'Show formal rule'}).click();
  await panel.locator('.clause').first().waitFor();
  await references.getByText('Referenced inputs and rules').click();
  await references.locator('code').first().waitFor();
  assert(await panel.evaluate(n => n.scrollWidth <= n.clientWidth));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('RTL numbering, readings, law, paragraph, table of contents, query, definition, citation, history and mobile controls.');
  // The source remains addressable when a helper leaves the reading list.
  const helper = await page.evaluate(async () => {
    const {laws} = await (await fetch('./catalog.json')).json();
    const law = laws.find(item => item.library?.length);
    if (law) return '#/' + encodeURIComponent(law.id) + '/reading/' + law.library[0];
  });
  if (helper) {
    await page.goto(oldRoot + helper);
    await page.waitForSelector('.libraryRule.selected');
    assert.equal(page.url(), root + helper.replace('/reading/', '/code/'));
    assert.equal(await page.locator('.libraryRule .readRule').count(), 0);
    await page.click('#readingTab');
    await page.waitForSelector('.passage');
    assert.equal(await page.locator('.passage .copy[href="'+helper+'"]').count(), 0);
    console.log('Old calculation link opens Code and the reading omits shared arithmetic.');
  }
  assert.deepEqual(errors, []);
  if (!process.argv.includes('--preview')) return;
  await page.setViewportSize({width: 1280, height: 850});
  for (const suffix of ["israel/#lost", "israel/archive/?lang=en", "us/", "us/guide/#handover", "?lang=en#responses"]) {
    await page.goto(root + suffix, {waitUntil: "networkidle"});
    if (suffix.startsWith("?")) assert.equal(page.url(), root + "examples/" + suffix);
    assert((await page.locator("body").innerText()).length > 100);
    console.log(await page.title());
  }
  const query = "#filing?ask=credit.personal(Ada,licence)&ask=duty.met(Ada,licence)&ask=duty.met(Bo,licence)";
  await page.setViewportSize({width: 375, height: 780});
  await page.goto(root + query);
  await page.waitForSelector(".qJoint tbody button");
  assert.equal(page.url(), root + "examples/" + query);
  assert.equal(await page.locator(".qJoint tbody tr:has(button)").count(), 4);
  await page.locator(".qJoint tbody button").first().click();
  assert.equal(await page.locator(".qJoint tbody tr:visible").count(), 5);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.goto(root + "examples/reading/B-he.html");
  assert.equal(await page.getAttribute("html", "dir"), "rtl");
  assert.equal(await page.locator("fieldset").count(), 16);
  assert.equal(await page.locator("form[action]").count(), 0);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log("Joint answers and a Hebrew reading sheet.");
  assert.deepEqual(errors, []);
}

(async () => {
  const root = new URL(process.argv[2]).href;
  assert(root.endsWith("/"), "Supply the site root with a trailing slash");
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try { await check(browser, root); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
