// Exercise the classroom UI and deployed worker source with an in-memory
// connection and a simulated GitHub REST boundary. No live writes.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  crypto = require("node:crypto");
const base = process.env.URL || "http://127.0.0.1:3401/",
  origin = "https://kkieren999.github.io";
const service = "https://ctrl-academy-sync.racingelm2048.chatgpt.site";
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");
const files = new Map(),
  errors = [];
let pairing,
  online = true,
  privateRepo = true,
  handler,
  token;
async function setup() {
  const worker = (
    await import(process.env.WORKER_PATH || "../_sync/worker.mjs")
  ).default;
  let row;
  const env = {
    SYNC_KEY: crypto.randomBytes(32).toString("hex"),
    DB: {
      prepare(sql) {
        if (sql.startsWith("INSERT"))
          return {
            bind: (sealed, pairing_hash) => ({
              run: async () => {
                row = { sealed, pairing_hash };
              },
            }),
          };
        return { first: async () => row };
      },
    },
  };
  token = "github_pat_" + crypto.randomBytes(32).toString("hex");
  global.fetch = async (url, opts) => {
    assert.equal(opts.headers.Authorization, "Bearer " + token);
    assert.equal(opts.redirect, "error");
    if (url === "https://api.github.com/user")
      return Response.json({ login: "kkieren999" });
    const repo = "kkieren999/Ctrl-Academy-Progress",
      remote = "https://api.github.com/repos/" + repo;
    if (url === remote)
      return Response.json({ full_name: repo, private: privateRepo });
    assert(url.startsWith(remote + "/contents/progress/"));
    const name = url.slice(remote.length + 10);
    const previous = files.get(name);
    if (!opts.body)
      return previous
        ? Response.json(previous)
        : Response.json({}, { status: 404 });
    const { content, sha } = JSON.parse(opts.body);
    if (sha !== previous?.sha) return Response.json({}, { status: 409 });
    const file = {
      content,
      encoding: "base64",
      sha: hash(content).slice(0, 40),
    };
    files.set(name, file);
    return Response.json({ content: file });
  };
  handler = async (action, data, from = origin) =>
    worker.fetch(
      new Request(service + "/" + action, {
        method: "POST",
        headers: { origin: from, "content-type": "application/json" },
        body: JSON.stringify(data),
      }),
      env,
    );
  assert.equal((await handler("connect", { token })).status, 403);
  privateRepo = false;
  assert.equal((await handler("connect", { token }, service)).status, 502);
  privateRepo = true;
  const cfg = await handler("connect", { token }, service);
  assert.equal(cfg.status, 200);
  pairing = (await cfg.json()).pairing;
  assert(!JSON.stringify(row).includes(token));
  assert(!JSON.stringify(row).includes(pairing));
}
(async () => {
  await setup();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const history = [];
  const visit = async (url = base) => {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route(service + "/**", async (route) => {
      const req = route.request();
      if (!online) return route.abort();
      const action = req.url().split("/").pop();
      const headers = {
        "access-control-allow-origin": new URL(base).origin,
        "access-control-allow-methods": "POST",
        "access-control-allow-headers": "content-type",
        "content-type": "application/json",
      };
      if (req.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      const data = req.postDataJSON();
      history.push([action, data]);
      const result = await handler(action, data);
      return route.fulfill({
        headers,
        status: result.status,
        body: await result.text(),
      });
    });
    p.setDefaultTimeout(11000);
    await p.goto(url);
    await p.waitForSelector("#studentLogin");
    return p;
  };
  const click = (p, a) => p.click('[data-action="' + a + '"]');
  const enter = async (p, c) => {
    await p.fill("#entryCode", c);
    await p.click("#studentLogin .primary");
  };
  const signout = async (p) =>
    Promise.all([p.waitForEvent("load"), p.click("#exitAccount")]);
  const synced = (p) =>
    p.waitForSelector(
      '#autosave[aria-label*="private class folder"][data-state="saved"]',
    );
  try {
    const teacher = await visit(),
      pw = crypto.randomUUID();
    await click(teacher, "teacher");
    await click(teacher, "register");
    await teacher.fill("#teacherPass", pw);
    await teacher.fill("#confirmPass", pw);
    await teacher.click("form .primary");
    await click(teacher, "newClass");
    await teacher.fill("#className", "Test 7Z");
    await teacher.fill("#qty", "2");
    await teacher.click("#newClassForm .primary");
    await teacher.waitForSelector(".cardList b");
    const [first, second] = await teacher
      .locator(".cardList b")
      .allTextContents();
    await click(teacher, "discard");
    await click(teacher, "connect");
    await teacher.fill("#pairKey", pairing);
    await teacher.click("#connectClass .primary");
    const link = await teacher.inputValue("#classLink");
    assert(!link.includes(pairing));
    assert(link.startsWith(origin + "/Ctrl-Academy/#class="));
    const route = base.split("#")[0] + "#" + link.split("#")[1];
    const a = await visit(route);
    await enter(a, first);
    await a.click("#stop0");
    await require("./warmup.cjs")(a);
    await a.click("#tourSkip");
    await a.click('#tasks [title="File Explorer"]');
    await synced(a);
    assert.match(await a.innerText("#score"), /100 XP/);
    assert.equal(await a.locator(".saveProgress").count(), 0);
    const b = await visit(route);
    await enter(b, first);
    await b.click("#stop0");
    assert.match(await b.innerText("#lesson"), /Step 2/);
    await b.click('#win [title="Minimise"]');
    await signout(b);
    const other = await visit(route);
    await enter(other, second);
    await synced(other);
    assert.equal(await other.innerText("#score"), "0 XP");
    const writes = history
      .filter(([method]) => method === "write")
      .map((v) => v[1]);
    const w = writes.at(-1);
    assert.notEqual(w.id, writes[0].id);
    assert.equal(
      (await handler("write", { ...w, id: writes[0].id })).status,
      403,
    );
    assert.equal((await handler("write", w)).status, 409);
    assert.equal((await handler("reports", { ...w, ids: [w.id] })).status, 403);
    assert.equal(
      (await handler("open", { ...w, proof: "0".repeat(64) })).status,
      403,
    );
    assert.equal((await handler("open", w, "https://example.org")).status, 403);
    privateRepo = false;
    assert.equal((await handler("open", w)).status, 502);
    privateRepo = true;
    await click(teacher, "refresh");
    await teacher.waitForSelector("#update:not(:empty)");
    await click(teacher, "person0");
    assert.match(await teacher.innerText("dialog"), /150 XP/);
    await teacher.keyboard.press("Escape");
    await a.click('#win [title="Minimise"]');
    await a.waitForSelector("#autosave[data-state=pending]");
    await a.evaluate(() => window.dispatchEvent(new Event("online")));
    await a.waitForSelector("#autosave[data-state=error]");
    assert.match(await a.innerText("#syncState"), /online copy changed/);
    await enter(b, first);
    await b.click("#stop0");
    assert.match(await b.innerText("#lesson"), /Step 3/);
    online = false;
    await b.click('#tasks [title="File Explorer"]');
    await b.evaluate(() => window.dispatchEvent(new Event("online")));
    await b.waitForSelector("#autosave[data-state=error]");
    await b.reload();
    await enter(b, first);
    await b.click("#stop0");
    assert.match(await b.innerText("#lesson"), /Step 4/);
    online = true;
    await b.evaluate(() => window.dispatchEvent(new Event("online")));
    await synced(b);
    await click(teacher, "person1");
    await click(teacher, "reset");
    await click(teacher, "replace");
    await teacher.waitForSelector(".cardList b");
    await click(teacher, "discard");
    assert.equal((await handler("open", w)).status, 403);
    for (const secret of [
      token,
      pairing,
      first,
      second,
      pw,
      "Volcanoes",
      "Test 7Z",
    ]) {
      for (const file of files.values())
        assert(!Buffer.from(file.content, "base64").includes(secret));
    }
    assert(!JSON.stringify(history).includes(first));
    assert(!JSON.stringify(history).includes(second));
    assert.deepEqual(errors, []);
    console.log(
      "GitHub sync integration passed. Pairing, two PCs, private-only writes, separate agents, teacher reports, stale save protection, offline retry and revocation.",
    );
  } finally {
    await browser.close();
  }
})();
