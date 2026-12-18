// Browser-only practice, including failure modes common on managed school PCs.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.URL || "http://localhost:3000/";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [],
      unexpected = [];
    context.on("weberror", (e) => errors.push(e.error().message));
    context.on("request", (req) => {
      if (
        req.method() !== "GET" ||
        new URL(req.url()).origin !== new URL(url).origin ||
        ["xhr", "fetch", "ping"].includes(req.resourceType())
      )
        unexpected.push(req.url());
    });
    const p = await context.newPage();
    p.setDefaultTimeout(6000);
    const click = (s) => p.click(s);
    const stored = () =>
      p.evaluate(() => JSON.parse(localStorage.ctrlAcademyWeek));
    await p.goto(url, { timeout: 30000 });
    await p.waitForSelector("#stop0.active");
    assert.equal(
      await p
        .locator(
          "#ctrl-door, #exitAccount, #studentLogin, script[src*='sync.js']",
        )
        .count(),
      0,
    );
    assert.match(await p.textContent("#autosave"), /Saved here/);
    await p.evaluate(() =>
      localStorage.setItem("otherSiteData", "leave alone"),
    );
    await click("#settings");
    await click("details:first-of-type summary");
    for (const key of ["contrast", "reduced", "showKeys", "hints"])
      await click('[data-pref="' + key + '"]');
    await p.selectOption("#speed", "1.55");
    await click("details:nth-of-type(2) summary");
    await click('[data-pref="muted"]');
    await p.fill("#profileVolume", "40");
    await click("#localSettings .primary");
    await click(".identity");
    await p.fill("#identity input", "BlueBird");
    await click("#identity .primary");
    await click(".labLink");
    if (await p.evaluate(() => !!document.fullscreenElement)) await click("#screenToggle");
    await click("header [data-icon=Map]");
    await click("#stop0");
    await require("./warmup.cjs")(p);
    await click("#tourSkip");
    await click('#tasks [title="File Explorer"]');
    await p.reload({ timeout: 30000 });
    const before = await stored();
    assert.ok(before.lab && before.runs[0].step && before.screenSkill);
    assert.equal(before.agent, "BlueBird");
    assert.equal(before.volume, 40);
    assert.ok(
      await p.evaluate(
        () =>
          state.muted &&
          !showKeys &&
          !state.hints &&
          document.body.matches(".contrast.lowMotion"),
      ),
    );
    await click("#stop0");
    await p.waitForSelector("main");
    await click("#settings");
    await click("#resetProgress");
    assert.ok(
      await p.evaluate(() => document.activeElement.id === "cancelReset"),
    );
    await click("#cancelReset");
    await click("#localSettings .primary");
    assert.equal((await stored()).runs[0].step, before.runs[0].step);
    const old = await context.newPage();
    await old.goto(url);
    await click("#settings");
    await click("#resetProgress");
    await Promise.all([
      p.waitForEvent("load", { timeout: 30000 }),
      click("#confirmReset"),
    ]);
    await p.waitForSelector("#stop0.active");
    await old.waitForSelector("#storage");
    await old.click("#sound");
    assert.match(await old.innerText("#storage"), /another tab/);
    await old.close();
    await p.reload({ timeout: 30000 });
    assert.equal(await p.innerText("#score"), "0 XP");
    const after = await stored();
    assert.deepEqual(after.runs, []);
    assert.deepEqual(after.earned, []);
    for (const name of [
      "lab",
      "agent",
      "screenSkill",
      "chests",
      "gear",
      "owned",
      "bonus",
      "spent",
    ])
      assert.equal(after[name], undefined);
    assert.ok(after.muted && after.contrast && after.reduced && !after.hints);
    assert.equal(after.demoSpeed, 1.55);
    assert.equal(
      await p.evaluate(() => localStorage.otherSiteData),
      "leave alone",
    );
    await click("#stop0");
    await p.waitForSelector("#screenLesson");
    await p.evaluate(() => (localStorage.ctrlAcademyWeek = "broken data"));
    await p.reload({ timeout: 30000 });
    assert.match(await p.innerText("#storage"), /couldn’t be read/);
    await click("#sound");
    assert.equal(
      await p.evaluate(() => localStorage.ctrlAcademyWeek),
      "broken data",
    );
    await click("#settings");
    await click("#resetProgress");
    await Promise.all([
      p.waitForEvent("load", { timeout: 30000 }),
      click("#confirmReset"),
    ]);
    assert.equal((await stored()).runs.length, 0);
    assert.ok(await p.isHidden("#storage"));
    await p.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("Disabled by policy");
        },
      }),
    );
    await p.reload({ timeout: 30000 });
    assert.match(await p.innerText("#storage"), /can’t save/);
    await click("#stop0");
    await p.waitForSelector("#screenLesson");
    assert.deepEqual(errors, []);
    assert.deepEqual(unexpected, []);
    console.log(
      "Direct start, local saves, settings, reset, multiple tabs, invalid and blocked storage passed. No progress requests.",
    );
  } finally {
    await browser.close();
  }
})();
