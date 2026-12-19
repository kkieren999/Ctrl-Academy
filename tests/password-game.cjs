// Exercise the Practice PC shortcut without depending on a third-party service.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const game = "https://neal.fun/password-game/";
    let requests = 0;
    // This is only a network fixture, not a copy or simulation of the game.
    await p.route(game, (route) => {
      requests++;
      return route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><title>External frame test</title><input aria-label="Frame test">',
      });
    });
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.waitForSelector(".acFeature");
    assert.equal(requests, 0);
    await p.click(".acNav button:last-child");
    await p.click("#skipScreen");
    const shortcut = p.locator("#passwordGameShortcut");
    await shortcut.waitFor();
    assert.equal(requests, 0);
    await shortcut.dblclick();
    const frame = p.locator("#browser .passwordGameFrame");
    await frame.waitFor();
    assert.equal(await frame.getAttribute("src"), game);
    assert.equal(await p.inputValue("#browser .edgeNav input"), game);
    assert.equal(await p.locator("#browser .edgeSelected").innerText(), "The Password Game");
    await p.frameLocator(".passwordGameFrame").getByRole("textbox", { name: "Frame test" }).fill("test");
    assert.equal(requests, 1);
    assert.equal(p.context().pages().length, 1);
    assert.equal(await p.locator(".passwordGameNotice a").getAttribute("href"), game);
    await p.click("#browser [title=Minimise]");
    await shortcut.focus();
    await shortcut.press("Enter");
    assert.equal(await p.locator("#browser [data-page=password-game]").count(), 1);
    assert.equal(await p.frameLocator(".passwordGameFrame").getByRole("textbox", { name: "Frame test" }).inputValue(), "test");
    await p.click("#backHome");
    assert.equal(await p.locator(".passwordGameFrame").count(), 0);
    await p.click(".acNav button:nth-child(2)");
    await p.click('.acModule[data-skill="21"]');
    await p.waitForSelector("#pwNew");
    assert.equal(await p.locator("#passwordGameShortcut").count(), 0);
    assert.equal(requests, 1);
    assert.deepEqual(errors, []);
    console.log("Practice PC password-game shortcut, embedded navigation, and lesson isolation passed.");
  } finally {
    await browser.close();
  }
})();
