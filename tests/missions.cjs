const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    let p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    p.on("pageerror", console.error);
    await p.goto("http://localhost:3000/index.html");
    p.setDefaultTimeout(2500);
    const click = (s) => p.locator(s).click(),
      key = (s) => p.keyboard.press(s),
      dbl = (i) => p.locator('.files [data-id="' + i + '"]').dblclick(),
      row = (i) => '.files [data-id="' + i + '"]',
      check = async (n) => {
        await click("footer .primary");
        if ((await p.evaluate(() => r.step)) !== n)
          throw Error(await p.locator("#feedback").textContent());
      };
    async function folder(n) {
      await click("[title=New]");
      await click("[title=Folder]");
      await p.keyboard.type(n);
      await key("Enter");
    }
    await folder("Science");
    await check(1);
    await p.locator(row(0)).dragTo(p.locator(row(11)));
    await check(2);
    await dbl(11);
    await click(row(0));
    await key("F2");
    await p.keyboard.type("Volcano Report");
    await key("Enter");
    await check(3);
    await click("nav [data-id=down]");
    await click(row(3));
    await key("Control+x");
    await dbl(11);
    await key("Control+v");
    await check(4);
    await click("dialog .primary");
    await click(row(1));
    await p.locator(row(7)).click({ modifiers: ["Control"] });
    await check(1);
    await key("Control+x");
    await check(2);
    await dbl(10);
    await key("Control+v");
    await check(3);
    await click(row(1));
    await key("Control+c");
    await click("nav [data-id=docs]");
    await key("Control+v");
    await check(4);
    await click("dialog .primary");
    await click('#tasks [title="Microsoft Edge"]');
    await click("dialog .choice");
    await check(1);
    await click("nav [data-id=docs]");
    for (let n of ["Science", "Maths", "English"]) await folder(n);
    await check(2);
    for (let i = 0; i < 3; i++) {
      await click("nav [data-id=down]");
      await click(row(i));
      for (let j = i + 3; j < 10; j += 3)
        await p.locator(row(j)).click({ modifiers: ["Control"] });
      await key("Control+x");
      await click("nav [data-id=docs]");
      await dbl(11 + i);
      await key("Control+v");
    }
    await check(3);
    await p.reload();
    require("node:assert/strict").equal(
      await p.locator("#score").textContent(),
      "550 XP",
    );
    console.log("All 11 steps complete and XP restored");
  } finally {
    await b.close();
  }
})();
