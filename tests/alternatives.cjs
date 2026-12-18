const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    p.setDefaultTimeout(2300);
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.click('[data-action="guest"]');
    const click = (s) => p.locator(s).click(),
      key = (k) => p.keyboard.press(k),
      type = async (t) => {
        await p.keyboard.type(t);
        await key("Enter");
      },
      row = (i) => '.files [data-id="' + i + '"]',
      step = async (n) =>
        assert.equal(
          await p.evaluate(() => r.step),
          n,
          await p.locator("#cue").textContent(),
        ),
      right = (s) => p.locator(s).click({ button: "right" }),
      map = async (i) => {
        await p.keyboard.press("Escape");
        await click("header button[data-icon=Map]");
        await p
          .locator(".node")
          .nth(i - 1)
          .click();
        if (i === 2 || i === 4)
          await p.locator("#briefChoices button").nth(1).click();
      };
    await click(".intro button");
    await click("#skipScreen");
    await click("#tourSkip");
    await click('[title="Start"]');
    await p.fill("#flyout input", "file explorer");
    await key("Enter");
    await click('#tasks [title="File Explorer"]');
    await click('#tasks [title="File Explorer"]');
    await key("F4");
    await type("Documents");
    await step(4);
    await key("Control+Shift+n");
    await type("Year 7");
    await step(5);
    await key("ArrowDown");
    await key("Enter");
    await key("Control+Shift+n");
    await type("Science");
    await step(6);
    await key("Alt+ArrowUp");
    await key("Alt+ArrowLeft");
    await key("Control+Shift+n");
    await type("English");
    await step(7);
    await map(2);
    await key("v");
    await key("F2");
    await type("Volcano Report");
    await step(1);
    await key("Control+f");
    await p.keyboard.type("Book");
    await key("ArrowDown");
    await key("F2");
    await type("English Review");
    await step(2);
    await click(row(3));
    await key("Shift+F10");
    await click("#menu [title=Rename]");
    await type("Solar System Draft");
    await step(3);
    await map(3);
    await click('nav [data-id="12"]');
    await click("nav [data-id=down]");
    await click(row(0));
    await key("Control+x");
    await right('nav [data-id="12"]');
    await click("#menu [title=Paste]");
    await step(2);
    await click(row(3));
    await p.locator(row(6)).click({ modifiers: ["Control"] });
    await key("Control+x");
    await click('[title="New tab"]');
    await click('nav [data-id="12"]');
    await key("Control+v");
    await step(4);
    await map(4);
    await key("Home");
    for (let i = 0; i < 4; i++) await key("Control+ArrowDown");
    await key("Control+Space");
    await step(1);
    await key("Control+x");
    await right("nav [data-id=docs]");
    await click("#menu [title=Paste]");
    await step(2);
    await click("nav [data-id=down]");
    await p.locator(row(4)).dragTo(p.locator("nav [data-id=docs]"));
    await step(3);
    await map(5);
    await key("Home");
    await key("Shift+ArrowDown");
    await key("Shift+ArrowDown");
    await step(1);
    await key("Control+c");
    await key("F4");
    await type("Desktop");
    await key("Control+v");
    await step(2);
    await click("nav [data-id=down]");
    await p.locator(row(6)).dragTo(p.locator("nav [data-id=pics]"));
    await step(3);
    await map(6);
    await p.locator(row(5)).dragTo(p.locator("#icons [data-id=bin]"));
    await step(1);
    await key("Control+z");
    await step(2);
    await p.evaluate(() => start(7));
    await click(row(6));
    await step(0);
    await p.fill(".search input", "rainforest");
    await key("Enter");
    await step(1);
    assert.deepEqual(errors, []);
    console.log("Alternative Windows methods passed");
  } finally {
    await browser.close();
  }
})();
