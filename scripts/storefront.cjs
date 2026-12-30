const assert = require("node:assert/strict");
const fs = require("node:fs");

module.exports = async (browser, host, output) => {
  const root = host + "/mainline/";
  const page = await browser.newPage({ reducedMotion: "reduce", colorScheme: "light" });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(r.url()); });
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(host + "/")) return route.continue();
    errors.push(url);
    return route.abort();
  });
  await page.goto(host + "/projects/mainline-coffee/");
  await page.click("#scheme");
  await page.click('.brief-intro a[href="/mainline/"]');
  const mode = () => page.locator("html").getAttribute("data-scheme");
  assert.equal(await mode(), "light");
  await page.keyboard.press("Tab");
  assert(await page.locator(".skip:focus-visible").count());
  await page.keyboard.press("Enter");
  assert(await page.locator("main:focus").count());
  await page.click("#scheme");
  await page.click(".poster .button");
  await page.click('.board a[href$="/local/"]');
  await page.reload();
  assert.equal(await mode(), "dark");
  await page.click("#system");
  assert.equal(await mode(), "light");
  const submit = () => page.click("#order button");
  const select = (name, value) => page.selectOption('[name="' + name + '"]', value);
  await page.fill('[name="qty"]', "0");
  await submit();
  assert(await page.locator("#count").isHidden());
  await page.fill('[name="qty"]', "2");
  await submit();
  await select("format", "Ground");
  await submit();
  await page.click('header nav a[href$="/subscriptions/"]');
  await select("product", "local");
  await select("weeks", "1");
  await submit();
  await select("weeks", "4");
  assert.match(await page.textContent("output"), /Local.*4 weeks.*16.00/);
  await submit();
  await page.click('header nav a[href$="/merchandise/"]');
  await page.click(".spread a");
  await submit();
  await page.click(".cargo");
  await page.reload();
  assert.equal(await page.textContent("#count"), "7");
  assert.equal(await page.locator(".line").count(), 5);
  assert.match(await page.textContent("#cart"), /120\.00/);
  await page.goBack();
  await page.goForward();
  const first = page.locator(".line input").first();
  await first.fill("1");
  await first.press("Enter");
  await page.waitForFunction(() => document.querySelector("#count").textContent === "6");
  await page.locator(".line button").last().click();
  await page.reload();
  assert.equal(await page.locator(".line").count(), 4);
  assert.match(await page.textContent("#cart"), /80\.00/);
  fs.mkdirSync(output, { recursive: true });
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1536, 1600, 1920, 2048, 2560]) {
    await page.setViewportSize({ width, height: width < 1000 ? 844 : 1024 });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      for (const route of ["", "coffee/", "coffee/express/", "subscriptions/", "cart/"]) {
        await page.goto(root + route);
        assert.equal(await mode(), colorScheme);
        const mark = `mainline-lockup-${colorScheme}.svg`;
        assert.equal(await page.locator(".logo img:visible").getAttribute("src"), "/mainline/" + mark);
        const size = await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((image) => image.decode()));
          return document.documentElement.scrollWidth;
        });
        assert.equal(size, width, route + width);
        if (!route) {
          const display = await page.evaluate(() => {
            const h = document.querySelector(".poster h1");
            const style = getComputedStyle(h);
            const art = document.querySelector(".poster img");
            return [style.fontFamily, style.fontWeight, style.transform,
              Math.round(h.offsetHeight / parseFloat(style.lineHeight)),
              Math.abs(art.width - art.height * 1983 / 793) < 2,
              [...document.fonts].filter(f => f.status === "loaded" && f.family.includes("Flyrail")).length];
          });
          assert.match(display[0], /Flyrail Medium/);
          assert.deepEqual(display.slice(1), ["400", "none", 2, true, 3], String(width));
        }
        const stem = output + "/store-" + (route.replaceAll("/", "-") || "home-") + width + "-" + colorScheme;
        await page.screenshot({ path: stem + ".jpg", fullPage: true });
        if (width === 1440 && colorScheme === "dark") {
          await page.pdf({ path: stem + ".pdf", format: "A4", printBackground: true });
        }
      }
    }
  }
  await page.click("#clear");
  await page.reload();
  assert.match(await page.textContent("#cart"), /empty/);
  assert(await page.locator("#count").isHidden());
  await page.click("footer div a");
  assert.equal(page.url(), host + "/projects/mainline-coffee/");
  assert.equal(await mode(), "dark");
  assert.deepEqual(errors, []);
  assert.equal((await page.goto(root + "missing/")).status(), 404);
  assert.equal(await page.textContent("h1"), "End of the line.");
  await page.close();
  const plain = await browser.newPage({ javaScriptEnabled: false, colorScheme: "dark" });
  await plain.goto(root);
  await plain.click(".poster .button");
  await plain.click(".board a");
  assert(await plain.locator("#order").isHidden());
  assert.match(await plain.textContent("main"), /Enable JavaScript/);
  await plain.close();
  console.log("Mainline storefront, theme isolation and demo cart passed");
};
