// Verify the original offline puzzle: automatic cumulative conditions and Edge integration.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [], external = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (req) => { if (/neal\.fun/i.test(req.url())) external.push(req.url()); });
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.waitForSelector(".acFeature");
    await p.click(".acNav button:last-child");
    await p.click("#skipScreen");
    const shortcut = p.locator("#passwordForgeShortcut");
    await shortcut.dblclick();
    const input = p.locator("#browser .forgeInput");
    await input.waitFor();
    assert.equal(await p.inputValue("#browser .edgeNav input"), "https://school.example/password-forge");
    assert.equal(await p.locator("#browser .edgeSelected").innerText(), "Password Forge");
    assert.equal(await p.locator("#browser iframe").count(), 0);
    assert.equal(p.context().pages().length, 1);
    const unlocked = async () => Number(await p.locator("[data-forge-progress]").getAttribute("aria-valuenow"));
    const type = async (value) => {
      await input.press("Control+a");
      await input.pressSequentially(value);
    };
    assert.equal(await unlocked(), 1);
    await type("NOVA-");
    assert.equal(await unlocked(), 2);
    await type("NOVA-invented");
    assert.equal(await unlocked(), 3);
    await type("NOVA-cedar_amber/2-5-7@E:AV");
    assert.equal(await unlocked(), 11);
    assert.equal(await p.locator(".forgeBoard").count(), 1);
    await p.click("[data-forge-hint]");
    assert.match(await p.innerText("[data-forge-hint-text]"), /row B to column 3/);
    // Earlier conditions stay required and block new ones from unlocking.
    await type("XXXX-cedar_amber/2-5-7@E:AV[AD]+");
    assert.equal(await unlocked(), 11);
    assert.equal(await p.locator('[data-condition="1"]').getAttribute("data-met"), "false");
    const keys = [
      ["NOVA-amber+cedar_[AD]#-/%2_5/7^@E:AV!rx!rx", 14],
      ["PICO-indigo+maple_[ML]#-/%2_5/8^@W:OC!km!km", 15],
      ["ORBIT-birch+silver_[VK]#-/%2_5/9^@S:TI!zt!zt", 16],
    ];
    const seal = (prefix, sum) => "~" + "ABCDEF"[(prefix.length + sum) % 6];
    for (let i = 0; i < keys.length; i++) {
      const [prefix, sum] = keys[i];
      await type(prefix);
      assert.equal(await unlocked(), 24);
      assert.equal(await p.locator(".forgeRule").count(), 24);
      if (!i) {
        await p.click("#browser .webPlus");
        await p.locator("#browser [data-page=password-forge] .webSelect").click();
        assert.equal(await input.inputValue(), prefix);
        await p.click("#browser [title=Minimise]");
        await shortcut.press("Enter");
        assert.equal(await input.inputValue(), prefix);
      }
      await input.pressSequentially(seal(prefix, sum));
      await p.locator("[data-forge-win]").waitFor();
      assert.equal(await p.locator(".forgeRule.met").count(), 24);
      assert.equal(await p.evaluate((key) => JSON.stringify(localStorage).includes(key), prefix + seal(prefix, sum)), false);
      await p.click("[data-forge-next]");
      assert.equal(await input.inputValue(), "");
      assert.equal(await unlocked(), 1);
    }
    await type("NOVA-invented");
    await p.click("#browser [title=Close]");
    await shortcut.dblclick();
    assert.equal(await input.inputValue(), "");
    await p.click("#backHome");
    assert.equal(await p.locator(".forgeInput").inputValue(), "");
    await p.click(".acNav button:nth-child(2)");
    await p.click('.acModule[data-skill="21"]');
    await p.waitForSelector("#pwNew");
    assert.equal(await p.locator("#passwordForgeShortcut").count(), 0);
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    console.log("Password Forge: automatic unlocks, 24 conditions, all 3 blueprints, tab persistence and privacy passed.");
  } finally {
    await browser.close();
  }
})();
