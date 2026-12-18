// Walk the new tasks with real pointer and keyboard input, including the safe keycaps.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
async function complete(p, course) {
  const click = (s) => p.locator(s).first().click();
  const task = (id) =>
    p.waitForFunction((id) => current()?.multi === id, id, { timeout: 3600 });
  const tab = (k) => `#browser [data-page="${k}"] .webSelect`;
  const edge = '#tasks [title="Microsoft Edge"]',
    word = '#tasks [title="Word documents"]';
  const drag = async (selector, destination) => {
    const rect = await p.locator(selector).first().boundingBox();
    assert.ok(rect, selector);
    const d = await p.locator("#desktop").boundingBox();
    const start = [rect.x + rect.width / 2, rect.y + rect.height / 2];
    await p.mouse.move(...start);
    await p.mouse.down();
    await p.mouse.move(...destination(...start, d), { steps: 12 });
    await p.mouse.up();
  };
  const keys = async () => {
    await click("#multiKeys");
    await p.waitForSelector("#virtualKeys");
    while (await p.isVisible("#virtualKeys"))
      await click("#virtualKeys button:enabled");
  };
  const menu = async (k, label) => {
    await p.locator(tab(k)).click({ button: "right" });
    await click(`#menu [title="${label}"]`);
  };
  const group = async (k, b, label) => {
    await menu(k, "Add tab to new group");
    await p.fill("#groupName", label);
    await p.press("#groupName", "Enter");
    await menu(b, "Add to " + label);
  };
  const layout = async (index, slot, windows) => {
    await p.hover("#browser [title=Maximise]");
    await click(`[data-layout="${index}"][data-slot="${slot}"]`);
    for (const name of windows) await click(`#wmPopup [data-window="${name}"]`);
  };
  const copy = async () => {
    await click("#browser .webCopy");
    await click("#observation");
    await p.keyboard.press("Control+v");
  };
  try {
    if (course === 1) {
      await task("tab");
      await click(tab("reef"));
      await task("maximise");
      await click("#browser [title=Maximise]");
      await task("restore");
      await click('#browser [title="Restore down"]');
      await task("resize");
      await drag("#browser [data-edge=se]", (x, y) => [x - 80, y - 60]);
      await task("new");
      await click("#browser .webPlus");
      await task("moveTab");
      await drag(tab("reef"), (x, y, d) => [d.x + 32, y]);
      await task("closeTab");
      await click("#browser [data-page=library] .webClose");
      await task("detach");
      await drag(tab("reef"), (x, y) => [x + 70, y + 145]);
      await task("research");
      await click(edge);
      await task("notes");
      await click(word);
      await task("pair");
      await layout(0, "left", ["office"]);
      await task("divider");
      await drag("#wmDivider", (x, y) => [x - 70, y]);
      await task("transfer");
      await copy();
      await task("saveNotes");
      await p.keyboard.press("Control+s");
    } else if (course === 9) {
      await task("lost");
      await click(edge);
      await task("switch");
      await keys();
      await task("cycle");
      await keys();
      await task("recover");
      await menu("ocean", "Reopen closed tab");
      await task("pin");
      await menu("reef", "Pin tab");
      await task("group");
      await group("reef", "ocean", "Science");
      await task("compare");
      await click("#browser .webSplit");
      await click('#menu [title="Oceans"]');
      await task("plain");
      await click(".webCopy");
      await click("#observation");
      await p.keyboard.press("Control+Shift+v");
    } else {
      await task("desktop");
      await click('#tasks [title="Task view"]');
      await click("#wmNewDesk");
      await task("return");
      await keys();
      await task("display");
      await drag("#browser .webHandle", (x, y, d) => [
        d.x + d.width - 60,
        y + 10,
      ]);
      await task("three");
      await layout(2, "left", ["office", "win"]);
      await task("four");
      await layout(3, "tl", ["office", "win", "notepad"]);
      await task("groups");
      await group("forest", "river", "Geography");
      await task("history");
      await click("#observation");
      await keys();
      await click('[data-clip="1"]');
      await task("keyboard");
      await keys();
      await keys();
      await task("workspace");
      await drag("#browser .webHandle", (x, y, d) => [d.x + 4, d.y + 180]);
      await click('[data-window="office"]');
      await copy();
      await click("#saveDoc");
    }
    await p.waitForFunction((i) => passedSkill(i), course, { timeout: 3500 });
  } catch (e) {
    console.error(
      "Failed in",
      course,
      await p.evaluate(() => [
        current()?.multi,
        pc.active,
        document.querySelector("#feedback")?.textContent,
      ]),
    );
    throw e;
  }
}
module.exports = complete;
if (require.main === module)
  (async () => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM,
    });
    try {
      const p = await browser.newPage({
        viewport: { width: 1024, height: 640 },
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => {
        console.error(e);
        errors.push(e.message);
      });
      p.setDefaultTimeout(4200);
      p.setDefaultNavigationTimeout(30000);
      await p.goto(process.env.URL || "http://localhost:3000");
      for (const i of [1, 9, 22]) {
        await p.evaluate((i) => {
          const b = progressBook();
          b.awards = { 0: 123, 1: 234 };
          const step = courseSteps(i, "test").findIndex((s) => s.multi);
          b.runs[i + "test"] = { ...freshPC(i), i, mode: "test", step };
          academy.choose(i);
        }, i);
        await complete(p, i);
        console.log("Completed workspace tasks", i);
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  })();
