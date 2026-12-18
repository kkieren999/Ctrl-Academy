// Try common beginner mistakes and alternate solutions with disposable data.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1024, height: 640 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  p.setDefaultNavigationTimeout(30000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (s) => p.locator(s).first().click();
  const press = (k) => p.keyboard.press(k);
  const step = (n) => p.waitForFunction((n) => r.step === n, n);
  const action = (id) => click('[data-do="' + id + '"]');
  const field = (k, v) => p.fill("#ws-" + k, v);
  const launch = (i) =>
    p.evaluate((i) => {
      document.querySelector("dialog[open]")?.close();
      progressBook().awards = { 0: 123, 1: 234 };
      progressBook().runs[i + "test"] = freshPC(i);
      academy.launch(i, "test", true);
    }, i);
  const wrong = async (n, pattern) => {
    assert.equal(await p.evaluate(() => r.step), n);
    assert.equal(await p.evaluate(() => current()?.ok()), false);
    assert.match(await p.innerText("#feedback"), pattern);
    assert.equal(await p.evaluate(() => r.helpStep), undefined);
  };
  const attach = async (button, filename) => {
    await click(button);
    await click("#pick-docs");
    await p
      .locator("#pickItems")
      .getByText(filename, { exact: true })
      .dblclick();
  };
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.getByRole("button", { name: "Start learning" }).click();
    await click("#skipScreen");
    await p.waitForFunction(() => activity?.i === 0 && current()?.wifi);
    await launch(17);
    assert.deepEqual(
      await p.evaluate(() =>
        [
          "=SUM($B$2:$B$4)",
          "=B4+B3+B2",
          "=SUM(B2,B3,B4)",
          "=SUM(B2:B3)+99",
          "=SUM(B2:B4,B4)",
          "=32",
          "=SUM(A2:A4)",
        ].map((v) => isVoteFormula(v, current().cells)),
      ),
      [true, true, true, false, false, false, false],
    );
    await field("B2", "13");
    await field("B3", "8");
    await field("B4", "11");
    await action("save");
    await step(1);
    await p.fill("#cellContent", "=SUM(B2:B3)");
    await press("Enter");
    await wrong(1, /formula/);
    await p.fill("#cellContent", "=SUM($B$2:$B$4)");
    await press("Enter");
    await step(2);
    assert.equal(await p.inputValue("#ws-B5"), "32");
    await action("chart");
    await wrong(2, /names and votes/);
    await click('[data-cell="A2"]');
    await p.locator("#ws-B4").click({ modifiers: ["Shift"] });
    await click("#insertTab");
    await action("chart");
    await field("B2", "14");
    await action("keep");
    await wrong(2, /B2/);
    await field("B2", "13");
    await action("keep");
    await step(3);
    await field("title", "Club survey");
    await press("Control+m");
    await step(4);
    await attach("#insertFromFile", "Clubs.xlsx");
    await field("finding", "Art came last with 13 votes. Sport won.");
    await action("play");
    await wrong(4, /longest bar/);
    await p.selectOption("#winner", "Art");
    await p.fill("#voteCount", "13");
    await click("#buildFinding");
    await action("play");
    await step(5);
    await press("Escape");
    await press("Control+s");
    await wrong(5, /title slide/);
    await action("play");
    await press("ArrowLeft");
    assert.match(await p.innerText(".presentation"), /Club survey/);
    await press("ArrowRight");
    await press("Escape");
    await field("finding", "Art won with thirteen votes.");
    await press("Control+s");
    await step(6);
    await field("to", "year7@school.example");
    await field("subject", "Club results");
    await field("body", "Hello a a a a a");
    await attach("#mailAttach", "Clubs.pptx");
    await action("send");
    await wrong(6, /six/);
    await field(
      "body",
      "Good evening, please review the attached presentation for our class.",
    );
    await attach("#mailAttach", "Clubs.xlsx");
    await action("send");
    await wrong(6, /Clubs.xlsx.*Clubs.pptx/);
    await attach("#mailAttach", "Clubs.pptx");
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(6);
    assert.match(await p.innerText("#removeAttach"), /Clubs.pptx/);
    await press("Control+Enter");
    await p.waitForFunction(() => passedSkill(17));
    await launch(13);
    await field("query", "coral");
    await action("search");
    await action("institute");
    await field("cite", "Reef Institute (20250)");
    await action("cite");
    await wrong(2, /four-digit/);
    await field("cite", "Reef Institute (2025)");
    await action("cite");
    await p.waitForFunction(() => passedSkill(13));
    await launch(16);
    await click("#tray");
    await click("#wifiList");
    await click("#chooseCampus");
    await click("#connectWifi");
    await step(2);
    await press("Control+r");
    await step(3);
    await launch(4);
    assert.match(await p.evaluate(() => nextAction(current()).text), /Copy/);
    await click('.files [data-id="2"]');
    await press("Control+c");
    await click('nav [data-id="cloud"]');
    await press("Control+v");
    await step(1);
    assert.match(await p.evaluate(() => nextAction(current()).text), /once/);
    assert.deepEqual(errors, []);
    console.log(
      "Passed alternate formulas, incorrect findings, email content and files, references, direct reconnect and contextual hints.",
    );
  } catch (e) {
    console.error(
      errors,
      await p.evaluate(() => [
        activity?.i,
        r?.step,
        current()?.title,
        document.querySelector("#feedback")?.innerText,
      ]),
    );
    throw e;
  } finally {
    await browser.close();
  }
})();
