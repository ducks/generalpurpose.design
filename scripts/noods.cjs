const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const routes = ["", "menu/", "tonight/", "souvenirs/"];

async function proof(browser, origin, output) {
  const base = origin + "/live-noods/";
  const brief = origin + "/projects/live-noods/";
  fs.mkdirSync(output, { recursive: true });
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 880 },
      javaScriptEnabled: false,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("response", response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    const titles = new Set();
    for (const [i, path] of routes.entries()) {
      const url = base + path;
      assert.equal((await page.goto(url)).status(), 200);
      assert.equal((await page.reload()).status(), 200);
      titles.add(await page.title());
      assert.equal(await page.locator("h1").count(), 1);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert(await page.evaluate(() => [...document.images].every(img => img.naturalWidth)));
      await page.screenshot({path: output + "/noods-" + width + "-" + i + ".jpg", fullPage: true});
      await page.keyboard.press("Tab");
      assert(await page.locator("header a:focus-visible").count());
      if (path === "menu/") {
        const choices = page.locator(".portraits input");
        const active = page.locator(".portraits figure:visible");
        assert.equal(await choices.count(), 5);
        for (const j of [1, 2, 3, 4, 0]) {
          await page.locator(".portraits label").nth(j).click();
          assert.equal(await active.count(), 1);
          assert.equal(await active.locator("img").getAttribute("src"),
            "../food/" + await choices.nth(j).getAttribute("id") + ".webp");
        }
        await choices.first().focus();
        await page.keyboard.press("ArrowRight");
        assert(await choices.nth(1).isChecked());
        assert(await page.locator(".portraits label:has(:focus-visible)").count());
        await page.keyboard.press("ArrowLeft");
        assert(await choices.first().isChecked());
      }
      const day = page.locator('input[value="day"]');
      const night = page.locator('input[value="night"]');
      const photo = page.locator(".roadside");
      const hero = i === 0 ? await photo.boundingBox() : null;
      if (hero) assert.match(await photo.evaluate(el => getComputedStyle(el).backgroundImage), /roadside-night\.webp/);
      const frameColors = () => page.locator("header, footer").evaluateAll(
        nodes => nodes.map(node => getComputedStyle(node).backgroundColor));
      assert.deepEqual(await frameColors(), Array(2).fill("rgb(10, 7, 6)"));
      await night.focus();
      await page.keyboard.press("ArrowLeft");
      assert(await day.isChecked());
      if (hero) {
        assert.deepEqual(await photo.boundingBox(), hero);
        assert.match(await photo.evaluate(el => getComputedStyle(el).backgroundImage), /roadside-day\.webp/);
        await page.evaluate(async () => {
          const image = new Image();
          image.src = "./roadside-day.webp";
          await image.decode();
        });
      }
      assert.deepEqual(await frameColors(), Array(2).fill("rgb(255, 240, 206)"));
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
        "rgb(255, 240, 206)");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.screenshot({path: output + "/noods-day-" + width + "-" + i + ".jpg", fullPage: true});
      await page.keyboard.press("ArrowRight");
      assert(await night.isChecked());
      for (const region of ["header", "footer"]) {
        const links = page.locator(region + " nav a");
        assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => a.href)),
          routes.map(r => base + r));
        assert.equal(await links.nth(i).getAttribute("aria-current"), "page");
        const next = (i + (region === "header" ? 1 : 3)) % 4;
        await links.nth(next).click();
        await page.waitForURL(base + routes[next]);
        await page.goBack();
        assert.equal(page.url(), url);
        await page.goForward();
        assert.equal(page.url(), base + routes[next]);
        await page.goBack();
      }
    }
    assert.equal(titles.size, 4);
    assert.deepEqual(errors, []);
    await page.close();
    console.log("No-JS navigation passed at", width);
  }
  const tab = await browser.newPage();
  await tab.goto(brief);
  await tab.click(".frontage label:first-of-type");
  assert(await tab.locator(".frontage .day").isVisible());
  await tab.keyboard.press("ArrowRight");
  assert(await tab.locator(".frontage .night").isVisible());
  await tab.click(".brief-intro .primary");
  await tab.waitForURL(base);
  assert(await tab.locator('input[value="night"]').isChecked());
  await tab.locator(".lighting label").first().click();
  for (const route of routes) {
    await tab.goto(base + route);
    assert(await tab.locator('input[value="day"]').isChecked());
  }
  await tab.locator(".lighting label").last().click();
  await tab.goBack();
  assert(await tab.locator('input[value="night"]').isChecked());
  await tab.click("footer > a");
  await tab.waitForURL(brief);
  for (const path of routes.slice(1)) {
    await tab.goto(brief + path);
    await tab.waitForURL(base + path);
  }
  assert.equal((await tab.goto(base + "missing/")).status(),404);
  assert.equal(await tab.textContent("h1"), "Off the bill");
  console.log("Day/night preference persists across pages and browser history");
}

module.exports = proof;
if (require.main === module) {
  const origin = process.env.PROOF_HOST || process.env.ORIGIN || "http://127.0.0.1:14131";
  chromium.launch({ executablePath: process.env.CHROMIUM }).then(async browser => {
    try {
      await proof(browser, origin, process.env.PROOFS || "docs/screenshots");
    } finally {
      await browser.close();
    }
  }).catch(error => { console.error(error); process.exitCode = 1; });
}
