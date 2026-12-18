// Try old answers against new examples through the same controls students use.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5500);
  p.setDefaultNavigationTimeout(30000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (s) => p.locator(s).first().click();
  const action = (id) => click(`[data-do="${id}"]`);
  const hint = () => click("footer button:first-of-type");
  const key = (k) => p.keyboard.press(k);
  const row = (id) => `.files [data-id="${id}"]`;
  const open = (id) => p.dblclick(row(id));
  const go = (id) => click(`nav [data-id="${id}"]`);
  const folder = async (name) => {
    await click('[title="New"]');
    await click('#menu [title="Folder"]');
    await p.keyboard.type(name);
    await key("Enter");
  };
  const check = async (i, step) => {
    await p.waitForFunction(
      ([i, n]) => activity?.i === i && r.step === n && r.variant === 1,
      [i, step],
    );
    assert.equal(await p.evaluate(() => current().ok()), false);
  };
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    await click(".acNav button:nth-child(2)");
    await click(".acModule:nth-child(4)");
    await hint();
    await folder("year 7");
    await open(101);
    await folder("English");
    await go("down");
    await click(row(2));
    await key("F2");
    await p.keyboard.type("English Review");
    await key("Enter");
    await hint();
    await click(row(2));
    await key("Control+x");
    await go("docs");
    await open(101);
    await open(102);
    await key("Control+v");
    await check(3, 0);
    assert.match(await p.innerText("#lesson"), /School Projects/);
    await folder("Year 7");
    await check(3, 0);
    assert.equal(await p.inputValue(".files input"), "Year 7");
    await p.fill(".files input", "School Projects");
    await key("Enter");
    await check(3, 3);
    assert.match(await p.innerText("#lesson"), /Castle Report.*History/s);
    await click(row(2));
    await key("Control+x");
    await p.reload();
    await click(".acFeature .acPrimary");
    await check(3, 3);
    await go("docs");
    await open(101);
    await open(102);
    await key("Control+v");
    await p.waitForSelector("dialog[open]");
    assert.ok(await p.evaluate(() => passedSkill(3)));

    // Unlock the next pathway in this disposable profile to isolate Excel.
    await p.evaluate(() => {
      progressBook().awards[0] = Date.now();
      academy.choose(11);
    });
    for (const [n, v] of [5, 12, 7].entries())
      await p.fill("#ws-B" + (n + 2), String(v));
    await action("save");
    await hint();
    await action("sum");
    await action("apply");
    await click("#selectRange");
    await action("chart");
    await action("keep");
    await check(11, 1);
    assert.match(await p.innerText("#lesson"), /B6/);
    await p.fill("#ws-B6", "=SUM(B2:B4)");
    await action("apply");
    await check(11, 1);
    await p.fill("#ws-B6", "=SUM(B3:B5)");
    await action("apply");
    await p.waitForSelector("dialog[open]");
    assert.ok(await p.evaluate(() => passedSkill(11)));
    assert.deepEqual(errors, []);
    console.log(
      "Fresh folder, move and formula targets, old answers, clipboard and reload passed.",
    );
  } finally {
    await browser.close();
  }
})();
