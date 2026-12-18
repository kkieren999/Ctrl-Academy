// Verify that skipping, getting help and watching a demo cannot pass a check.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await b.newPage({ viewport: { width: 1024, height: 640 } });
  const errors = [];
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  try {
    const click = (s) => p.locator(s).first().click();
    const url = process.env.URL || "http://localhost:3000/";
    await p.goto(url, { timeout: 30000 });
    await click(".acFeature .acPrimary");
    await click("#beginCheck");
    await click("#skipScreen");
    for (let n = 0; n < 6; n++) await click("footer button:first-child");
    assert.match(await p.innerText("dialog"), /0 of 6/);
    await click("dialog .primary");
    await click(".acModule:nth-child(9)");
    assert.match(await p.innerText("dialog"), /unlock/);
    await p.keyboard.press("Escape");
    await click(".acModule:first-child");
    await click("dialog .primary");
    await click("#tray");
    await click("#wifiList");
    await click("#choosePublic");
    assert.match(await p.innerText("#feedback"), /try again/);
    await click("#chooseCampus");
    await click("#connectWifi");
    await click("footer button:first-child");
    await click("dialog .primary");
    assert.match(await p.innerText("#lesson"), /Focused practice/i);
    const snapshot = () =>
      p.evaluate(() => JSON.stringify([state, localStorage.ctrlAcademyWeek]));
    const before = await snapshot();
    await click("footer .primary");
    await p.waitForSelector("#playback", { state: "hidden", timeout: 15000 });
    assert.equal(await snapshot(), before);
    await click("#tray");
    await p.fill("#volume", "40");
    await p.waitForSelector("dialog[open]");
    assert.equal(await p.evaluate(() => courseCount()), 0);
    await click("dialog .primary");
    await p.waitForSelector("main");
    assert.equal(await p.evaluate(() => r.step), 0);
    await click("#backHome");
    await click(".acExtras button:last-child");
    await click("#stop0");
    await click("#tourSkip");
    assert.match(await p.innerText("footer"), /Restart level/i);
    await click("#backHome");
    await click(".acNav button:last-child");
    await p.waitForSelector("body.inLab");
    await click("#backHome");
    for (const n of [320, 375, 460, 768, 980, 1024, 1140, 1366]) {
      await p.setViewportSize({ width: n, height: 740 });
      for (const index of [2, 3, 1]) {
        await click(".acNav button:nth-child(" + index + ")");
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "overflow at " + n + " page " + index,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Diagnostic skip, gating, targeted teaching, Show me isolation, recheck, File Rescue, Practice PC and responsive layouts passed.",
    );
  } finally {
    await b.close();
  }
})();
