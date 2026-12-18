// Three isolated browsers stand in for the register, a student and a second PC.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs/promises");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const errors = [];
  const page = async () => {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    p.setDefaultTimeout(6500);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.waitForSelector("#studentLogin");
    return p;
  };
  const action = (a) => '[data-action="' + a + '"]',
    click = (p, a) => p.locator(action(a)).first().click();
  const download = async (p, a) => {
    const [file] = await Promise.all([p.waitForEvent("download"), click(p, a)]);
    const buffer = await fs.readFile(await file.path());
    return {
      name: file.suggestedFilename(),
      mimeType: "application/json",
      buffer,
    };
  };
  const upload = async (p, a, file) => {
    const [input] = await Promise.all([
      p.waitForEvent("filechooser"),
      click(p, a),
    ]);
    await input.setFiles(file);
  };
  const enter = async (p, code) => {
    await p.fill("#entryCode", code);
    await p.click("form .primary");
  };
  const logout = async (p) => {
    await Promise.all([
      p.waitForEvent("load"),
      p
        .isVisible("#exitAccount")
        .then((shown) =>
          shown ? p.click("#exitAccount") : click(p, "logout"),
        ),
    ]);
    await p.waitForSelector("#studentLogin");
  };
  try {
    const t = await page(),
      p = await page(),
      s = await page();
    const password = require("node:crypto").randomUUID();
    await click(t, "teacher");
    await click(t, "register");
    for (const selector of ["#teacherPass", "#confirmPass"])
      await t.fill(selector, password);
    await t.click("form .primary");
    await click(t, "newClass");
    await t.fill("#className", "Year 7 Test");
    await t.fill("#qty", "2");
    await t.click("#newClassForm .primary");
    const codes = t.locator(".cardList b");
    await codes.first().waitFor();
    assert.equal(await codes.count(), 2);
    const code = await codes.first().textContent();
    assert.match(code, /^[A-Za-z]+-[A-Za-z]+-\d{4}$/);
    assert.notEqual(code, await codes.last().textContent());
    await t.evaluate(() => (window.print = () => {}));
    await click(t, "printCards");
    await t.emulateMedia({ media: "print" });
    assert(await t.isVisible("#teacherPrint .printCard"));
    assert(!(await t.isVisible("#ctrl-door")));
    if (process.env.PRINT_CHECK)
      await t.pdf({ path: process.env.PRINT_CHECK, format: "A4" });
    await t.emulateMedia({ media: "screen" });
    await t.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await click(t, "discard");
    await t.check("#quiet");
    await t.selectOption("#limit", "1");
    await t.click("#policy .primary");
    await t.waitForSelector("#update:not(:empty)");
    const room = await download(t, "pack");
    assert(!room.buffer.includes(code));
    await enter(p, code);
    await p.waitForSelector(".err:not(:empty)");
    await upload(p, "load", room);
    await p.waitForSelector("#ctrl-door .ok");
    await enter(p, code.toLowerCase().replaceAll("-", " "));
    await p.click("#stop3");
    assert.match(await p.innerText("dialog"), /teacher/);
    await p.keyboard.press("Escape");
    await p.click("#stop0");
    await require("./warmup.cjs")(p);
    await p.click("#tourSkip");
    await p.click('#tasks [title="File Explorer"]');
    await p.waitForFunction(() =>
      document.querySelector("#score").innerText.includes("100 XP"),
    );
    await p.click("#account");
    await p.fill("#nick", "Fox Lab");
    await click(p, "tab1");
    assert.match(await p.innerText("#ctrl-door"), /muted by your teacher/);
    await click(p, "tab2");
    await p.check('[data-pref="large"]');
    await p.check('[data-pref="reduced"]');
    await p.selectOption("#speed", "1.55");
    await click(p, "tab3");
    await p.waitForSelector('#autosave[data-state="saved"]', {
      state: "attached",
    });
    const report = await download(p, "export");
    for (const word of [code, "Fox Lab", "Volcanoes", "0-0"]) {
      assert(!report.buffer.includes(word));
      assert(
        !(await p.evaluate(
          (w) => JSON.stringify(localStorage).includes(w),
          word,
        )),
      );
    }
    await logout(p);
    await enter(p, code);
    await p.click("#account");
    assert.equal(await p.inputValue("#nick"), "Fox Lab");
    await click(p, "tab2");
    assert(await p.isChecked('[data-pref="large"]'));
    assert.equal(await p.inputValue("#speed"), "1.55");
    await click(p, "back");
    await p.click("#stop0");
    assert.match(await p.innerText("#lesson"), /Step 2/);
    await upload(s, "load", report);
    await s.waitForSelector("#restoreFile");
    await enter(s, code);
    await s.click("#stop0");
    assert.match(await s.innerText("#lesson"), /Step 2/);
    await upload(t, "collect", [room, report]);
    await t.waitForFunction(() =>
      document.querySelector("#update")?.textContent.includes("1 of 2"),
    );
    await click(t, "person0");
    assert.match(await t.innerText("dialog"), /100 XP/);
    await t.keyboard.press("Escape");
    const backup = await download(t, "backup");
    assert(!backup.buffer.includes(password) && !backup.buffer.includes(code));
    await logout(t);
    await click(t, "teacher");
    await t.fill("#teacherPass", password);
    await t.click("form .primary");
    await click(t, "person0");
    assert.match(await t.innerText("dialog"), /100 XP/);
    await click(t, "reset");
    await click(t, "replace");
    await codes.first().waitFor();
    const newCode = await codes.first().textContent();
    assert.notEqual(newCode, code);
    await click(t, "discard");
    const updated = await download(t, "pack");
    await logout(p);
    await upload(p, "load", updated);
    await p.waitForSelector("#ctrl-door .ok");
    await enter(p, code);
    await p.waitForSelector(".err:not(:empty)");
    await enter(p, newCode);
    await p.waitForSelector("#stop0");
    assert.match(await p.innerText("#score"), /100 XP/);
    await logout(s);
    await click(s, "teacher");
    await upload(s, "restore", backup);
    await s.waitForSelector("#restoreFile");
    await s.fill("#teacherPass", password);
    await s.click("form .primary");
    await click(s, "person0");
    assert.match(await s.innerText("dialog"), /100 XP/);
    await s.keyboard.press("Escape");
    await logout(s);
    await click(s, "create");
    const personal = await s.innerText(".secret");
    await s.check("#written");
    await s.click("#finish .primary");
    await s.click("#account");
    await s.fill("#nick", "Test Cat");
    await logout(s);
    await enter(s, personal);
    await s.click("#account");
    assert.equal(await s.inputValue("#nick"), "Test Cat");
    assert.deepEqual(errors, []);
    console.log(
      "Student codes, teacher register, print layout, class settings, device transfer, progress import, recovery and private profiles passed.",
    );
  } finally {
    await browser.close();
  }
})();
