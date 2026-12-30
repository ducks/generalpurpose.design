const assert = require("node:assert/strict");
const fs = require("node:fs");
const host = (process.env.PROOF_HOST || "http://127.0.0.1:14123") + "/projects/general-purpose-design";
const output = process.env.PROOFS || "docs/screenshots";
const routes = [
  "study/",
  "manual/",
  "patterns/",
  "patterns/navigation/",
  "patterns/failure/",
  "examples/tributary/",
  "brief/",
];

async function verify(browser) {
  fs.mkdirSync(output, { recursive: true });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(new URL("/projects/", host).href);
  await page.click('.entry[href="/projects/general-purpose-design/"]');
  assert.equal(page.url(), host + "/");
  const preview = page.frameLocator(".studio-proof iframe");
  await page.locator(".studio-proof").scrollIntoViewIfNeeded();
  await preview.locator(".hero .primary").click();
  await preview.locator('.entry[href="/projects/general-purpose-design/"]').click();
  await preview.locator(".brief-intro").waitFor();
  assert.equal(await preview.locator("iframe").count(), 0);
  await page.click(".proof-bar button");
  await preview.locator(".hero").waitFor();
  await page.locator("#duck-size").focus();
  await page.keyboard.press("Home");
  assert.equal(await page.locator(".ducks img").first().evaluate(img => img.width), 16);
  await page.keyboard.press("End");
  assert.equal(await page.locator(".duck-test output").textContent(), "120 px");
  await page.click(".brief-intro .primary");
  assert.equal(page.url(), new URL("/", host).href);
  await page.goto(host + "/");
  await page.click('footer a[href="/projects/"]');
  assert.equal(page.url(), new URL("/projects/", host).href);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      await page.goto(host + "/");
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.locator(".studio-proof").scrollIntoViewIfNeeded();
      await preview.locator(".hero").waitFor();
      await preview.locator("body").evaluate(() => document.fonts.ready);
      assert(await preview.locator("html").evaluate(el => el.scrollWidth === el.clientWidth));
      await page.screenshot({
        path: output + "/studio-brief-" + width + "-" + colorScheme + ".jpg",
        fullPage: true,
      });
      if (width === 1440 && colorScheme === "dark")
        await page.pdf({ path: output + "/studio-brief.pdf", format: "A4", printBackground: true });
      for (const route of routes) {
        await page.goto(host + "/" + route);
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          colorScheme,
        );
        assert.equal(
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all([...document.images].map((i) => i.decode()));
            return document.documentElement.scrollWidth;
          }),
          width,
          route,
        );
        const name = route.replaceAll("/", "-") || "cover";
        await page.screenshot({
          path: output + "/" + width + "-" + colorScheme + "-" + name + ".jpg",
          fullPage: true,
        });
        if (width === 1440 && colorScheme === "dark")
          await page.pdf({
            path: output + "/" + name + ".pdf",
            format: "A4",
            printBackground: true,
          });
      }
    }
    console.log("Checked", width);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(host + "/patterns/navigation/");
  await page.reload();
  await page.keyboard.press("Tab");
  assert(await page.locator(".skip:focus").isVisible());
  await page.keyboard.press("Enter");
  assert(await page.locator("main:focus").isVisible());
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForURL(host + "/patterns/");
  await page.goBack();
  assert.equal(page.url(), host + "/patterns/navigation/");
  const mode = page.locator("#mode");
  await mode.selectOption("light");
  await page.reload();
  assert.equal(await mode.inputValue(), "light");
  await mode.selectOption("system");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.goto(host + "/brief/");
  const brief = await page.textContent("pre");
  const download = page.waitForEvent("download");
  await page.click("[download]");
  assert.equal(fs.readFileSync(await (await download).path(), "utf8"), brief);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.copied = text;
        },
      },
      configurable: true,
    }),
  );
  await page.click("#copy");
  assert.equal(await page.evaluate(() => window.copied), brief);
  assert.equal(await page.textContent("[role=status]"), "Copied");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new DOMException("Denied", "NotAllowedError");
        },
      },
    }),
  );
  await page.click("#copy");
  assert.equal(
    await page.evaluate(() => getSelection().toString().trim()),
    brief.trim(),
  );
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error();
      },
    }),
  );
  await page.reload();
  await mode.selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.deepEqual(errors, []);
  for (const colorScheme of ["light", "dark"]) {
    const plain = await browser.newPage({
      javaScriptEnabled: false,
      colorScheme,
    });
    await plain.goto(host + "/study/");
    assert(
      (
        await plain
          .locator(".fan")
          .evaluate((el) => getComputedStyle(el).backgroundImage)
      ).includes("fan-" + colorScheme),
    );
    await plain.click("nav a[href$='/brief/']");
    assert.equal(await plain.textContent("pre"), brief);
    assert(await plain.locator("[download]").isVisible());
  }
  assert.equal((await page.goto(host + "/does-not-exist/")).status(), 404);
}

module.exports = verify;
