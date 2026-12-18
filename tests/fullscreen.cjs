const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const url = process.env.URL || "http://localhost:3000/";
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const active = () => p.evaluate(() => !!document.fullscreenElement);
    const toggle = p.locator("#screenToggle");
    const entered = () =>
      p.waitForSelector('#screenToggle[title="Exit full screen"]');
    await p.goto(url, { timeout: 30000 });
    await p.click("[data-action=guest]");
    assert.equal(await active(), false);
    await p.click("#stop0");
    const stage = (n) =>
      p.waitForSelector('#screenLesson[data-stage="' + n + '"]');
    const score = async (xp) =>
      assert.equal(await p.innerText("#score"), xp + " XP");
    await stage(0);
    await p.setViewportSize({ width: 360, height: 740 });
    assert(await toggle.isVisible());
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.setViewportSize({ width: 1280, height: 720 });
    await p.keyboard.press("Escape");
    await score(0);
    assert.match(await p.innerText("#screenStatus"), /Esc takes you out/);
    await toggle.click();
    await stage(1);
    assert.equal(await active(), true);
    await score(0);
    await p.evaluate(() => document.exitFullscreen());
    await stage(2);
    await score(0);
    assert.equal(await active(), false);
    await p.click("#screenAction");
    await stage(3);
    await score(50);
    assert.equal(await active(), true);
    assert.equal(await p.evaluate(() => coins()), 10);
    await p.click("#screenAction");
    await p.click("#tourSkip");
    await entered();
    assert.equal(await active(), true);
    await toggle.click();
    await p.waitForSelector('#screenToggle[title="Full screen"]');
    assert.equal(await active(), false);
    await p.click("header [data-icon=Map]");
    await p.click(".tourLink");
    await require("./warmup.cjs")(p);
    await p.click("#tourSkip");
    await score(50);
    assert.equal(await p.evaluate(() => coins()), 10);
    await toggle.click();
    await p.waitForSelector('#screenToggle[title="Full screen"]');
    await p.click("#stop0");
    await p.waitForSelector("main");
    assert.equal(await active(), false);
    await toggle.click();
    await entered();

    // A fresh visit offers full screen again, including to a returning learner.
    await p.reload();
    await p.click("[data-action=guest]");
    await p.click("#stop0");
    await entered();
    await score(50);
    await p.reload();
    await p.click("[data-action=guest]");
    await p.click(".labLink");
    await entered();

    // Simulate a managed browser refusing the request even though it
    // advertises support. No error dialog or retry should block the lesson.
    await p.evaluate(() => localStorage.removeItem("ctrlAcademyWeek"));
    await p.addInitScript(() => {
      window.attempts = 0;
      Element.prototype.requestFullscreen = async () => {
        window.attempts++;
        throw new TypeError("Fullscreen denied");
      };
    });
    await p.reload();
    await p.click("[data-action=guest]");
    await p.click("#stop0");
    await p.click("#screenAction");
    await p.click("#useModel");
    await score(0);
    await p.click("#screenAction");
    await stage(1);
    await p.keyboard.press("Escape");
    await stage(2);
    await p.click("#screenExampleButton");
    await stage(3);
    await score(50);
    assert.equal(await p.evaluate(() => state.screenSkill), "model");
    await p.click("#screenAction");
    await p.click("#tourSkip");
    await p.click('#tasks [title="File Explorer"]');
    await p.waitForSelector("#win");
    await p.click("header [data-icon=Map]");
    await p.click(".labLink");
    await p.click("nav [data-id=docs]");
    assert.equal(await p.evaluate(() => window.attempts), 1);
    assert.equal(await active(), false);
    assert.deepEqual(errors, []);
    console.log(
      "Fullscreen launch, exit, resume, Open lab and denied requests passed.",
    );
  } finally {
    await browser.close();
  }
})();
