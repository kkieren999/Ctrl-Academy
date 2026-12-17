const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.URL || "http://localhost:3000/");
    p.setDefaultTimeout(3000);
    const click = (s) => p.locator(s).click(),
      key = (k) => p.keyboard.press(k),
      row = (i) => '.files [data-id="' + i + '"]',
      nav = (i) => 'nav [data-id="' + i + '"]',
      go = (i) => click(nav(i)),
      open = (i) => p.locator(row(i)).dblclick(),
      drag = (i, d) => p.locator(row(i)).dragTo(p.locator(d)),
      type = async (s) => {
        await p.keyboard.type(s);
        await key("Enter");
      },
      create = async (n) => {
        await click("[title=New]");
        await click("[title=Folder]");
        await type(n);
      },
      check = async () => {
        let before = await p.locator("#score").textContent();
        await click("footer .primary");
        assert.notEqual(
          await p.locator("#score").textContent(),
          before,
          await p.locator("#cue").textContent(),
        );
      },
      next = () => click("dialog .primary"),
      level = (i) =>
        p
          .locator(".node")
          .nth(i - 1)
          .click(),
      download = async () => {
        await click('#tasks [title="Microsoft Edge"]');
        await click("dialog .choice");
        await check();
      },
      multi = async (...a) => {
        await click(row(a.shift()));
        for (let i of a)
          await p.locator(row(i)).click({ modifiers: ["Control"] });
      };
    assert.equal(await p.locator(".node").count(), 9);
    await click(".intro button");
    await click("footer .primary");
    assert(await p.locator("#cue.wrong").isVisible());
    await click("#cue button:last-child");
    await go("docs");
    await check();
    await create("Wrong");
    assert(await p.locator("#cue.wrong").isVisible());
    await create("Year 7");
    await check();
    await open(12);
    await create("Science");
    await check();
    await create("English");
    await check();
    await next();
    for (let [i, n] of [
      [0, "Volcano Report"],
      [2, "English Review"],
      [3, "Solar System Draft"],
    ]) {
      await p.locator(row(i)).click({ button: "right" });
      await click("#menu [title=Rename]");
      await type(n);
      await check();
    }
    await next();
    await create("Science");
    await check();
    await drag(0, nav("docs"));
    assert(await p.locator("#cue.wrong").isVisible());
    for (let i of [0, 3, 6]) {
      await drag(i, row(11));
      await check();
    }
    await next();
    await level(4);
    await multi(1, 7);
    await check();
    await key("Control+x");
    await go("docs");
    await key("Control+v");
    await check();
    await go("down");
    await drag(4, nav("docs"));
    await check();
    await next();
    await click(row(0));
    await p.locator(row(2)).click({ modifiers: ["Shift"] });
    await check();
    await click("[title=Copy]");
    await go("desktop");
    await click("[title=Paste]");
    await check();
    await go("down");
    await drag(6, nav("pics"));
    await check();
    await next();
    await click(row(5));
    await key("Delete");
    await check();
    await go("bin");
    await p.locator(row(5)).click({ button: "right" });
    await click("#menu [title=Restore]");
    await check();
    await go("down");
    await drag(5, nav("docs"));
    await check();
    await next();
    await level(7);
    await download();
    await go("docs");
    await create("Biology");
    await check();
    await go("down");
    await click(row(9));
    await key("Control+x");
    await go("docs");
    await open(11);
    await key("Control+v");
    await check();
    await next();
    await p.locator(".search input").fill("rain");
    await click(row(6));
    await check();
    await drag(6, nav("pics"));
    await check();
    await multi(2, 5, 8);
    await drag(2, nav("docs"));
    await check();
    await next();
    await download();
    await go("docs");
    for (let n of ["Science", "Maths", "English"]) {
      await create(n);
      await check();
    }
    for (let i = 0; i < 3; i++) {
      await go("down");
      await multi(i, i + 3, i + 6, ...(i === 0 ? [9] : []));
      await key("Control+x");
      await go("docs");
      await open(11 + i);
      await key("Control+v");
    }
    await check();
    await next();
    await p.fill("#award input", "Test Student");
    await click("#award button");
    assert.equal(await p.textContent(".paper h2"), "Test Student");
    assert.equal(
      await p.evaluate(() =>
        JSON.stringify(localStorage).includes("Test Student"),
      ),
      false,
    );
    assert.equal(await p.locator(".paper").count(), 1);
    if (process.env.PDF)
      await p.pdf({ path: process.env.PDF, preferCSSPageSize: true });
    await p.reload();
    assert.equal(await p.locator(".node.done").count(), 9);
    assert.equal(await p.textContent("#score"), "1550 XP");
    await click(".bonus");
    for (const i of [0, 1, 2, 1, 0, 2]) {
      await p.locator("dialog .choice").nth(i).click();
      await next();
    }
    assert.deepEqual(errors, []);
    console.log("Passed all 9 levels, feedback, certificate and reload");
  } finally {
    await b.close();
  }
})();
