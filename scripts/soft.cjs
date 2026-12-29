const assert = require("node:assert/strict");
const fs = require("node:fs");
const routes = [
  "",
  "brief/",
  "manual/",
  "patterns/",
  "examples/",
  "examples/tributary/",
  "examples/soft-serve/",
  "404.html",
  "projects/",
  "about/",
  "colophon/",
];

module.exports = async function verify(browser, host, output) {
  fs.mkdirSync(output, { recursive: true });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const width of [320, 390, 768, 1024, 1280, 1536]) {
    await page.setViewportSize({ width, height: width === 1536 ? 1024 : 844 });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      for (const route of routes) {
        const url = host + "/" + route;
        assert.equal((await page.goto(url)).status(), 200, url);
        assert.equal(page.url(), url);
        const report = await page.evaluate(async () => {
          await document.fonts.ready;
          for (const face of ["20px v", "20px a", "bold 20px a", "20px m"]) {
            const loaded = await document.fonts.load(face);
            if (!loaded.some((font) => font.status === "loaded" && font.family !== "displayFallback"))
              throw Error("Missing webfont " + face);
          }
          await Promise.all([...document.images].map((i) => i.decode()));
          return {
            width: document.documentElement.scrollWidth,
            mode: document.documentElement.dataset.scheme,
            studio: !!document.querySelector(".hero, .studio-cover"),
            art: performance
              .getEntriesByType("resource")
              .filter((r) => r.name.includes("/studio-"))
              .map((r) => r.name),
            lines: document.querySelector(".hero")
              ? Math.round(
                  document.querySelector("h1").offsetHeight /
                    parseFloat(
                      getComputedStyle(document.querySelector("h1")).lineHeight,
                    ),
                )
              : 0,
          };
        });
        assert.equal(report.mode, colorScheme, url);
        assert.equal(report.width, width, url);
        assert.equal(report.lines, route ? 0 : 3, url);
        assert.deepEqual(
          report.art,
          !report.studio
            ? []
            : [
                host +
                  "/soft/studio-" +
                  (colorScheme === "dark" ? "night" : "day") +
                  ".webp",
              ],
        );
        if (route === "projects/") {
          const records = page.locator(".project-record");
          const tops = await records.evaluateAll((items) =>
            items.map((item) => item.getBoundingClientRect().top),
          );
          assert(tops.length >= 2 && tops.every((top, i) => !i || top > tops[i - 1]));
        }
        const stem =
          output +
          "/" +
          (route.replaceAll("/", "-") || "home-") +
          colorScheme +
          "-" +
          width;
        const reference = !route && [390, 1536].includes(width);
        await page.screenshot({
          path: stem + (reference ? ".png" : ".jpg"),
          fullPage: true,
        });
        if (
          width === 1536 &&
          colorScheme === "dark" &&
          ["", "projects/", "brief/", "manual/", "patterns/"].includes(route)
        )
          await page.pdf({
            path: stem + ".pdf",
            format: "A4",
            printBackground: true,
          });
      }
    }
    console.log("Soft Serve", width);
  }
  await page.setViewportSize({ width: 2560, height: 1600 });
  await page.goto(host + "/");
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    await page.waitForSelector('html[data-scheme="' + colorScheme + '"]');
    const hero = await page.locator(".hero").boundingBox();
    assert.equal(hero.x, 320);
    assert.equal(hero.width, 1920);
    const paper = await page
      .locator("html")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.equal(
      paper,
      colorScheme === "dark" ? "rgb(40, 40, 40)" : "rgb(255, 237, 209)",
    );
    await page.screenshot({ path: output + "/wide-" + colorScheme + ".jpg" });
  }
  await page.setViewportSize({ width: 1536, height: 1024 });
  assert.deepEqual(await page.locator("header nav a").allTextContents(), [
    "Projects",
    "Brief",
    "About",
    "Colophon",
  ]);
  for (const slug of ["about", "projects", "brief", "colophon"]) {
    await page.click('header nav a[href="/' + slug + '/"]');
    assert.equal(page.url(), host + "/" + slug + "/");
    assert.equal(
      await page
        .locator('header nav [aria-current="page"]')
        .getAttribute("href"),
      "/" + slug + "/",
    );
  }
  await page.click(".brand");
  const [tab] = await Promise.all([
    page.context().waitForEvent("page"),
    page.locator(".hero .primary").click({ modifiers: ["ControlOrMeta"] }),
  ]);
  await tab.waitForURL(host + "/projects/");
  await tab.close();
  await page.goto(host + "/patterns/");
  const accent = page.locator('[data-swatch="accent"] + code');
  assert.equal(await accent.textContent(), "#FE8019");
  await page.fill("#notice", "Open by appointment");
  await page.click("#scheme");
  assert.equal(await accent.textContent(), "#BC390D");
  assert.equal(await page.inputValue("#notice"), "Open by appointment");
  await page.click("#scheme");
  await page.click('a[href="/examples/"]');
  await page.locator(".entry").first().click();
  assert.equal(page.url(), host + "/examples/tributary/");
  await page.goBack();
  await page.goForward();
  await page.reload();
  assert.equal(page.url(), host + "/examples/tributary/");
  await page.keyboard.press("Tab");
  assert(await page.locator(".skip:focus-visible").count());
  await page.keyboard.press("Enter");
  assert(await page.locator("main:focus").count());
  assert.equal(page.url(), host + "/examples/tributary/");
  await page.click("#scheme");
  await page.click('footer a[href="/colophon/"]');
  await page.click('a[href="/patterns/"]');
  const mode = () => page.locator("html").getAttribute("data-scheme");
  assert.equal(await mode(), "light");
  await page.click("#system");
  assert.equal(await mode(), "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForSelector('html[data-scheme="light"]');
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error();
      },
    }),
  );
  await page.reload();
  await page.click("#scheme");
  assert.equal(await mode(), "dark");
  for (const colorScheme of ["light", "dark"]) {
    const plain = await browser.newPage({
      javaScriptEnabled: false,
      colorScheme,
    });
    await plain.goto(host + "/");
    const art = await plain
      .locator(".hero")
      .evaluate((el) => getComputedStyle(el, "::after").backgroundImage);
    assert(
      art.includes(colorScheme === "dark" ? "studio-night" : "studio-day"),
    );
    await plain.click('footer a[href="/colophon/"]');
    await plain.click('a[href="/patterns/"]');
    assert(await plain.locator(".guide h1").isVisible());
    await plain.close();
  }
  assert.deepEqual(errors, []);
  assert.equal((await page.goto(host + "/unknown-route/")).status(), 404);
  await page.close();
};

if (require.main === module) {
  const { chromium } = require("playwright-core");
  (async () => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM,
    });
    try {
      await module.exports(
        browser,
        "http://127.0.0.1:14125",
        process.env.PROOFS || "docs/screenshots/private",
      );
    } finally {
      await browser.close();
    }
  })();
}
