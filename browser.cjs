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
  const links = await page.locator("nav a").evaluateAll(items => items.map(item => item.href));
  assert.deepEqual(links, ["israel/", "us/", "us/guide/", "examples/"].map(route => root + route));
  await page.setViewportSize({width: 375, height: 780});
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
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
