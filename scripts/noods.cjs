const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const base = (process.env.ORIGIN || "http://127.0.0.1:1111") + "/projects/live-noods/";
const routes = ["", "menu/", "tonight/", "souvenirs/"];

async function proof() {
  const browser = await chromium.launch();
  try {
    for (const width of [375, 768, 1440]) {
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
        await page.screenshot({path: "/tmp/noods-" + width + "-" + i + ".jpg", fullPage: true});
        await page.keyboard.press("Tab");
        assert(await page.locator(".skip:focus-visible").count());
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
  } finally {
    await browser.close();
  }
}
proof().catch(error => { console.error(error); process.exitCode = 1; });
