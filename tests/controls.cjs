// Test controls through actual clicks and keyboard events. The browser itself
// may reserve some physical keys, so also test every on-screen alternative.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    const click = (s, options) => p.locator(s).click(options);
    const right = (s, position) => click(s, { button: "right", position });
    const action = (title) => click('#menu [title="' + title + '"]');
    const key = (s) => p.keyboard.press(s);
    const visible = async (s, expect = true) =>
      assert.equal(await p.isVisible(s), expect, s);
    const check = async (fn) => assert.ok(await p.evaluate(fn), fn.toString());
    const nameItem = async (text) => {
      await p.keyboard.type(text);
      await key("Enter");
    };
    const practice = async (title, sequence) => {
      const url = p.url();
      await click("header [data-icon=Keyboard]");
      await p
        .locator(".keyNotice button")
        .filter({ hasText: "Practise " + title + " with" })
        .click();
      for (const k of sequence) {
        assert.equal(await p.innerText("#virtualKeys button:enabled"), k);
        await click("#virtualKeys button:enabled");
      }
      assert.equal(p.context().pages().length, 1);
      assert.equal(p.url(), url);
    };
    const xp = '#tasks [title="File Explorer"]',
      edge = '#tasks [title="Microsoft Edge"]';
    await p.goto(process.env.URL || "http://localhost:3000/", {
      timeout: 30000,
    });
    await click("[data-action=guest]");
    await click("#stop0");
    await click("#skipScreen");
    await click("#tourSkip");
    await right(xp);
    await action("Open");
    await right(xp);
    await action("Minimise");
    await right(xp);
    await action("Restore");
    await click("nav [data-id=docs]");
    await check(() => r.step === 4);
    await key("Control+f");
    await p.fill(".search input", "abc");
    await key("Control+a");
    await check(() => document.activeElement.selectionEnd === 3);
    await key("Control+Shift+n");
    await visible(".files input");
    assert.deepEqual(await p.locator("#keyDisplay kbd").allTextContents(), [
      "Ctrl",
      "Shift",
      "N",
    ]);
    await nameItem("Year 7");
    await check(
      () => r.step === 5 && query === "" && !!folder("docs", "Year 7"),
    );
    await key("Control+n");
    assert.match(await p.innerText("#cue"), /New → Folder/);
    await p.dblclick(".files [data-id]");
    await right(".files", { x: 120, y: 140 });
    await action("New folder");
    await nameItem("Science");
    await practice("New folder", ["Ctrl", "Shift", "N"]);
    await nameItem("English");
    await check(() => r.step === 7);
    await p.evaluate(() => start(3, true));
    await click('.files [data-id="1"]');
    await p.keyboard.down("Control");
    await click('.files [data-id="7"]');
    await p.keyboard.up("Control");
    await key("Control+x");
    await practice("New tab", ["Ctrl", "T"]);
    await check(() => tabs.length === 2 && clip.ids.length === 2);
    await click("nav [data-id=docs]");
    await key("Control+v");
    await check(() => r.step === 2);
    await right(".tabs .front");
    await action("Close tab");
    await check(() => tabs.length === 1);
    await p.evaluate(async () => {
      start(6, true);
      await Promise.all(
        document
          .querySelector("main")
          .getAnimations()
          .map((a) => a.finished),
      );
    });
    await click(edge);
    await right(".sheet h2");
    await action("Refresh");
    await right("#getCells");
    await action("Download");
    await visible("#downloadPanel");
    await click('[data-show="9"]');
    await check(() => r.step === 1 && file(9).p === "down");
    await p.evaluate(() => {
      start(8, true);
      r.step = 5;
      lesson();
      render();
    });
    await click(edge);
    await right("#getTemplate");
    await action("Download");
    await click('[data-show="90"]');
    await p.dblclick('.files [data-id="90"]');
    await right("#observation");
    await action("Save As");
    await right("#pick-cloud");
    await action("Open");
    await p.fill("#saveName", "Reef Report");
    await key("Enter");
    await p.fill("#observation", "Coral");
    await right("#observation");
    await action("Save");
    await check(() => r.step === 9);
    await practice("Save As", ["F12"]);
    await p.selectOption("#saveType", "pdf");
    await click("#confirmSave");
    await check(() => r.step === 10);
    await click(edge);
    await right("#attach");
    await action("Attach file");
    await right("#pick-cloud");
    await action("Open");
    await right('[data-upload="92"]');
    await action("Properties");
    await key("Escape");
    await right('[data-upload="92"]');
    await action("Open");
    await check(() => r.step === 11 && r.attachment === 92);
    await click("#handIn");
    await click("#confirmReceipt");
    await key("Escape");
    await p.evaluate(() => startLab(true));
    await key("ArrowDown");
    await key("Enter");
    await check(() => r.loc === "desktop");
    await click("nav [data-id=down]");
    await p.dblclick('.files [data-id="0"]');
    await p.fill("#observation", "Coral");
    await key("Control+a");
    await right("#observation");
    await action("Copy");
    await check(() => pc.text === "Coral");
    await key("End");
    await right("#observation");
    await action("Paste");
    await check(() => pc.word.text === "CoralCoral");
    await key("Control+a");
    await key("Shift+F10");
    await action("Bold");
    await check(() => document.queryCommandState("bold"));
    await key("Control+s");
    await check(() => file(0).content === "CoralCoral");
    await right("#observation");
    await action("Save As");
    await right('#pickItems [data-upload="0"]');
    await key("Escape");
    await visible("#savePrompt");
    await p.fill("#saveName", "My unfinished name");
    await right('#pickItems [data-upload="0"]');
    await action("Properties");
    await visible(".sysProperties");
    await key("Escape");
    await visible("#savePrompt");
    assert.equal(await p.inputValue("#saveName"), "My unfinished name");
    await p.fill("#saveName", "Demo copy");
    await right("#pick-docs");
    await action("Open");
    assert.equal(await p.inputValue("#saveName"), "Demo copy");
    await right("#pickItems");
    await action("New folder");
    await check(() => file(pc.picker.place).p === "docs");
    await key("Alt+ArrowUp");
    await check(() => pc.picker.place === "docs");
    await key("Escape");
    await right('#tasks [title="Word documents"]');
    await action("Close window");
    await right(xp);
    await action("Minimise");
    await right("#desktop", { x: 200, y: 120 });
    await action("New folder");
    await visible("#icons input");
    await nameItem("Art");
    await check(() => !!folder("desktop", "Art"));
    await click("#icons .virtual");
    await key("F2");
    await nameItem("Music");
    await check(() => !!folder("desktop", "Music"));
    await key("Control+Shift+n");
    await visible("#icons input");
    await key("Escape");
    await check(() => r.files.filter((f) => f.p === "desktop").length === 1);
    await right("#icons .virtual");
    await action("Copy");
    await click(xp);
    await click("nav [data-id=docs]");
    await key("Control+v");
    await check(() => !!folder("docs", "Music"));
    await click(edge);
    await practice("New tab", ["Ctrl", "T"]);
    await visible(".edgeBlank");
    await right(".edgeBlank");
    await action("School portal");
    await visible(".siteBody");
    await practice("Downloads", ["Ctrl", "J"]);
    await visible("#downloadPanel");
    await click("header [data-icon=Keyboard]");
    await click(".keyToggle input");
    await key("Escape");
    await key("Control+j");
    await visible("#keyDisplay", false);
    assert.deepEqual(errors, []);
    console.log(
      "Shortcut focus, on-screen keys, Byte, key display and mouse menus passed across all three lessons and Open lab.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
