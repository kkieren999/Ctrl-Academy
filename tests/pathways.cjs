// Walk both qualifications through the student UI with a disposable browser.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await b.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const errors = [];
    p.setDefaultTimeout(4000);
    p.setDefaultNavigationTimeout(30000);
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    const url = process.env.URL || "http://localhost:3000/";
    const click = (s) => p.locator(s).first().click(),
      key = (k) => p.keyboard.press(k),
      fill = (s, v) => p.fill(s, v),
      wait = (s) => p.waitForSelector(s);
    const row = (id) => '.files [data-id="' + id + '"]',
      open = (id) => p.dblclick(row(id)),
      go = (id) => click('nav [data-id="' + id + '"]');
    const multi = async (a, ...ids) => {
      await click(row(a));
      for (const id of ids)
        await p.locator(row(id)).click({ modifiers: ["Control"] });
    };
    const doIt = (a) => click('[data-do="' + a + '"]'),
      field = (id, v) => fill("#ws-" + id, v);
    const step = async (n) => p.waitForFunction((n) => r.step === n, n);
    const make = async (name) => {
      await click('[title="New"]');
      await click('#menu [title="Folder"]');
      await p.keyboard.type(name);
      await key("Enter");
    };
    const passed = async (i) => {
      await wait("dialog[open]");
      assert.ok(await p.evaluate((i) => passedSkill(i), i), "skill " + i);
      console.log("Passed", i, await p.evaluate((i) => catalogue[i][0], i));
    };
    const moduleStart = async (i) => {
      await key("Escape");
      await click(".acNav button:nth-child(2)");
      await click(
        ".acTabs button:nth-child(" +
          (await p.evaluate((i) => trackOf(i) + 1, i)) +
          ")",
      );
      await click(`.acModule[data-skill="${i}"]`);
      await wait("main");
      assert.equal(await p.locator("dialog[open]").count(), 0);
      await p.waitForFunction((i) => activity?.i === i, i);
    };
    const launch = async (i) => {
      if (i < 6) await click("#nextCheck");
      else await moduleStart(i);
    };
    const verify = async (i) => {
      await click(".acNav button:nth-child(3)");
      await click(".acAward:nth-child(" + (i + 1) + ") .acPrimary");
      await fill("#award input", "Avery Quick");
      await click("#award button");
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        click("#certDownload"),
      ]);
      assert.match(d.suggestedFilename(), /Digital .*\.pdf/);
      if (process.env.CERT_DIR)
        await d.saveAs(process.env.CERT_DIR + "/certificate" + i + ".pdf");
      assert.equal(
        await p.evaluate(() =>
          localStorage.ctrlAcademyWeek.includes("Avery Quick"),
        ),
        false,
      );
      await click("#awardPage button");
    };
    const spreadsheet = async (values) => {
      for (let j = 0; j < 3; j++) await field("B" + (j + 2), String(values[j]));
      await key("Control+s");
      await step(1);
      await doIt("sum");
      await doIt("apply");
      await step(2);
      await doIt("chart");
      await doIt("keep");
      await step(3);
    };
    const slides = async (text) => {
      await field("title", "Club survey");
      await doIt("newSlide");
      await field("finding", text);
      await doIt("play");
      await doIt("end");
    };
    const email = async (subject, name) => {
      await field("to", "year7@school.example");
      await field("subject", subject);
      await field(
        "body",
        "Hello team, here is the work for our class. Thank you!",
      );
      await p.selectOption("#ws-attach", name);
      await doIt("send");
    };
    const connect = async () => {
      await click("#tray");
      await click("#wifiList");
      await click("#chooseCampus");
      await click("#connectWifi");
    };
    const download = async (id) => {
      await click('#tasks [title="Microsoft Edge"]');
      await click("#getCells,#getTemplate");
      await click('[data-show="' + id + '"]');
    };
    await p.goto(url);
    await click(".acFeature .acPrimary");
    await click("#beginCheck");
    await require("./warmup.cjs")(p);
    await connect();
    await step(1);
    await click("#tray");
    await p.fill("#volume", "40");
    await passed(0);
    await launch(1);
    const explorer = '#tasks [title="File Explorer"]';
    await click(explorer);
    await click("#win [title=Minimise]");
    await click(explorer);
    await go("pics");
    await wait("#nextCheck");
    assert.equal(await p.evaluate(() => passedSkill(1)), false);
    await launch(2);
    await multi(2, 8);
    await step(1);
    await key("Control+c");
    await go("desktop");
    await key("Control+v");
    await passed(2);
    await launch(3);
    await make("Year 7");
    await open(101);
    await make("English");
    await step(2);
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(2);
    await go("down");
    await click(row(2));
    await key("F2");
    await p.keyboard.type("English Review");
    await key("Enter");
    await step(3);
    await click(row(2));
    await key("Control+x");
    await go("docs");
    await open(101);
    await open(102);
    await key("Control+v");
    await passed(3);
    await launch(4);
    await click(row(2));
    await key("Control+c");
    await go("cloud");
    await key("Control+v");
    await step(1);
    await click(row(101));
    await doIt("ready");
    await passed(4);
    await launch(5);
    await download(9);
    await step(1);
    await click(row(9));
    await key("Control+x");
    await go("docs");
    await key("Control+v");
    await passed(5);
    await moduleStart(1);
    await require("./multitask.cjs")(p, 1);
    await passed(1);
    await launch(6);
    await download(90);
    await open(90);
    for (const selector of ["#wordFile", "#saveAs", "#browseSave"])
      await click(selector);
    await fill("#saveName", "Reef Report");
    await click("#pick-cloud");
    await click("#confirmSave");
    await fill("#observation", "Turtle");
    await click("#saveDoc");
    for (const selector of [
      "#wordFile",
      "#exportPDF",
      "#createPDF",
      "#confirmSave",
      '#tasks [title="Microsoft Edge"]',
      "#attach",
      "#pick-cloud",
      '[data-upload="92"]',
      "#confirmOpen",
      "#handIn",
      "#confirmReceipt",
    ])
      await click(selector);
    await passed(6);
    await launch(7);
    await doIt("safe");
    await go("bin");
    await click(row(5));
    await click('#win [title="Restore"]');
    await passed(7);
    await launch(21);
    for (const id of ["#pwNew", "#pwConfirm"])
      await fill(id, "Pencil!Moon3Swan");
    await click("#pwSubmit");
    await passed(21);
    await launch(8);
    await make("Geography");
    await go("down");
    await click(row(6));
    await key("Control+x");
    await go("docs");
    await open(101);
    await key("Control+v");
    await step(2);
    await click(row(6));
    await key("Control+c");
    await go("cloud");
    await key("Control+v");
    await step(3);
    await go("bin");
    await click(row(5));
    await click('#win [title="Restore"]');
    await doIt("safe");
    await passed(8);
    await key("Escape");
    await verify(0);
    await launch(9);
    await fill(".search input", "rain");
    await click(row(6));
    await step(1);
    await p.dragAndDrop(row(6), 'nav [data-id="pics"]');
    await step(2);
    await multi(0, 3);
    await key("Control+x");
    await go("docs");
    await key("Control+v");
    await require("./multitask.cjs")(p, 9);
    await passed(9);
    await launch(10);
    assert.match(await p.innerText(".webArticle"), /Fieldwork.docx/);
    await wait("#wmDivider");
    await fill("#observation", "Reef survey");
    await step(1);
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(1);
    assert.equal(await p.innerText("#observation"), "Reef survey");
    await click("#observation");
    await key("Control+a");
    await key("Control+b");
    await step(2);
    await key("Control+s");
    await passed(10);
    await launch(11);
    await spreadsheet([5, 12, 7]);
    await passed(11);
    await launch(12);
    await slides("Music won with 12 votes");
    await passed(12);
    await launch(13);
    await field("query", "coral");
    await doIt("search");
    await doIt("institute");
    await field("cite", "Reef Institute (2025)");
    await doIt("cite");
    await passed(13);
    await launch(14);
    await p.selectOption("#ws-recipient", "Year 7 team");
    await p.selectOption("#ws-permission", "Can view");
    await doIt("share");
    await email("Project update", "Report.docx");
    await passed(14);
    await launch(15);
    await doIt("report");
    await doIt("safe");
    await passed(15);
    await launch(16);
    await doIt("network");
    await connect();
    await doIt("retry");
    await doIt("clear");
    await passed(16);
    await launch(17);
    await spreadsheet([13, 8, 11]);
    await slides("Art won with 13 votes");
    await email("Club results", "Clubs.pptx");
    await passed(17);
    await key("Escape");
    await verify(1);
    await p.reload();
    assert.equal(await p.evaluate(() => courseCount()), 19);
    assert.equal(
      await p.locator(".acFeature h2").innerText(),
      "Archive rescue",
    );
    await click(".acTools [aria-label=Settings]");
    await click("#resetProgress");
    await click("#confirmReset");
    await wait(".acFeature");
    await p.waitForFunction(() => courseCount() === 0);
    assert.equal(
      await p.evaluate(() => Object.keys(progressBook().awards).length),
      0,
    );
    assert.deepEqual(errors, []);
    console.log(
      "Both certificates, resume, reset and independent progression passed.",
    );
  } catch (e) {
    console.error(
      await p.evaluate(() => [
        activity?.i,
        r?.step,
        current()?.title,
        pc?.active,
        document.querySelector("#feedback")?.innerText,
        document.querySelector("#cue")?.innerText,
      ]),
    );
    if (process.env.CERT_DIR)
      await p.screenshot({ path: process.env.CERT_DIR + "/fail.png" });
    throw e;
  } finally {
    await b.close();
  }
})();
