const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const host = "http://127.0.0.1:14123";
const output = process.env.PROOFS || "docs/screenshots";
const rail = "/projects/mainline-coffee/";
const pages = {
  home: "/",
  catalog: "/projects/",
  mainline: rail,
  method: "/brief/",
  about: "/about/",
  colophon: "/colophon/",
  missing: "/404.html",
};
async function run() {
  const preview = fs.mkdtempSync(require("node:os").tmpdir() + "/gpd-preview-");
  const site = preview + "/site";
  execFileSync("zola", ["build", "--drafts", "--output-dir", site]);
  const server = spawn(
    "python3",
    [
      "-u",
      "-m",
      "http.server",
      "14123",
      "--bind",
      "127.0.0.1",
      "--directory",
      site,
    ],
    { stdio: ["ignore", "pipe", "ignore"] },
  );
  let b;
  try {
    await new Promise((ok, fail) => {
      server.stdout.once("data", ok);
      server.once("exit", () => fail(Error("Cannot start preview server")));
    });
    b = await chromium.launch({ executablePath: process.env.CHROMIUM });
    await require("./manual.cjs")(b);
    await require("./soft.cjs")(b,host,output);
    fs.mkdirSync(output, { recursive: true });
    const p = await b.newPage({ reducedMotion: "reduce", colorScheme: "dark" });
    const failures = [];
    p.on("request", request => {
      if (request.url().startsWith("https://stats.generalpurpose.design/")) failures.push(request.url());
    });
    p.on("pageerror", (e) => failures.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) failures.push(r.url());
    });
    for (const w of (process.env.WIDTHS || "375,768,1280,1440,1920")
      .split(",")
      .map(Number)) {
      await p.setViewportSize({ width: w, height: w < 800 ? 844 : 960 });
      for (const [name, path] of Object.entries(pages)) {
        await p.goto(host + path);
        assert.equal(await p.locator("html").getAttribute("data-scheme"),"dark");
        await p.hover("#scheme");
        assert.equal(await p.locator("#scheme").evaluate(el => getComputedStyle(el).boxShadow), "none");
        await p.locator("#scheme").focus();
        await p.keyboard.press("Enter");
        await p.reload();
        assert.equal(await p.locator("html").getAttribute("data-scheme"),"light");
        await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().height).map(i=>i.decode()))});
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
        await p.screenshot({path:output+"/"+name+"-light-"+w+".jpg",fullPage:true,quality:83});
        await p.click("#scheme");
        await p.mouse.move(0,0);
        const report = await p.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter((i) => i.getBoundingClientRect().height)
              .map((i) => i.decode()),
          );
          return {
            width: document.documentElement.scrollWidth,
            fonts: [...document.fonts].map((f) => f.family + " " + f.status),
            title: document.title,
          };
        });
        if (report.width > w) failures.push([name, w, report.width]);
        if (
          name === "mainline" &&
          !report.fonts.some((f) => f.includes("Rail loaded"))
        )
          failures.push(report);
        await p.screenshot({
          path: output + "/" + name + "-" + w + ".jpg",
          fullPage: true,
          quality: 87,
        });
      }
      console.log("Rendered", w);
    }
    await p.goto(host + "/");
    await p.keyboard.press("Tab");
    assert(
      await p.locator(".skip").evaluate((el) => el === document.activeElement),
    );
    await p.keyboard.press("Enter");
    assert(await p.locator("main:focus").count());
    await p.click('header nav a[href="/projects/"]');
    await p.click('.entry[href="/projects/mainline-coffee/"]');
    await p.waitForURL(host + rail);
    assert(await p.locator("#trace").isHidden());
    const download = p.waitForEvent("download");
    await p.locator(".brief-intro a[download]").click();
    assert.deepEqual(
      fs.readFileSync(await (await download).path()),
      fs.readFileSync(site + "/downloads/mainline-1.0.zip"),
    );
    await p.goto(host + "/projects/mainline/");
    await p.waitForURL(host + rail);
    await p.locator(".switches button").last().focus();
    await p.keyboard.press("Enter");
    assert.equal(
      await p.locator(".proofs figure:visible").getAttribute("data-title"),
      "02 Express",
    );
    await p.fill("#sample", "Baggage claim.");
    await p.focus("#size");
    await p.keyboard.press("ArrowRight");
    await p.focus("#space");
    await p.keyboard.press("ArrowRight");
    assert.equal(
      await p.locator("#sample").evaluate((e) => e.style.fontSize),
      Number(await p.locator("#size").evaluate((e) => e.defaultValue)) +
        1 +
        "px",
    );
    assert.equal(
      await p.locator("#sample").evaluate((e) => e.style.letterSpacing),
      "0.01em",
    );
    await p.click("#reset");
    assert.equal(await p.inputValue("#sample"), "May be habit forming.");
    for (let i = 1; i < 6; i++) {
      await p.locator(".board summary").nth(i).focus();
      await p.keyboard.press("Enter");
      await p.waitForFunction(
        (i) => document.querySelector("#route").selectedIndex === i,
        i,
      );
    }
    await p.selectOption("#rides", "4");
    assert.equal(await p.locator('#ticket circle[fill="#bb151b"]').count(), 4);
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.click("#trace");
    await p.evaluate(() => {
      window.print = () => {};
    });
    await p.click("#print");
    await p.pdf({
      path: output + "/pass.pdf",
      format: "A4",
      printBackground: true,
    });
    await p.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await p.pdf({
      path: output + "/sheet.pdf",
      format: "A4",
      printBackground: true,
    });
    assert.deepEqual(failures, []);
    console.log(
      "Keyboard, service selection, ticket, motion and type checks passed",
    );
  } finally {
    if (b) await b.close();
    server.kill();
    fs.rmSync(preview, { recursive: true, force: true });
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
