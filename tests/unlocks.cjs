// Exercise the actual first lesson, then isolate every subsequent card transition.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const order = [
  0, 1, 2, 3, 4, 5, 6, 7, 21, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  22,
];
const notes = [659, 831, 988, 1319, 1661];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1024, height: 640 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(9500);
    p.setDefaultNavigationTimeout(45000);
    await p.addInitScript(() => {
      window.played = [];
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.played.push(this.frequency.value);
        return start.apply(this, args);
      };
    });
    const url = process.env.STANDALONE
      ? "http://localhost/Ctrl-Academy.html"
      : process.env.URL || "http://localhost:3000/";
    if (process.env.STANDALONE) {
      await p.route(url, (route) =>
        route.fulfill({
          path: path.resolve(__dirname, "../Ctrl-Academy.html"),
          contentType: "text/html; charset=utf-8",
        }),
      );
      await p.context().setOffline(true);
    }
    await p.goto(url);
    const grid = () => p.click(".acNav button:nth-child(2)");
    const card = (id) => p.locator(`.acModule[data-skill="${id}"]`);
    await grid();
    assert.equal(await p.locator(".acModule:disabled").count(), 9);
    assert.match(await card(8).innerText(), /Complete skill 09/);
    for (const tab of [2, 3]) {
      await p.click(`.acTabs button:nth-child(${tab})`);
      assert.equal(await p.locator(".acModule:enabled").count(), 0);
    }
    await p.evaluate(() => {
      academy.choose(1);
      academy.launch(3, "test");
      academy.launch(3, "diagnostic");
    });
    assert.ok(await p.evaluate(() => !activity));
    await grid();
    await card(0).click();
    for (const s of [
      "#tray",
      "#wifiList",
      "#chooseCampus",
      "#connectWifi",
      "#tray",
    ])
      await p.click(s);
    await p.fill("#volume", "40");
    await p.waitForSelector("dialog[open] #acReturn");
    assert.equal(await p.locator(".acUnlockVeil").count(), 0);
    await p.evaluate(() => {
      window.played = [];
    });
    await p.waitForSelector(".acUnlockVeil .acShackle");
    await p.waitForSelector(".acUnlockBurst");
    assert.equal(await card(1).locator(".acUnlockBurst i").count(), 18);
    assert.deepEqual(await p.evaluate(() => window.played), notes);
    assert.ok(
      await card(1).evaluate(
        (el) => el === document.activeElement && !el.disabled,
      ),
    );
    await p.waitForSelector(".acUnlockVeil,.acUnlockBurst", {
      state: "detached",
    });
    await p.reload();
    await grid();
    assert.doesNotMatch(await card(1).innerText(), /Unlocked!/);
    assert.equal(await p.locator(".acUnlockVeil").count(), 0);

    const finish = (id) =>
      p.evaluate((id) => {
        academy.choose(id);
        if (activity?.i !== id) throw Error("Cannot enter " + id);
        activity.finished = true;
        academy.finish();
        window.played = [];
      }, id);
    await finish(0);
    assert.equal(await p.evaluate(() => pathwayXP(state)), 100);
    assert.equal(await p.evaluate(() => progressBook().reveal), undefined);
    await p.keyboard.press("Escape");
    await finish(1);
    await p.click("#acReturn button");
    assert.equal(await p.locator("#acReturn").count(), 0);
    await p.click("dialog .choice");
    await p.reload();
    await p.click(".acFeature .acPrimary");
    await p.waitForSelector(".acUnlockBurst");
    assert.match(await card(2).innerText(), /Unlocked!/);

    for (let n = 2; n < order.length; n++) {
      const id = order[n],
        next = order[n + 1];
      assert.deepEqual(
        await p.evaluate(() => skillOrder.filter(unlocked)),
        order.slice(0, n + 1),
      );
      await p.evaluate((n) => {
        state.muted = n === 2;
        state.volume = n === 3 ? 0 : 70;
        state.reduced = n === 4;
      }, n);
      if (n === 5) await p.emulateMedia({ reducedMotion: "reduce" });
      await finish(id);
      assert.equal(await p.evaluate(() => progressBook().reveal), next);
      assert.equal(await p.locator(".acUnlockVeil, .acUnlockBurst").count(), 0);
      if (n >= 4) assert.equal(await p.locator("#acReturn").count(), 0);
      if (next === undefined) break;
      await p.keyboard.press("Escape");
      await p.waitForFunction(() =>
        $(".acCurrent .acStatus")?.innerText.includes("Unlocked!"),
      );
      assert.ok(
        await card(next).evaluate(
          (el) => el === document.activeElement && !el.disabled,
        ),
      );
      if (n < 4) await p.waitForSelector(".acUnlockBurst");
      else
        assert.equal(
          await p.locator(".acUnlockVeil,.acUnlockBurst").count(),
          0,
        );
      assert.deepEqual(
        await p.evaluate(() => window.played),
        n < 4 ? [] : notes,
      );
    }
    assert.equal(await p.evaluate(() => nextSkill()), -1);
    assert.ok(await p.evaluate(() => [0, 1, 2].every(certified)));
    assert.deepEqual(errors, []);
    console.log(
      "All 23 cards, one-time reveals, sound, mute, motion, replay and resume passed.",
    );
  } finally {
    await browser.close();
  }
})();
