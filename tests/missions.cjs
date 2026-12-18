const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const context = await b.newContext({
        viewport: { width: 1366, height: 768 },
      }),
      p = await context.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    let xp = 0,
      demonstrations = 0;
    const walkthrough = !!process.env.DEMOS;
    if (walkthrough) {
      p.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await p.route("**/demo.js*", async (route) => {
        const response = await route.fetch();
        await route.fulfill({
          response,
          body: (await response.text()).replace(
            "const speedFactor = 1",
            "const speedFactor = 0.004",
          ),
        });
      });
    }
    await p.goto(process.env.URL || "http://localhost:3000/");
    // Optional full run with a teacher and student sharing a browser.
    const teacher = process.env.CLASSROOM ? await p.context().newPage() : null;
    let code;
    if (teacher) {
      await teacher.goto(p.url());
      const pass = require("node:crypto").randomUUID();
      await teacher.click('[data-action="teacher"]');
      await teacher.click('[data-action="register"]');
      await teacher.fill("#teacherPass", pass);
      await teacher.fill("#confirmPass", pass);
      await teacher.click("form .primary");
      await teacher.click('[data-action="newClass"]');
      await teacher.fill("#className", "Classroom walkthrough");
      await teacher.fill("#qty", "1");
      await teacher.click("#newClassForm .primary");
      code = await teacher.innerText(".cardList b");
      await teacher.click('[data-action="discard"]');
    }
    const login = async () => {
      if (teacher) {
        await p.fill("#entryCode", code);
        await p.click("#studentLogin .primary");
      } else await p.click('[data-action="guest"]');
      await p.waitForSelector("#stop0");
    };
    const restart = async () => {
      if (await p.isVisible("dialog")) await p.keyboard.press("Escape");
      if (teacher)
        await Promise.all([p.waitForEvent("load"), p.click("#exitAccount")]);
      else await p.reload();
      await login();
    };
    await login();
    await p.bringToFront();
    p.setDefaultTimeout(6000);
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
        assert.equal(
          await p.locator("#menu [title=Folder]").textContent(),
          "Folder",
        );
        await click("[title=Folder]");
        await type(n);
      },
      check = async () => {
        xp += 50;
        assert.equal(
          await p.locator("#score").textContent(),
          xp + " XP",
          await p.locator("#cue").textContent(),
        );
        if (!(await p.locator("dialog").isVisible())) await watch();
      },
      watch = async () => {
        if (!walkthrough) return;
        const snapshot = () =>
          p.evaluate(() =>
            JSON.stringify({
              state,
              r,
              sel,
              clip,
              undo,
              redo,
              back,
              forward,
              query,
              sort,
              grid,
              stored: localStorage.ctrlAcademyWeek,
            }),
          );
        const before = await snapshot();
        await click("footer .primary");
        await p
          .locator("#playback")
          .waitFor({ state: "hidden", timeout: 10000 });
        assert.equal(await snapshot(), before);
        assert.deepEqual(errors, []);
        demonstrations++;
      },
      proceed = async (i) => {
        await p
          .locator(".node")
          .nth(i - 1)
          .click();
        if ([2, 4, 7, 9].includes(i))
          await p
            .locator("#briefChoices button")
            .nth(i === 2 || i === 4 ? 1 : 0)
            .click();
        await watch();
      },
      next = async () => {
        await click("dialog .primary");
        if (
          (await p.locator("main").isVisible()) &&
          !(await p.locator("dialog").isVisible())
        )
          await watch();
      },
      level = proceed,
      download = async () => {
        await click('#tasks [title="Microsoft Edge"]');
        await click("#getCells,#getTemplate");
        await click(
          (await p.isVisible("#getTemplate"))
            ? '[data-show="90"]'
            : '[data-show="9"]',
        );
        await check();
      },
      multi = async (...a) => {
        await click(row(a.shift()));
        for (let i of a)
          await p.locator(row(i)).click({ modifiers: ["Control"] });
      };
    async function virtualKeys(sequence) {
      const windows = p.context().pages().length;
      const url = p.url();
      await click("header [data-icon=Keyboard]");
      assert.doesNotMatch(
        await p.locator("dialog").innerText(),
        /Ctrl\s*\+?\s*Shift\s*\+?\s*N/i,
      );
      await click(".keyNotice .primary");
      for (const k of sequence) {
        assert.equal(
          await p.locator("#virtualKeys button:enabled").textContent(),
          k,
        );
        await click("#virtualKeys button:enabled");
      }
      assert.equal(p.context().pages().length, windows);
      assert.equal(p.url(), url);
    }
    let firstReport = true;
    async function reportTask() {
      await download();
      await open(90);
      await check();
      if (firstReport) await virtualKeys(["F12"]);
      else {
        await click("#wordFile");
        await click("#saveAs");
        await click("#browseSave");
      }
      await p.fill("#saveName", "Reef Report");
      await click("#confirmSave");
      assert(await p.locator("#cue.wrong").isVisible());
      await click("#cue button:first-child");
      await click("#pick-cloud");
      await click("#confirmSave");
      await check();
      await p.fill("#observation", "Coral");
      if (firstReport) await virtualKeys(["Ctrl", "S"]);
      else await click("#saveDoc");
      if (firstReport) {
        await watch();
        await click("#wordFile");
        await click("#exportPDF");
        await click("#createPDF");
        await click("#confirmSave");
      }
      firstReport = false;
      await check();
    }
    assert.equal(await p.locator(".node").count(), 9);
    await click(".intro button");
    await require("./warmup.cjs")(p);
    xp += 50;
    await click("#tourSkip");
    await watch();
    await click('#tasks [title="File Explorer"]');
    await check();
    await click('#win [title="Minimise"]');
    await check();
    await click('#tasks [title="File Explorer"]');
    await check();
    await go("pics");
    assert(await p.locator("#cue.wrong").isVisible());
    await click("#cue button:first-child");
    await go("docs");
    await check();
    await create("Wrong");
    assert(await p.locator("#cue.wrong").isVisible());
    await virtualKeys(["Ctrl", "Shift", "N"]);
    await type("Year 7");
    await check();
    await open(12);
    await create("Science");
    await check();
    await create("English");
    await check();
    await next();
    await level(2);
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
    await level(3);
    assert.match(await p.innerText(row(0)), /Volcano Report/);
    await go(13);
    await check();
    await go("down");
    await drag(0, nav("docs"));
    assert(await p.locator("#cue.wrong").isVisible());
    for (let i of [0, 3, 6]) {
      await drag(i, nav(13));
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
    await level(5);
    await click(row(0));
    await p.locator(row(2)).click({ modifiers: ["Shift"] });
    await check();
    await click(".toolbar [title=Copy]");
    await go("desktop");
    await click(".toolbar [title=Paste]");
    await check();
    await go("down");
    await drag(6, nav("pics"));
    await check();
    await next();
    await level(6);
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
    await reportTask();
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
    await p.locator(".files .line").filter({ hasText: "Biology" }).dblclick();
    await key("Control+v");
    await check();
    await next();
    await level(8);
    await p.locator(".search input").fill("rain");
    await click(row(6));
    await check();
    await drag(6, nav("pics"));
    await check();
    await go("down");
    await multi(2, 5, 8);
    await drag(2, nav("docs"));
    await check();
    await next();
    await level(9);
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
    await reportTask();
    await click("#wordFile");
    await click("#exportPDF");
    await click("#createPDF");
    assert.equal(await p.inputValue("#saveName"), "Reef Report.pdf");
    await click("#confirmSave");
    await check();
    await click('#tasks [title="Microsoft Edge"]');
    await click("#attach");
    await click("#pick-cloud");
    await click('[data-upload="91"]');
    assert.equal(await p.evaluate(() => r.phase), 5);
    await click("#confirmOpen");
    assert(await p.locator("#cue.wrong").isVisible());
    await click("#cue button:first-child");
    await click('[data-upload="92"]');
    assert.equal(await p.evaluate(() => r.phase), 5);
    await click("#confirmOpen");
    await check();
    assert.match(await p.textContent(".sheet"), /Not submitted/);
    await click("#handIn");
    await check();
    assert.match(await p.textContent(".sheet"), /Submitted/);
    await p.locator(".checkAgain").first().click();
    assert.equal(await p.evaluate(() => r.phase), 7);
    assert(await p.isVisible("#cue.wrong"));
    await click("#cue button:first-child");
    await click("#confirmReceipt");
    await check();
    await next();
    if (teacher) {
      assert.match(await p.innerText("dialog"), /teacher check/);
      await key("Escape");
      await Promise.all([p.waitForEvent("load"), p.click("#exitAccount")]);
      await teacher.click('[data-action="refresh"]');
      await teacher.waitForSelector("#update:not(:empty)");
      await teacher.click('[data-action="person0"]');
      assert.match(await teacher.innerText("dialog"), /2350 XP/);
      await teacher.click('[data-action="approve"]');
      assert(await teacher.isDisabled('[data-action="verify"]'));
      for (const box of await teacher.locator("#skillCheck input").all())
        await box.check();
      await teacher.click('[data-action="verify"]');
      await teacher.click('[data-action="printAward"]');
      await teacher.fill("#awardName", "Sample only");
      await teacher.evaluate(() => (window.print = () => {}));
      await teacher.click("#teacherAward .primary");
      await teacher.emulateMedia({ media: "print" });
      assert(await teacher.isVisible("#teacherPrint .paper"));
      if (process.env.TEACHER_PDF)
        await teacher.pdf({
          path: process.env.TEACHER_PDF,
          preferCSSPageSize: true,
        });
      await teacher.close();
      await login();
      await click(".finish button");
    }
    await p.fill("#award input", "Test Student");
    await click("#award button");
    assert.equal(await p.textContent(".paper h2"), "Test Student");
    assert.match(await p.innerText(".paper"), /2350 XP/);
    assert.equal(
      await p.evaluate(() =>
        JSON.stringify(localStorage).includes("Test Student"),
      ),
      false,
    );
    assert.equal(await p.locator(".paper").count(), 1);
    if (process.env.PDF)
      await p.pdf({ path: process.env.PDF, preferCSSPageSize: true });
    await restart();
    assert.equal(await p.locator(".node.done").count(), 9);
    assert.equal(await p.textContent("#score"), "2350 XP");
    await click("#wallet");
    await click('[data-item="gold"]');
    assert.equal(await p.evaluate(() => state.gear.Assistant), "gold");
    const balance = await p.locator("#wallet").textContent();
    await click('[data-item="gold"]');
    await click('[data-item="gold"]');
    assert.equal(await p.locator("#wallet").textContent(), balance);
    await restart();
    assert.equal(await p.evaluate(() => state.gear.Assistant), "gold");
    await click(".bonus");
    for (const i of [0, 1, 2, 1, 0, 2]) {
      await p.locator("dialog .choice").nth(i).click();
      await next();
    }
    assert.deepEqual(errors, []);
    if (walkthrough) assert.equal(demonstrations, 47);
    console.log(demonstrations, "demos");
    console.log("Passed all 9 levels, feedback, certificate and reload");
  } finally {
    await b.close();
  }
})();
