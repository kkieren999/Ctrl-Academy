// Reproduce errors from a first-time PC walkthrough on a small laptop.
// Shortcuts here target the virtual desktop in a disposable Chromium profile.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({ viewport: { width: 1024, height: 640 } });
    p.setDefaultTimeout(5500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.route("**/demo.js*", async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          "const speedFactor = 1",
          "const speedFactor = 0.003",
        ),
      });
    });
    const click = (s) => p.locator(s).click(),
      key = (k) => p.keyboard.press(k),
      row = (i) => '.files [data-id="' + i + '"]',
      nav = (i) => 'nav [data-id="' + i + '"]',
      task = (t) => '#tasks [title="' + t + '"]',
      edge = task("Microsoft Edge"),
      xp = task("File Explorer"),
      word = task("Word documents");
    const hint = async (re) => {
      await click("footer button:first-child");
      assert.match(await p.innerText("#cue"), re);
    };
    const snap = async (n) => {
      if (process.env.SHOTS) {
        await p.waitForTimeout(300);
        await p.screenshot({ path: process.env.SHOTS + "/" + n + ".png" });
      }
    };
    const step = async (n) =>
      assert.equal(
        await p.evaluate(() => r.step),
        n,
        await p.innerText("#lesson"),
      );
    const watch = async () => {
      const snapshot = () =>
        p.evaluate(() =>
          JSON.stringify([
            r,
            sel,
            sort,
            query,
            clip,
            pc.active,
            pc.tabs,
            pc.word?.text,
            pc.picker?.place,
            document.querySelector("#saveName")?.value,
            state.earned,
            localStorage.ctrlAcademyWeek,
          ]),
        );
      const before = await snapshot();
      await click("footer .primary");
      await p.waitForSelector("#playback", { state: "hidden", timeout: 10000 });
      assert.deepEqual(errors, []);
      assert.equal(await snapshot(), before);
    };
    await p.goto(process.env.URL || "http://127.0.0.1:3000/");
    await snap("login");
    await click("[data-action=first]");
    assert.match(await p.innerText("#ctrl-door"), /With my class/);
    await click("[data-action=login]");
    await click("[data-action=guest]");
    await snap("map");
    await click("#stop0");
    await require("./warmup.cjs")(p);
    await snap("story");
    await click("#tourNext");
    await click("#tourFile");
    await p.dblclick("#tourFolder");
    await p.click("#tourFile", { button: "right" });
    await click("#tourRename");
    await p.fill("#training input", "Reef");
    await key("Enter");
    await snap("tourDrag");
    await p.dragAndDrop("#tourFile", "#tourFolder");
    await click("#training [title=Explorer]");
    await snap("tourPC");
    await click("#training [title=Maximise]");
    await click("#tourPath");
    await click("#training [title=Close]");
    await click("#tourNext");
    await p.dblclick(xp);
    await step(1);
    await click("#win [title=Minimise]");
    await click(xp);
    await click("#win [title=Close]");
    await hint(/yellow folder/);
    await watch();
    await click(xp);
    await click(nav("docs"));
    await click('[title="New"]');
    await click('#menu [title="Folder"]');
    await p.keyboard.type("Year 7");
    await key("Enter");
    await hint(/Double-click Year 7/);
    await snap("nested");
    await p.evaluate(() => start(1, true));
    await p.dblclick(row(0));
    await hint(/File Explorer/);
    await watch();
    await click(xp);
    await click(row(0));
    await key("F2");
    await p.keyboard.type("Volcano Report.docx");
    await key("Enter");
    await step(1);
    await p.evaluate(() => start(3, true));
    await click(row(1));
    await p.click(row(7), { modifiers: ["Control"] });
    await key("Control+x");
    await click(nav("docs"));
    await click("header [data-icon=Map]");
    await click("#stop3");
    await watch();
    await key("Control+v");
    await step(2);
    await p.evaluate(() => start(4, true));
    await click(".head div:first-child");
    await click(row(0));
    await p.click(row(2), { modifiers: ["Shift"] });
    await hint(/Ctrl/);
    assert.match(await p.innerText("#feedback"), /8 selected/);
    await snap("range");
    await watch();
    await click(row(0));
    for (const id of [1, 2]) await p.click(row(id), { modifiers: ["Control"] });
    await step(1);
    await p.evaluate(() => start(6, true));
    await click(edge);
    await click("#getCells");
    await click(edge);
    await step(0);
    await click(edge);
    await click("#downloadAgain");
    assert.match(await p.innerText("#downloadPanel"), /Cells \(1\).pdf/);
    await p.locator("#downloadPanel .dlLink").last().click();
    await hint(/already downloaded/);
    await watch();
    await click("#edgeDownloads");
    await click('[data-show="9"]');
    await step(1);
    await p.evaluate(() => {
      start(8, true);
      r.step = 5;
      lesson();
      render();
    });
    await click(edge);
    await click("#getTemplate");
    await click(word);
    await step(6);
    assert.equal(await p.locator(".recentDoc").count(), 0);
    await watch();
    await click(xp);
    await p.dblclick(row(90));
    await click("#wordFile");
    await p
      .locator(".backNav button")
      .filter({ hasText: /^Open$/ })
      .click();
    await hint(/Save As/);
    await watch();
    await click("#saveAs");
    await click("#browseSave");
    await click("#pick-cloud");
    await p.fill("#saveName", "Wrong.docx");
    await watch();
    await p.focus("#saveName");
    await key("Control+a");
    await p.keyboard.type("Reef Report.docx.docx");
    await click("#confirmSave");
    await step(8);
    await p.fill("#observation", "Coral");
    await key("Control+a");
    await key("Control+c");
    await key("End");
    await click('[data-command="paste"]');
    assert.equal(await p.innerText("#observation"), "CoralCoral");
    await key("Control+a");
    await click('[data-command="copy"]');
    await key("End");
    await key("Control+v");
    assert.equal(await p.innerText("#observation"), "CoralCoralCoralCoral");
    await p.fill("#observation", "");
    await click("#autoSave");
    await click("#observation");
    await p.keyboard.type("Coral reefs", { delay: 55 });
    await step(8);
    await p.waitForFunction(() => r.step === 9);
    assert.equal(await p.innerText("#observation"), "Coral reefs");
    await key("Control+Shift+s");
    assert.equal(await p.innerText("#pcTitle"), "Apply Styles");
    await key("Escape");
    await click("#wordFile");
    await snap("export");
    assert(
      await p.evaluate(() => {
        const b = document.querySelector("#exportPDF").getBoundingClientRect();
        return !!document
          .elementFromPoint(b.left + 5, b.top + 10)
          .closest("#exportPDF");
      }),
    );
    await watch();
    await click("#exportPDF");
    await click("#createPDF");
    await p.check("#afterPublish");
    await click("#confirmSave");
    await hint(/School portal/);
    await snap("portal");
    await watch();
    await click(".pdfTools button:first-child");
    await click("#attach");
    await click("#pick-cloud");
    await click('[data-upload="91"]');
    await watch();
    await click('[data-upload="92"]');
    await click("#confirmOpen");
    await step(11);
    await click("#handIn");
    await snap("receipt");
    await watch();
    await click("#confirmReceipt");
    await key("Escape");
    await p.evaluate(() => startLab(true));
    await click(nav("pc"));
    assert.match(await p.innerText(".files"), /Local Disk/);
    await click(".practiceDrive");
    await click(nav("down"));
    await p.dblclick(row(0));
    await p.getByRole("button", { name: "Insert", exact: true }).click();
    await click('[data-command="table"]');
    assert(await p.isVisible("#observation table"));
    await click('[data-command="picture"]');
    assert(await p.isVisible("#observation img"));
    await click("#saveDoc");
    await click("#office [title=Close]");
    await p.dblclick(row(0));
    assert(await p.isVisible("#observation table"));
    assert(await p.isVisible("#observation img"));
    assert.deepEqual(errors, []);
    console.log(
      "Beginner tour, recovery, clipboard, live demos, search, downloads, Word, PDF and upload passed at 1024 × 640",
    );
  } finally {
    await b.close();
  }
})();
