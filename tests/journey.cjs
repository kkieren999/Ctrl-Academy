const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(3500);
    const click = (s) => page.locator(s).click(),
      key = (s) => page.keyboard.press(s);
    await page.goto(process.env.URL || "http://localhost:3000/");
    await page.click('[data-action="guest"]');
    await page.locator("#stop0").waitFor();
    const stops = await page
      .locator(".node")
      .evaluateAll((buttons) =>
        buttons.map((b) => b.getBoundingClientRect().y),
      );
    assert.equal(stops.length, 9);
    assert(stops.every((y, i) => i === 0 || y > stops[i - 1]));
    await click("#stop7");
    assert.match(await page.innerText("dialog"), /locked/);
    await key("Escape");
    await click(".labLink");
    await click("#tray");
    await page.locator("#volume").fill("35");
    await key("Escape");
    await click("nav [data-id=down]");
    await click('.files [data-id="0"]');
    await key("Alt+Enter");
    assert.match(await page.innerText("#pcLayer"), /Properties/);
    await key("Escape");
    await key("Control+c");
    await click("nav [data-id=docs]");
    await key("Control+v");
    await click('.files [data-id="100"]');
    await key("F2");
    await page.keyboard.type("Research");
    await key("Enter");
    await click(".tip button");
    assert.match(await page.innerText("#feedback"), /Great detective/);
    await click("[title=New]");
    await click('[title="Text Document"]');
    await page.keyboard.type("Notes");
    await key("Enter");
    await page.dblclick('.files [data-id="101"]');
    await page.fill("textarea", "A virtual note.");
    await key("Control+s");
    await page.reload();
    await page.click('[data-action="guest"]');
    await click(".labLink");
    await page.dblclick('.files [data-id="101"]');
    assert.equal(await page.inputValue("textarea"), "A virtual note.");
    await key("Escape");
    await click("header [data-icon=Map]");
    await click("#stop0");
    await page.click("#skipScreen");
    await page.click("#tourSkip");
    await click('#tasks [title="File Explorer"]');
    await click("#win [title=Close]");
    assert(await page.isVisible("#cue.wrong"));
    await click("[title=Minimise]");
    await click("#sound");
    await page.reload();
    await page.click('[data-action="guest"]');
    assert.equal(await page.getAttribute("#sound", "title"), "Enable sound");
    await click("#stop0");
    assert(await page.isHidden("#win"));
    await click('#tasks [title="File Explorer"]');
    assert(await page.isVisible("#win"));
    assert.equal(await page.textContent("#score"), "150 XP");
    await page.evaluate(() => {
      localStorage.ctrlAcademyWeek = JSON.stringify({
        m: 1,
        runs: [{ loc: "docs", step: 4, files: [], next: 11 }],
        earned: ["0-0", "0-1", "0-2", "0-3"],
      });
    });
    await page.reload();
    await page.click('[data-action="guest"]');
    await page.locator(".node.done").waitFor();
    assert(await page.isVisible("#stop1.active"));
    assert.equal(await page.innerText("#score"), "350 XP");
    await page.evaluate(() => {
      state.earned.push("1-0", "1-1", "1-2", "2-0", "2-1", "2-2", "2-3");
      missions();
    });
    await click("#chest0");
    const balance = await page.textContent("#wallet");
    await key("Escape");
    await click("#chest0");
    assert.equal(balance, await page.textContent("#wallet"));
    await key("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [360, 820, 1024, 1366]) {
      await page.setViewportSize({ width, height: 768 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow at " + width,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      "Map, locking, quick settings, file lab, reload, migration, chest and widths passed.",
    );
  } finally {
    await browser.close();
  }
})();
