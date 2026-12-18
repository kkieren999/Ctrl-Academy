const school = (() => {
  const brand =
    '<div class="brand"><b>' +
    icon("CornerDownLeft", 23) +
    "</b>Ctrl Academy</div>";
  const cover =
    '<div class="cover">' +
    brand +
    '<div class="label">Year 7 &nbsp; / &nbsp; Digital skills</div><h1>Operation<br><span style="color:#92ffdf">File Rescue</span></h1><p>Join Byte to rescue lost files, outsmart Glitch and earn your PC skills certificate.</p><div class="art"><svg aria-hidden="true" viewBox="0 0 360 210" preserveAspectRatio="none"><g stroke="#d8cbff" opacity=".33" stroke-width="2.4" fill="none"><path d="M0 51H34L63 80H122 M0 65H25L53 93H85 M224 135H293L324 166H360 M230 151H288L315 178H360"/><circle cx="85" cy="93" r="4"/><circle cx="230" cy="151" r="4"/><path stroke-dasharray="5 7" d="M120 128 Q200 220 262 125 T345 69"/></g><g fill="#ffdd6c"><path d="M60 117l4 11 10 4-10 4-4 11-4-11-10-4 10-4z"/><path d="M240 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g></svg>' +
    byteArt.replace('class="byte"', 'class="bot"') +
    glitchArt +
    '</div><div class="chip row">' +
    icon("ShieldCheck") +
    "Practice safely on a virtual school PC</div></div>";
  const root = $("#ctrl-door");
  const emptyState = () => ({ m: 0, earned: [], runs: [], pathVersion: 1 });
  let kind = "none",
    loginCode = "",
    student = null,
    keyring,
    auth,
    roster,
    vault,
    busy = false,
    dirty = false,
    writing = null,
    last = "",
    rawSave,
    saveFailed = false,
    cloud = null,
    syncStatus = "",
    teacherError = "",
    idleTimer,
    snapshot,
    cardList = [],
    revealed = false;
  const accountButton = (action, content, cls = "", attrs = "") =>
    `<button type="button" data-action="${action}" class="${cls}" ${attrs}>${content}</button>`;
  const B = accountButton;
  const submit = (title, ic = "ArrowRight") =>
    `<button type="submit" class="primary">${title} ${icon(ic)}</button>`;
  const notice = '<div class="err" role="alert"></div>';
  const errors = {
    invalid:
      "Code not found here. Check your two words and digits. Using a new PC? Load your class file or progress file first.",
    conflict: "Another tab saved a newer version. Sign in again.",
    data: "This profile could not be opened. Check your file and code.",
    full: "This class is full.",
  };
  function fail(msg) {
    throw new Error(msg);
  }
  const fmt = (i) => "Agent " + String(i).padStart(2, "0");
  const formPage = (html) => {
    root.innerHTML =
      '<div class="entry">' +
      cover +
      '<div class="right"><div class="form stack">' +
      html +
      "</div></div></div>";
    window.scrollTo(0, 0);
  };
  function displayError(e) {
    const target = dialog.open ? $("dialog .err") : $("#ctrl-door .err");
    const message =
      Object.values(errors).includes(e.message) || e.name === "Friendly"
        ? e.message
        : "Could not save or open this profile. Check browser storage and the file you selected.";
    if (target) target.textContent = message;
    else showSync(message, true);
  }
  function friendly(text) {
    const e = new Error(text);
    e.name = "Friendly";
    throw e;
  }
  function login(message = "") {
    pending = null;
    loginCode = "";
    kind = "none";
    document.body.classList.add("signedOut");
    root.hidden = false;
    const linked = !!classSync.invitation();
    formPage(`<div><div class="label">${linked ? "Class login" : "Student login"}</div><h1>Ready to play?</h1><p>${linked ? "Enter your teacher’s two words and number. Your progress will sync automatically." : "Enter your two words and number. For a class, open your teacher’s link first."}</p></div>
  ${message ? '<div class="ok" role="status">' + esc(message) + "</div>" : ""}
  ${linked ? "" : B("first", "New here? Help me get started " + icon("ArrowRight", 15), "link firstHelp")}
  <form id="studentLogin" class="stack" autocomplete="off">
  <div><label for="entryCode">Your login code</label><div class="field">${icon("KeyRound", 20)}<input id="entryCode" type="password" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="60" required placeholder="Word-Word-1234">${B("eye", icon("Eye"), "", 'aria-label="Show code"')}</div>
  <div class="between"><small>Spaces or hyphens both work.</small>${B("lost", "Lost your code?", "link")}</div></div>
  ${notice}${submit("Log in")}</form>
  <div class="or">First time practising on your own?</div>
  ${B("create", icon("UserRoundPlus") + "Create my code", "outline")}
  <div class="tip"><div class="row">${icon("Monitor", 20)}<small>${linked ? "Use the same class link and code on another PC." : "Your own code saves on this browser. Load a file for a class list or backup."}</small></div>${B("load", icon("FolderOpen") + "Load a file", "link")}</div>
  <div class="between">${B("teacher", icon("Users") + "Teacher area", "link")}${B("guest", "Guest practice", "link")}</div><small>Guest progress is shared by everyone using this browser profile.</small>`);
  }
  function firstLogin() {
    formPage(`<h1>How are you joining?</h1>
      <p>Choose the option that fits your lesson.</p>
      <div class="tip"><b>With my class</b><p>Open the link your teacher gave you, then enter the code on your card. If your teacher gave you a class file, load it first.</p>${B("load", "Load a class file", "link")}</div>
      <div class="tip"><b>On my own</b><p>Create a private code. Keep it safe and use the same browser next time.</p>${B("create", "Create my code", "outline")}</div>
      <small>Just exploring? Guest progress is shared with others using this browser.</small>${B("guest", "Try guest practice", "link")}${B("login", "Back to login", "outline")}`);
  }
  function lost() {
    formPage(
      `<h1>Lost your code?</h1><p>Check your planner. If your teacher issued your code, ask them privately for a replacement. They can carry over progress you’ve shared.</p><p>Personal codes cannot be recovered. A new code starts a separate profile.</p>${B("login", "Back to login", "primary")}`,
    );
  }
  function showCode(code) {
    loginCode = code;
    formPage(`<div><div class="label">Personal profile</div><h1>Meet your code</h1><p>Write this code inside your planner. You’ll need it each time you log in.</p></div>
  <div class="secret">${esc(code)}</div>
  ${B("create", icon("Shuffle") + "Try different words", "link")}
  <div class="tip row">${icon("ShieldCheck", 23)}<span>Keep it private. Anyone with your code can open your profile. Progress saves automatically here. For another computer, download a backup in Settings.</span></div>
  <form id="finish" class="stack"><label class="confirm"><input type="checkbox" required id="written">I’ve written down my code.</label>${notice}${submit("Start my journey")}</form>
  ${B("login", "Back to login", "link")}`);
  }
  // Device-only profiles use a slow KDF and authenticated encryption. No raw
  // login, teacher credential or school bearer token goes into browser storage.
  const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
  const encode = (a) =>
    btoa(Array.from(a, (b) => String.fromCharCode(b)).join(""));
  const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const text = new TextEncoder();
  const normal = (s) => s.toLowerCase().replace(/[ -]/g, "");
  function deviceCode() {
    const a =
      "Brisk Bold Crisp Daisy Daring Deep Fancy Fast Fierce Fresh Fuzzy Giant Great Indigo Jolly Jade Kind Lively Long Lime Loud Merry Mild Orange Pink Polite Proud Rare Rapid Sharp Sandy Smart Small Soft Speedy Spicy Spotty Springy Strong Sweet Teal Wavy Warm Windy Wise Zippy Blue Green Magic Silent Happy Tiny Purple Silver Bright Cosmic Red Gold Sunny Brave Mighty Lucky Misty Swift Star Moon Quick Shiny Aqua Velvet Marble Honey Copper Coral Frosty Wild Calm Snowy Lunar Royal Cloud Sky Sailor Stone Solar Ocean Winter Spring Autumn Summer Bouncy Iron Amber Neon Gentle Clever Ruby Olive Apple Lemon Cherry Mint Mango Peach Pearl Plum Shadow Thunder Crystal Forest River Rocky Violet Light Rainbow Comet".split(
        " ",
      );
    const b =
      "Acorn Ant Arctic Arrow Atlas Beach Beetle Bloom Blossom Bolt Boulder Bridge Bunny Castle Cedar Chilli Chip Clover Cloud Coast Crab Crown Dawn Delta Dolphin Dove Drum Dune Elm Fish Flame Flower Gecko Goose Hawk Gull Jet Kiwi Lantern Lark Lizard Lotus Lynx Macaw Meteor Nova Oasis Orbit Parrot Peak Piano Pixel Pond Prism Reef Sailfish Scout Seed Skate Snow Spark Sprout Squid Sun Surf Toad Tree Willow Wind Wing Zebra Otter Eagle Horse Lion Tiger Panda Fox Owl Robin Sail Boat Planet Star Rabbit Mouse Badger Deer Wolf Berry Falcon Frog Finch Mountain Island Bear Swan Koala Shark Duck Pebble River Pine Maple Rocket Wave Dragon Puffin Moose Turtle Bird Leaf Cave Garden Meadow Orchid Daisy Lake Hill Elk Kite Stone Shell Bee Reed Storm Cricket Whale Trout Ray Seal Pup Jaguar Camel Ridge Oak Nest Moon Wren Brook".split(
        " ",
      );
    const pick = (n) => {
      const sample = new Uint32Array(1);
      do {
        crypto.getRandomValues(sample);
      } while (sample[0] >= 2 ** 32 - (2 ** 32 % n));
      return sample[0] % n;
    };
    return (
      a[pick(a.length)] + "-" + b[pick(b.length)] + "-" + (1000 + pick(9000))
    );
  }
  async function deviceKey(code, teacher = false) {
    if (!crypto.subtle)
      friendly("Open the secure GitHub Pages site, or use guest practice.");
    const raw = await crypto.subtle.importKey(
      "raw",
      text.encode(teacher ? code : normal(code)),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: text.encode(
            "CtrlAcademy/v1/" + (teacher ? "educator" : "student"),
          ),
          iterations: 600000,
          hash: "SHA-256",
        },
        raw,
        256,
      ),
    );
    const derive = async (domain) =>
      new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new Uint8Array([domain, ...bits]),
        ),
      );
    return {
      id: (teacher ? "ctrlTeacher." : "ctrlDevice.") + encode(await derive(0)),
      ticket: encode(await derive(1)),
      key: await rawKey(encode(await derive(2))),
    };
  }
  async function signIn(code, create = false) {
    if (create && !loginCode) friendly("Choose a code first.");
    if (!/^[a-z]+[ -]*[a-z]+[ -]*[0-9]{4}$/i.test(code.trim()))
      fail(errors.invalid);
    student = null;
    cloud = null;
    syncStatus = "";
    keyring = await deviceKey(code);
    snapshot = localStorage.getItem(keyring.id);
    let ticket = await ticketFor(keyring);
    if (create) {
      if (snapshot || ticket)
        friendly("That code is taken. Choose different words.");
      await localWrite(JSON.stringify(emptyState()));
    }
    let saved = snapshot ? await unseal(keyring.key, snapshot) : null;
    let connection,
      remote,
      adopt = false;
    const access =
      classSync.invitation() ||
      (ticket?.invite ? { room: ticket.roomId, key: ticket.invite } : null);
    if (!create && access && (!saved || saved.seat)) {
      connection = await classSync.student(access, keyring, setSyncStatus);
      try {
        remote = await connection.read();
      } catch (e) {
        if (e.status === 403 || e.status === 404)
          friendly(
            "Check your class link and private code. Ask your teacher if your code has changed.",
          );
        if (
          !snapshot ||
          !ticket ||
          ticket.roomId !== access.room ||
          ticket.invite !== access.key
        )
          friendly(
            "Couldn’t reach your class. Check the connection and try again.",
          );
        connection.setStudent(ticket.id);
        connection.disconnected();
      }
      if (remote) {
        ticket = await unseal(await rawKey(keyring.ticket), remote.ticket);
        validateTicket(ticket);
        if (
          ticket.roomId !== access.room ||
          ticket.invite !== access.key ||
          (remote.encrypted ? !classSync.sha(remote.sha) : remote.sha !== null)
        )
          fail(errors.data);
        if (saved && saved.seat !== ticket.id) fail(errors.invalid);
        connection.setStudent(ticket.id);
        const choice = connection.choose(snapshot, remote);
        adopt = choice === "remote";
        if (choice === "conflict") {
          const local = await unseal(keyring.key, snapshot),
            other = await unseal(keyring.key, remote.encrypted);
          const message =
            "This PC and your online save both changed. Your PC has " +
            local.state.earned.length +
            " steps. Your online save has " +
            other.state.earned.length +
            " steps.";
          adopt = confirm(
            message + " Use the online save and replace this PC’s copy?",
          );
          if (
            !adopt &&
            !confirm(
              "Use this PC’s copy to replace the online save instead? Cancel to stop and keep both copies.",
            )
          )
            friendly(
              "No progress changed. Ask your teacher before choosing a copy.",
            );
        }
        if (adopt) saved = await unseal(keyring.key, remote.encrypted);
        if (saved && saved.seat !== ticket.id) fail(errors.invalid);
        if (saved) validateState(saved.state);
        const pack = storedClass(ticket.roomId) || { tickets: {}, revision: 0 };
        pack.tickets[keyring.id] = remote.ticket;
        localStorage.setItem(roomPrefix + ticket.roomId, JSON.stringify(pack));
      }
    }
    if (!saved && !ticket) fail(errors.invalid);
    if (saved?.seat && !ticket)
      friendly(
        "This class code has changed. Ask your teacher for the latest class file.",
      );
    student = ticket || null;
    if (student && saved && saved.seat !== student.id) fail(errors.invalid);
    const profile = saved?.state || emptyState();
    validateState(profile);
    if (student) {
      const before = profile.earned.length;
      student.steps.forEach((count, i) => {
        for (let j = 0; j < count; j++)
          if (!profile.earned.includes(i + "-" + j))
            profile.earned.push(i + "-" + j);
      });
      const screenChanged = mergeScreenSkill(profile, student);
      const changed = before !== profile.earned.length || screenChanged;
      if (
        adopt ||
        changed ||
        !snapshot ||
        !localStorage.getItem(reportPrefix + student.id)
      )
        await localWrite(JSON.stringify(profile));
      if (connection) {
        if (remote)
          connection.remember(
            adopt && !changed ? snapshot : remote.encrypted,
            remote.sha,
          );
        cloud = connection;
        if (!remote) setSyncStatus("offline");
        cloud.queue(snapshot, localStorage.getItem(reportPrefix + student.id));
      }
    }
    loginCode = code.trim();
    begin("device", profile);
  }
  function guest() {
    let data;
    try {
      data = JSON.parse(localStorage.ctrlAcademyWeek);
    } catch {}
    begin("guest", data || emptyState());
  }
  function begin(mode, profile) {
    validateState(profile);
    kind = mode;
    state = profile;
    last = JSON.stringify(state);
    root.hidden = true;
    root.replaceChildren();
    document.body.classList.remove("signedOut");
    migrateProfile();
    preferences();
    updateSaveStatus();
    if (syncStatus) setSyncStatus(syncStatus);
    missions();

    activity();
  }
  function validateState(s) {
    const reject = () => fail(errors.data);
    if (
      !s ||
      typeof s !== "object" ||
      (s.volume != null &&
        (!Number.isInteger(s.volume) || s.volume < 0 || s.volume > 100))
    )
      reject();
    if (s.demoSpeed != null && ![1, 1.55, 0.65].includes(s.demoSpeed)) reject();
    for (const name of ["spent", "bonus"])
      if (s[name] != null && !Number.isSafeInteger(s[name])) reject();
    for (const name of ["chests", "owned", "traps"])
      if (s[name] != null && !Array.isArray(s[name])) reject();
    if (
      !validScreenSkill(s.screenSkill) ||
      !Array.isArray(s.earned) ||
      !Array.isArray(s.runs) ||
      !Number.isInteger(s.m) ||
      s.m < 0 ||
      s.m >= levels.length
    )
      reject();
    if (
      s.earned.length > levelSizes.reduce((a, b) => a + b, 0) ||
      s.earned.some(
        (id) => typeof id !== "string" || !/^\d-\d{1,2}$/.test(id),
      ) ||
      s.runs.length > levels.length
    )
      reject();
    for (const [i, run] of [...s.runs, s.lab].entries()) {
      if (!run) continue;
      if (
        !Array.isArray(run.files) ||
        !Number.isInteger(run.step) ||
        !Number.isSafeInteger(run.next)
      )
        reject();
      if (
        run.step < 0 ||
        run.step > (levelSizes[i] || 0) ||
        run.files.length > 5000
      )
        reject();
      for (const k of ["phase", "boot", "attachment"])
        if (run[k] != null && !Number.isSafeInteger(run[k])) reject();
      const view = run.explorer;
      if (
        view &&
        (!Array.isArray(view.sel) ||
          typeof view.query !== "string" ||
          !Number.isInteger(view.sort) ||
          view.sort < -1 ||
          view.sort > 3 ||
          (view.clip &&
            (!Array.isArray(view.clip.ids) ||
              !view.clip.ids.every(Number.isSafeInteger) ||
              typeof view.clip.cut !== "boolean")))
      )
        reject();
      if (
        run.recent &&
        (!Array.isArray(run.recent) || !run.recent.every(Number.isSafeInteger))
      )
        reject();
      const ids = new Set(run.files.map((f) => f.id));
      const location = (id) =>
        (typeof id === "string" && Object.hasOwn(places, id)) || ids.has(id);
      if (!location(run.loc)) reject();
      const parents = new Map();
      for (const f of run.files) {
        if (
          !Number.isSafeInteger(f.id) ||
          !location(f.p) ||
          typeof f.name !== "string" ||
          f.name.length > 2048
        )
          reject();
        parents.set(f.id, f.p);
      }
      for (const id of ids) {
        let depth = 0;
        for (let p = id; parents.has(p); p = parents.get(p))
          if (++depth > ids.size) reject();
      }
    }
  }
  const quiet = () => !!student?.muted;
  const allowed = (i) => !student || i < student.unlocked * 3;
  const canPrint = () => !student || student.approved;
  const syncLabels = {
    queued: [
      "pending",
      "Saved here",
      "Saved on this PC. Waiting to sync with your class.",
      "Monitor",
    ],
    syncing: [
      "pending",
      "Syncing…",
      "Saving to your private class folder",
      "RefreshCw",
    ],
    synced: [
      "saved",
      "Synced",
      "Saved on this PC and in your private class folder",
      "Cloud",
    ],
    offline: [
      "error",
      "Offline",
      "Saved on this PC. Class sync will retry automatically.",
      "Monitor",
    ],
    conflict: [
      "error",
      "Two copies",
      "Your online copy changed. Log in again to choose which copy to keep.",
      "CircleHelp",
    ],
    expired: [
      "error",
      "Check code",
      "Class sync paused. Check your class link and code with your teacher.",
      "CircleHelp",
    ],
    large: [
      "error",
      "PC only",
      "This save is too large to sync. Download a backup in Settings.",
      "CircleHelp",
    ],
  };
  function setSyncStatus(value) {
    syncStatus = value;
    updateSaveStatus();
    if (kind !== "device") return;
    if (syncLabels[value][0] === "error") showSync(syncLabels[value][2], true);
    else if (
      !saveFailed &&
      Object.values(syncLabels).some(
        (label) => label[2] === $("#syncState").textContent,
      )
    )
      $("#syncState").hidden = true;
  }
  function updateSaveStatus() {
    const bar = $("#autosave");
    bar.hidden = kind !== "device";
    if (bar.hidden) return;
    const [style, label, detail, symbol] = saveFailed
      ? [
          "error",
          "Unsaved",
          "Check browser storage and retry in Settings",
          "CircleHelp",
        ]
      : dirty
        ? ["pending", "Saving…", "Saving on this browser", "RefreshCw"]
        : cloud && syncLabels[syncStatus]
          ? syncLabels[syncStatus]
          : [
              "saved",
              "Saved here",
              "Progress saved automatically in this browser",
              "CheckCircle2",
            ];
    const description = $("#syncDescription");
    if (description) description.textContent = detail;
    if (bar.title === detail) return;
    bar.dataset.state = style;
    bar.title = detail;
    bar.setAttribute("aria-label", detail);
    bar.innerHTML = icon(symbol, 16) + "<span>" + label + "</span>";
  }
  function statusText() {
    if (student)
      return (
        fmt(student.seat) +
        " · " +
        esc(student.room) +
        (cloud
          ? "<br>Use your class link on another PC. Wait for Synced or log out before switching."
          : "<br>Progress saves on this PC. Log out when you finish.")
      );
    if (kind === "device")
      return "Progress saves automatically in this browser. Use this computer next time.";
    return "Guest practice · This progress is shared by anyone using this browser profile.";
  }
  function showSync(text, error = false) {
    const bar = $("#syncState");
    bar.hidden = false;
    bar.className = error ? "failed" : "";
    bar.textContent = text;
    if (!error)
      setTimeout(() => {
        if (bar.textContent === text) bar.hidden = true;
      }, 2200);
  }
  function save() {
    if (kind === "guest") {
      try {
        localStorage.ctrlAcademyWeek = JSON.stringify(state);
      } catch {
        $("#storage").hidden = false;
      }
      return;
    }
    if (kind !== "device") return;
    const serial = JSON.stringify(state);
    if (serial === last && !dirty) return;
    rawSave = serial;
    dirty = true;
    saveFailed = false;
    updateSaveStatus();
    // Start encryption now. While it runs, coalesce new actions into rawSave.
    flush();
  }
  async function flush() {
    if (writing) return writing;
    writing = (async () => {
      while (dirty) {
        const serial = rawSave;
        if (kind === "device") await localWrite(serial);
        last = serial;
        dirty = rawSave !== serial;
        if (
          saveFailed ||
          $("#syncState").textContent.startsWith("Unsaved progress.")
        )
          $("#syncState").hidden = true;
        saveFailed = false;
      }
      return true;
    })()
      .catch((e) => {
        saveFailed = true;
        showSync(
          "Unsaved progress. " +
            (Object.values(errors).includes(e.message)
              ? e.message
              : "Check browser storage and retry in Settings."),
          true,
        );
        return false;
      })
      .finally(() => {
        writing = null;
        updateSaveStatus();
        if (dirty && !saveFailed) flush();
      });
    return writing;
  }
  window.addEventListener("beforeunload", (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  window.addEventListener("online", () => cloud?.send());
  document.addEventListener("visibilitychange", async () => {
    if (!document.hidden || !cloud) return;
    if (dirty) await flush();
    cloud?.send();
  });
  window.addEventListener("pagehide", () => cloud?.send());
  function endSession() {
    cloud?.stop();
    dirty = false;
    loginCode = "";
    auth = student = keyring = null;
    location.reload();
  }
  async function logout(force = false) {
    while (!force && dirty) {
      if (await flush()) continue;
      modal(
        "Progress has not saved",
        '<p>Retry before leaving, or sign out now and lose the last unsaved changes.</p><button class="primary" onclick="dialog.close();school.logout()">Retry</button><button onclick="school.logout(true)">Log out without saving</button>',
      );
      return;
    }
    if (!force && cloud) {
      document.body.inert = true;
      let done = false;
      try {
        done = await cloud.finish();
      } finally {
        document.body.inert = false;
      }
      if (!done) {
        modal(
          "Progress saved on this PC",
          '<p>Class sync has not finished. Use this browser next time to retry. Your other PCs may have an older copy.</p><button class="primary" onclick="dialog.close();school.logout()">Retry sync</button><button onclick="school.logout(true)">Log out with local copy</button>',
        );
        return;
      }
    }
    endSession();
  }
  function activity() {
    clearTimeout(idleTimer);
    if (kind === "teacher" || kind === "device")
      idleTimer = setTimeout(() => logout(true), 20 * 60 * 1000);
  }
  for (const e of ["pointerdown", "keydown", "input"])
    document.addEventListener(e, activity);
  const avatars = ["🦊", "🐼", "🐯", "🐸", "🐙", "🦉"];
  function preferences() {
    document.body.classList.toggle("lowMotion", !!state.reduced);
    document.body.classList.toggle("bigText", !!state.large);
    document.body.classList.toggle("contrast", !!state.contrast);
  }
  function top(title, back = "back") {
    return (
      '<div class="top between">' +
      brand +
      '<div class="row">' +
      (back ? B(back, icon("ArrowLeft") + "Back", "link") : "") +
      B("logout", icon("LogOut") + "Log out", "link") +
      '</div></div><div class="shell"><div class="between"><h1>' +
      title +
      '</h1><span role="status" id="update" class="ok"></span></div>'
    );
  }
  function settings(tab = 0) {
    if (kind === "none" || demo) return;
    window.speechSynthesis?.cancel();
    revealed = false;
    document.body.classList.add("signedOut");
    root.hidden = false;
    const option = (key, title, sub, invert = false) =>
      `<label class="option"><span><b>${title}</b><small>${sub}</small></span><input type="checkbox" data-pref="${key}" ${invert ? "data-invert" : ""} ${Boolean(state[key]) !== invert ? "checked" : ""}></label>`;
    const pages = [
      `<div class="stack"><p>Choose an avatar and a made-up nickname. Leave out your real name.</p><div class="avatars">${avatars.map((a, i) => B("avatar" + i, a, "", `aria-pressed="${a === (state.avatar || avatars[0])}" aria-label="${["Fox", "Panda", "Tiger", "Frog", "Octopus", "Owl"][i]}"`)).join("")}</div><label>Nickname<div class="field"><input id="nick" maxlength="18" autocomplete="off" value="${esc(state.agent || "")}" placeholder="Optional"></div></label>
    <div class="tip">${rank()} · ${total()}/9 missions · ${experience(state)} XP</div>${B("shop", icon("Star") + "Customise in the shop", "outline")}</div>`,
      (quiet()
        ? '<p class="tip">Sound is currently muted by your teacher.</p>'
        : "") +
        option(
          "muted",
          "Sound effects",
          "Play chimes for actions and rewards.",
          true,
        ) +
        `<label class="option"><span>Volume <b id="loud">${state.volume ?? 70}%</b></span><input id="profileVolume" type="range" min="0" max="100" value="${state.volume ?? 70}"></label>` +
        option(
          "noErrors",
          "Mistake sounds",
          "Visual corrections always stay on.",
          true,
        ) +
        B("test", "Test sound", "link"),
      option(
        "large",
        "Larger text",
        "Increase the size of Byte’s instructions.",
      ) +
        option(
          "contrast",
          "High contrast",
          "Make task text and focus outlines clearer.",
        ) +
        option(
          "reduced",
          "Reduce motion",
          "Reduce extra animation and confetti.",
        ) +
        option(
          "noHints",
          "Automatic hints",
          "Highlight the correct control after a mistake.",
          true,
        ) +
        option(
          "read",
          "Read instructions aloud",
          "Use an installed, local English voice.",
        ) +
        `<label class="option"><span>Show me speed</span><select id="speed">${[
          [1.55, "Slow"],
          [1, "Normal"],
          [0.65, "Fast"],
        ]
          .map(
            ([v, label]) =>
              `<option value="${v}" ${v === (state.demoSpeed || 1) ? "selected" : ""}>${label}</option>`,
          )
          .join("")}</select></label>`,
      '<div class="stack"><p>' +
        statusText() +
        "</p>" +
        (kind === "guest"
          ? "<p>Guest practice has no login code.</p>"
          : '<p>Only show your code when nobody else can see your screen.</p><div id="privateCode" class="secret">•••• – •••• – ••••</div>' +
            B("reveal", "Show my code", "outline") +
            "<small>Profiles log out after 20 minutes of inactivity.</small>") +
        (dirty ? B("retry", "Retry save", "outline") : "") +
        B("logout", icon("LogOut") + "Log out", "primary") +
        "</div>",
    ];
    const labels = ["My agent", "Sound", "Learning", "My code"];
    root.innerHTML =
      top("Agent settings") +
      '<div class="pref"><div class="settingTabs">' +
      labels
        .map((l, i) =>
          B(
            "tab" + i,
            icon(["UserRound", "Volume2", "BookOpen", "KeyRound"][i]) + l,
            i === tab ? "chosen" : "",
          ),
        )
        .join("") +
      '</div><div class="panel"><h2 style="margin-bottom:14px">' +
      labels[tab] +
      "</h2>" +
      (kind === "device" && tab === 3
        ? B("export", icon("Download") + "Download a backup", "outline") +
          '<p class="fileNote">Backups are optional. Keep your file and login code private.</p>'
        : "") +
      (cloud
        ? '<p class="fileNote" id="syncDescription" role="status"></p>'
        : "") +
      pages[tab] +
      notice +
      "</div></div></div>";
    updateSaveStatus();
    window.scrollTo(0, 0);
  }
  function back() {
    root.hidden = true;
    root.replaceChildren();
    revealed = false;
    document.body.classList.remove("signedOut");
    score();
    if (!$("#map").hidden) missions();
    if (!$("#awardPage").hidden) window.scrollTo(0, 0);
  }
  function speak(s) {
    if (
      !state.read ||
      state.muted ||
      quiet() ||
      demo ||
      !s ||
      !window.speechSynthesis
    )
      return false;
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.startsWith("en"));
    if (!voice) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      s.title + ". " + s.body.replace(/<[^>]+>/g, ""),
    );
    u.voice = voice;
    u.volume = (state.volume ?? 70) / 100;
    speechSynthesis.speak(u);
    return true;
  }
  root.addEventListener("input", (e) => {
    const el = e.target,
      k = el.dataset.pref;
    if (k) {
      state[k] = el.hasAttribute("data-invert") ? !el.checked : el.checked;
    } else if (el.id === "profileVolume") {
      state.volume = Number(el.value);
      $("#loud").textContent = state.volume + "%";
    } else if (el.id === "speed") state.demoSpeed = Number(el.value);
    else if (el.id === "nick") state.agent = el.value;
    else return;
    state.hints = !state.noHints;
    state.mistakes = !state.noErrors;
    preferences();
    save();
    $("#update").textContent = "✓ Updated";
    if (
      k === "read" &&
      state.read &&
      !speak({ title: "Byte", body: "Sound check" })
    )
      $("#update").textContent =
        "No local English voice available or sound muted.";
    if (state.muted || !state.read) window.speechSynthesis?.cancel();
  });
  const levelSizes = levels.map((v) => v[1].length);
  const lessonSize = (lesson) =>
    levelSizes.slice(3 * lesson, 3 * lesson + 3).reduce((a, b) => a + b, 0);
  function activeClass() {
    return roster.rooms.find((c) => c.id === roster.room);
  }
  function progressOf(person) {
    return person.steps.filter((n, i) => n === levelSizes[i]).length;
  }
  function syncPanel(cls) {
    if (!cls.sync)
      return (
        '<div class="syncPanel"><b>' +
        icon("Cloud") +
        " Class autosave</b><p>Let students continue on another PC with their login code.</p>" +
        B("connect", "Connect autosave", "outline") +
        "</div>"
      );
    if (cls.sync.revision !== cls.revision)
      return '<div class="syncPanel"><b>Class update waiting</b><p>Use Refresh to retry. Share the link once the class is connected.</p></div>';
    return (
      '<div class="syncPanel"><b>' +
      icon("Cloud") +
      ' Class autosave connected</b><p>Share this link with your class. Students sign in with their own codes.</p><input id="classLink" aria-label="Class link" readonly value="' +
      esc(classSync.link(cls)) +
      '">' +
      B("copyLink", "Copy class link", "outline") +
      "</div>"
    );
  }
  function connectClass() {
    modal(
      "Connect autosave",
      `<form class="teacherForm" id="connectClass"><p>First, the repository owner needs to <a href="${classSync.endpoint}/" target="_blank" rel="noopener noreferrer">connect the private GitHub folder</a>.</p><label>Teacher pairing key<input type="password" id="pairKey" required autocomplete="off" maxlength="80"></label><p>Use the pairing key from that page. Never enter a GitHub token here.</p>${notice}${submit("Connect this class", "Cloud")}</form>`,
    );
  }
  function monitor() {
    const cls = activeClass();

    root.innerHTML =
      top("Teacher dashboard", "") +
      '<div class="warning">This register stays in this browser. Back it up privately after each lesson.</div>' +
      '<div class="between classTools">' +
      (cls
        ? `<label>Class <select id="classPicker">${roster.rooms.map((c) => `<option value="${esc(c.id)}" ${cls === c ? "selected" : ""}>${esc(c.title)}</option>`).join("")}</select></label>${B("refresh", icon("RefreshCw") + "Refresh", "outline")}`
        : "") +
      B("newClass", icon("Plus") + "New class", "primary") +
      B("backup", "Back up dashboard", "outline") +
      "</div>" +
      notice +
      (cls
        ? `<div class="teacherGrid"><div class="panel">
    <div class="between"><h2>Class access</h2>${B("batch", icon("UserRoundPlus") + "Generate codes", "outline")}</div>
    ${syncPanel(cls)}
    <p>${cls.sync ? "Class file for offline use" : "Without class sync, give each student a private code and a class file to load before their first login."}</p>
    ${B("pack", icon("Download") + "Save class file", "outline")}
    <form id="policy">
    <label class="option"><span>Mute class sounds</span><input type="checkbox" id="quiet" ${cls.muted ? "checked" : ""}></label>
    <label class="option"><span>Open through</span><select id="limit">${[1, 2, 3].map((i) => `<option value="${i}" ${cls.unlocked === i ? "selected" : ""}>Lesson ${i}</option>`).join("")}</select></label>
    ${submit("Save class settings", "Check")}<small>${cls.sync ? "Changes apply at next class login." : "Changes apply on next login here. Share a new class file for other PCs."}</small></form></div>
    <div class="panel"><div class="between"><h2>Progress</h2><b>${roster.roster.filter((p) => progressOf(p) === 9).length}/${roster.roster.length} finished</b></div>
    ${B("collect", icon("FolderOpen") + "Import progress files", "outline")}<p>${cls.sync ? "Use <b>Refresh</b> to check the latest synced work." : "For other PCs, collect backups from <b>Settings → My code → Download a backup</b>."} Select an agent below to review steps, replace a code or approve a certificate.</p>
    <div class="pupils"><div class="pupil headings"><span>Agent</span><span>Lesson 1</span><span>Lesson 2</span><span>Lesson 3</span></div>
    ${
      roster.roster
        .map((s, i) =>
          B(
            "person" + i,
            "<b>" +
              String(s.seat).padStart(2, "0") +
              (s.approved ? " ✓" : "") +
              "</b>" +
              [0, 1, 2]
                .map((n) => {
                  let total = s.steps
                      .slice(n * 3, n * 3 + 3)
                      .reduce((a, b) => a + b, 0),
                    max = lessonSize(n);
                  return (
                    '<span class="' +
                    (total === max ? "ok" : "") +
                    '">' +
                    total +
                    "/" +
                    max +
                    "</span>"
                  );
                })
                .join(""),
            "pupil",
          ),
        )
        .join("") || "<p>No students yet. Generate login cards to begin.</p>"
    }</div>
    <small>Counts show completed practice steps. Check independent work before approving a certificate.</small></div></div>`
        : '<div class="panel"><h2>Create your first class</h2><p>Select <b>New class</b> and enter the number of students. Print a private login card for each student, then choose Connect autosave to get your class link. Keep your list of agent numbers and names separately.</p></div>') +
      "</div>";
    window.scrollTo(0, 0);
  }
  let targetAgent;
  function detail(i) {
    targetAgent = i;
    const s = roster.roster[i];
    modal(
      fmt(s.seat),
      `<p>${progressOf(s)}/9 missions · ${experience(s)} XP</p>
  <div class="stepReview"><span>Full screen warm-up</span><b>${s.screenSkill === "live" ? "Completed · 50 XP" : s.screenSkill === "model" ? "Simulation · 50 XP" : "—"}</b></div>
  ${levels.map(([title], j) => `<div class="stepReview"><span>${title}</span><b>${s.steps[j]}/${levelSizes[j]}</b></div>`).join("")}
  <div class="err" role="alert"></div>
  ${B("reset", "Replace lost code", "outline")}${s.approved ? B("printAward", "Print certificate", "primary") : progressOf(s) === 9 ? B("approve", "Verify independent skills", "primary") : ""}`,
    );
  }
  function printCards() {
    const list = cardList
      .map(
        (c) =>
          `<div class="printCard"><b>Ctrl Academy · ${esc(activeClass().title)}</b><p>${fmt(c.seat)} · Keep this private</p><h3>${esc(c.code)}</h3><small>${esc(location.origin + location.pathname)}</small></div>`,
      )
      .join("");
    printSheet(list);
  }
  function printSheet(html) {
    const box = $("#teacherPrint");
    box.innerHTML = html;
    document.body.classList.add("printingClass");
    window.print();
  }
  window.addEventListener("afterprint", () => {
    document.body.classList.remove("printingClass");
    $("#teacherPrint").replaceChildren();
  });
  function printAward() {
    modal(
      "Print certificate",
      `<form id="teacherAward"><p>Name for this print only. It is never sent to the server.</p><input required maxlength="48" id="awardName" placeholder="Student name" autocomplete="off">${submit("Print", "Printer")}</form>`,
    );
  }
  function cardDialog() {
    modal(
      "Private login cards",
      `<p>Print now. Closing this window removes the readable codes. Keep the agent numbers on your own register.</p>

  <div class="cardList">${cardList.map((c) => "<div>" + fmt(c.seat) + "<b>" + esc(c.code) + "</b></div>").join("")}</div>
  ${B("printCards", icon("Printer") + "Print cards", "primary")}${B("discard", "I’ve saved the codes", "outline")}`,
    );
  }
  async function manage(action, fields = {}) {
    const payload = { room: roster?.room, ...fields };
    const result = await localClass(action, payload);
    roster = result;
    cardList = result.cards;
    delete result.cards;
    dialog.close();
    monitor();
    if (teacherError) $("#ctrl-door .err").textContent = teacherError;
    if (cardList.length) cardDialog();
    else if (action === "approve") detail(targetAgent);
    else if (action === "policy" && !teacherError)
      $("#update").textContent = "✓ Class settings updated";
  }
  function batch(create = false) {
    modal(
      create ? "New class" : "Add students",
      `<form class="teacherForm" id="${create ? "newClassForm" : "batchForm"}">${create ? '<label>Class name<input required maxlength="50" placeholder="7A · Computing" id="className"></label>' : ""}
    <label>Number of individual codes<input required type="number" min="${create ? 0 : 1}" max="40" id="qty" value="${create ? 30 : 1}"></label>
    <p>Up to 40 per batch and 100 per class. ${create ? "Use zero to add pupils later." : ""}</p>${notice}${submit("Continue")}</form>`,
    );
  }
  // A class package has one sealed ticket per student. A separate key for
  // progress reports lets a teacher review counts without opening a pupil's PC.
  const roomPrefix = "caRoom.",
    reportPrefix = "caReport.",
    fileFormat = "ctrl-academy-1";
  function rawKey(base64) {
    return crypto.subtle.importKey("raw", decode(base64), "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]);
  }
  async function seal(key, value) {
    const iv = bytes(12);
    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      text.encode(JSON.stringify(value)),
    );
    return encode(iv) + encode(new Uint8Array(encrypted));
  }
  async function unseal(key, value) {
    try {
      const data = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: decode(value.slice(0, 16)) },
        key,
        decode(value.slice(16)),
      );
      return JSON.parse(new TextDecoder().decode(data));
    } catch {
      fail(errors.invalid);
    }
  }
  const validId = (v) => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);
  const validSecret = (v) =>
    typeof v === "string" && /^[A-Za-z0-9+/]{43}=$/.test(v);
  const validLookup = (v) =>
    typeof v === "string" &&
    v.startsWith("ctrlDevice.") &&
    validSecret(v.slice(11));
  const validScreenSkill = (v) => v == null || v === "live" || v === "model";
  function mergeScreenSkill(target, source) {
    if (!validScreenSkill(source.screenSkill)) fail(errors.data);
    if (
      !source.screenSkill ||
      target.screenSkill === "live" ||
      target.screenSkill === source.screenSkill
    )
      return false;
    target.screenSkill = source.screenSkill;
    return true;
  }
  const validSteps = (v) =>
    Array.isArray(v) &&
    v.length === levelSizes.length &&
    v.every((n, i) => Number.isInteger(n) && n >= 0 && n <= levelSizes[i]);
  function validateTicket(t) {
    if (
      !t ||
      !validId(t.id) ||
      (t.invite != null && !classSync.hex(t.invite)) ||
      !validId(t.roomId) ||
      !validSecret(t.secret) ||
      !validSteps(t.steps) ||
      !validScreenSkill(t.screenSkill) ||
      !Number.isInteger(t.seat) ||
      t.seat < 1 ||
      t.seat > 100 ||
      typeof t.room !== "string" ||
      t.room.length > 50 ||
      ![1, 2, 3].includes(t.unlocked) ||
      typeof t.muted !== "boolean" ||
      typeof t.approved !== "boolean" ||
      !Number.isSafeInteger(t.revision) ||
      t.revision < 1
    )
      fail(errors.data);
  }
  function validateRegister(v) {
    if (!Array.isArray(v?.rooms) || !Array.isArray(v.students))
      fail(errors.data);
    const rooms = new Map(v.rooms.map((c) => [c.id, c]));
    for (const c of v.rooms) {
      if (
        !validId(c.id) ||
        (c.sync &&
          (!classSync.hex(c.sync.admin) ||
            !classSync.hex(c.sync.invite) ||
            (c.sync.sha !== null && !classSync.sha(c.sync.sha)))) ||
        typeof c.title !== "string" ||
        c.title.length > 50 ||
        ![1, 2, 3].includes(c.unlocked) ||
        !Number.isSafeInteger(c.revision) ||
        c.revision < 1 ||
        typeof c.muted !== "boolean"
      )
        fail(errors.data);
    }
    for (const p of v.students) {
      const room = rooms.get(p.room);
      if (!room || !validSecret(p.ticket) || !validLookup(p.lookup))
        fail(errors.data);
      validateTicket({
        ...p,
        roomId: room.id,
        room: room.title,
        unlocked: room.unlocked,
        muted: room.muted,
        revision: room.revision,
        invite: room.sync?.invite,
      });
    }
  }
  function storedClass(id) {
    return JSON.parse(localStorage.getItem(roomPrefix + id) || "null");
  }
  function knownTicket(key) {
    for (const slot of Object.keys(localStorage).filter((v) =>
      v.startsWith(roomPrefix),
    )) {
      const room = JSON.parse(localStorage.getItem(slot));
      if (room?.tickets?.[key.id]) return room.tickets[key.id];
    }
  }
  async function ticketFor(key) {
    const sealed = knownTicket(key);
    if (!sealed) return null;
    const ticket = await unseal(await rawKey(key.ticket), sealed);
    validateTicket(ticket);
    return ticket;
  }
  const countSteps = (profile) =>
    levelSizes.map(
      (n, i) =>
        Array.from({ length: n }, (_, j) =>
          profile.earned.includes(i + "-" + j),
        ).filter(Boolean).length,
    );
  async function localWrite(serial) {
    const profile = JSON.parse(serial);
    const next = await seal(keyring.key, {
      state: profile,
      seat: student?.id || null,
    });
    let report;
    if (student)
      report = await seal(await rawKey(student.secret), {
        id: student.id,
        steps: countSteps(profile),
        screenSkill: profile.screenSkill,
      });
    if (localStorage.getItem(keyring.id) !== snapshot) fail(errors.conflict);
    if (report) localStorage.setItem(reportPrefix + student.id, report);
    localStorage.setItem(keyring.id, next);
    snapshot = next;
    if (cloud && report) cloud.queue(next, report);
  }
  function download(name, packet) {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ format: fileFormat, ...packet })], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.download = "Ctrl-" + name + ".json";
    a.href = url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function exportProgress() {
    if (!(await flush()))
      friendly("Check browser storage and retry saving first.");
    if (localStorage.getItem(keyring.id) !== snapshot) fail(errors.conflict);
    download(student ? "Agent-" + student.seat : "Progress", {
      type: "progress",
      encrypted: snapshot,
      report: student ? localStorage.getItem(reportPrefix + student.id) : null,
      id: student?.id,
      ticket: student ? knownTicket(keyring) : null,
    });
    if ($("#update")) $("#update").textContent = "Progress file ready";
    else showSync("Progress file ready");
  }
  function teacherLogin(create = false) {
    formPage(`<div class="label">Teacher area · Device only</div><h1>${create ? "Create a register" : "Teacher login"}</h1>
    <p>${create ? "Choose a unique passphrase of at least 14 characters. Keep it safe. It cannot be recovered." : "Enter the passphrase for your private register on this computer. Other teachers’ registers and personal profiles stay separate."}</p>
    <form id="${create ? "registerTeacher" : "teacherLogin"}" class="stack">
    <label>Teacher passphrase<div class="field"><input type="password" id="teacherPass" required minlength="14" maxlength="200" autocomplete="${create ? "new-password" : "current-password"}"></div></label>
    ${create ? '<label>Confirm passphrase<div class="field"><input id="confirmPass" type="password" required autocomplete="new-password"></div></label>' : ""}
    ${notice}${submit(create ? "Create dashboard" : "Open dashboard")}</form>
    ${B(create ? "teacher" : "register", create ? "Use existing register" : "Create my teacher dashboard", "outline")}
    <div class="between">${B("login", "Student login", "link")}${B("restore", "Restore backup", "link")}</div>`);
  }
  async function openTeacher(create, backup) {
    const pass = $("#teacherPass").value;
    if (pass.trim().length < 14)
      friendly("Use a passphrase of 14 characters or more.");
    if (create && pass !== $("#confirmPass").value)
      friendly("The passphrases do not match.");
    auth = await deviceKey(pass, true);
    auth.snapshot = localStorage.getItem(auth.id);
    if (create && auth.snapshot)
      friendly("This passphrase is already used here. Log in instead.");
    if (!create && !backup && !auth.snapshot)
      friendly("Check the passphrase or restore your backup on this computer.");
    try {
      vault = create
        ? { rooms: [], students: [] }
        : await unseal(auth.key, backup?.encrypted || auth.snapshot);
    } catch {
      friendly("Cannot unlock this register. Check your passphrase.");
    }
    validateRegister(vault);
    if (
      backup &&
      auth.snapshot &&
      !confirm("Replace this register on this PC with the selected backup?")
    )
      return;
    kind = "teacher";
    activity();
    await manage(create || backup ? "initial" : "refresh");
  }
  function ensureSingleTab() {
    if (localStorage.getItem(auth.id) !== auth.snapshot)
      friendly("The register changed in another tab. Log out and reopen it.");
  }
  async function saveRegister() {
    const serial = await seal(auth.key, vault);
    ensureSingleTab();
    localStorage.setItem(auth.id, serial);
    auth.snapshot = serial;
  }
  async function classPacket(room) {
    const tickets = {};
    for (const s of vault.students.filter((s) => s.room === room.id)) {
      tickets[s.lookup] = await seal(await rawKey(s.ticket), {
        id: s.id,
        seat: s.seat,
        secret: s.secret,
        room: room.title,
        roomId: room.id,
        muted: room.muted,
        unlocked: room.unlocked,
        approved: s.approved,
        steps: s.steps,
        screenSkill: s.screenSkill,
        revision: room.revision,
        invite: room.sync?.invite,
      });
    }
    return { type: "class", roomId: room.id, revision: room.revision, tickets };
  }
  async function mergeReport(person, cipher) {
    const data = await unseal(await rawKey(person.secret), cipher);
    if (data.id !== person.id || !validSteps(data.steps)) fail(errors.data);
    mergeScreenSkill(person, data);
    person.steps = person.steps.map((v, i) => Math.max(v, data.steps[i]));
  }
  async function issue(room, seat, progress) {
    let code, key;
    do {
      code = deviceCode();
      key = await deviceKey(code);
    } while (
      vault.students.some((p) => p.lookup === key.id) ||
      localStorage.getItem(key.id) ||
      knownTicket(key)
    );
    const person = {
      seat,
      id: crypto.randomUUID(),
      room: room.id,
      lookup: key.id,
      ticket: key.ticket,
      secret: encode(bytes(32)),
      approved: progress?.approved || false,
      steps: progress?.steps || levelSizes.map(() => 0),
      screenSkill: progress?.screenSkill,
    };
    return { person, code };
  }
  async function localClass(action, payload) {
    ensureSingleTab();
    teacherError = "";
    let cls = vault.rooms.find((c) => c.id === payload.room) || vault.rooms[0],
      cards = [];
    if (action === "create") {
      cls = {
        id: crypto.randomUUID(),
        title: payload.title,
        unlocked: 3,
        muted: false,
        revision: 0,
      };
      vault.rooms.push(cls);
    }
    if (cls) {
      let students = vault.students.filter((s) => s.room === cls.id);
      for (const s of students) {
        const report = localStorage.getItem(reportPrefix + s.id);
        if (report)
          try {
            await mergeReport(s, report);
          } catch {}
      }
      if (action === "connect") {
        if (cls.sync) fail(errors.data);
        try {
          cls.sync = await classSync.pair(cls, payload.pairing);
        } catch {
          friendly(
            "Check your teacher pairing key and internet connection. Your class is still saved here.",
          );
        }
      }
      if (
        cls.sync &&
        cls.sync.revision === cls.revision &&
        ["refresh", "reset"].includes(action)
      ) {
        try {
          await classSync.reports(cls, students, mergeReport);
        } catch (e) {
          teacherError =
            e.status === 409
              ? "The online class changed. Restore your latest teacher backup."
              : "Class sync unavailable. Showing the last recorded progress. Check the connection and use Refresh.";
          if (action === "reset") friendly(teacherError);
        }
      }
      if (action === "policy") {
        cls.unlocked = payload.unlocked;
        cls.muted = payload.muted;
      }
      if (action === "batch" || action === "create") {
        if (
          !Number.isInteger(payload.count) ||
          payload.count < 0 ||
          payload.count > 40 ||
          students.length + payload.count > 100
        )
          fail(errors.full);
        for (let i = 0; i < payload.count; i++) {
          const el = $("dialog .err");
          if (el)
            el.textContent =
              "Preparing code " + (i + 1) + " of " + payload.count + "…";
          const seat = students.length + 1,
            { person, code } = await issue(cls, seat);
          students.push(person);
          vault.students.push(person);
          cards.push({ seat, code });
        }
      }
      const target = students.find((s) => s.id === payload.id);
      if (action === "reset") {
        const { person, code } = await issue(cls, target.seat, target);
        Object.assign(target, person);
        cards.push({ seat: target.seat, code });
      }
      if (action === "approve" && progressOf(target) === 9)
        target.approved = true;
      if (["create", "batch", "reset", "policy", "approve"].includes(action))
        cls.revision++;
    }
    await saveRegister();
    for (const room of action === "initial" ? vault.rooms : cls ? [cls] : []) {
      const pack = await classPacket(room);
      localStorage.setItem(roomPrefix + room.id, JSON.stringify(pack));
      if (room === cls && room.sync && room.sync.revision !== room.revision) {
        try {
          await classSync.publish(
            room,
            vault.students.filter((s) => s.room === room.id),
            pack.tickets,
          );
          await saveRegister();
        } catch (e) {
          teacherError =
            e.status === 409
              ? "A different register updated this class. Restore your most recent teacher backup."
              : "Class changes saved here only. Check the connection and use Refresh to retry.";
        }
      }
    }
    return {
      rooms: vault.rooms,
      room: cls?.id,
      roster: vault.students.filter((p) => p.room === cls?.id),
      cards,
    };
  }
  let pending;
  async function loadFile(f) {
    if (!f || f.size > 4000000) friendly("Choose a smaller Ctrl Academy file.");
    let packet;
    try {
      packet = JSON.parse(await f.text());
    } catch {
      fail(errors.data);
    }
    if (packet?.format !== fileFormat)
      friendly("Choose a Ctrl Academy JSON file.");
    return packet;
  }
  function chooseFile(type) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.multiple = type === "collect";
    input.onchange = () =>
      task(async () => {
        if (type === "collect") {
          let ok = 0;
          for (const f of input.files) {
            try {
              const p = await loadFile(f);
              const s = roster.roster.find((v) => v.id === p.id);
              if (p.type !== "progress" || !s) continue;
              await mergeReport(s, p.report);
              ok++;
            } catch {}
          }
          await manage("refresh");
          $("#update").textContent =
            ok +
            " of " +
            input.files.length +
            " imported. " +
            (ok < input.files.length ? "Check class and file type." : "");
          return;
        }
        const data = await loadFile(input.files[0]);
        if (type === "restore" && data.type !== "teacher")
          friendly("Select a private teacher backup.");
        if (type === "load" && data.type === "class") {
          if (
            !validId(data.roomId) ||
            !Number.isSafeInteger(data.revision) ||
            data.revision < 1 ||
            !data.tickets ||
            typeof data.tickets !== "object" ||
            Array.isArray(data.tickets)
          )
            fail(errors.data);
          const entries = Object.entries(data.tickets);
          if (
            entries.length > 100 ||
            entries.some(
              ([k, v]) =>
                !validLookup(k) || typeof v !== "string" || v.length > 4096,
            )
          )
            fail(errors.data);
          const previous = storedClass(data.roomId);
          if (previous && previous.revision > data.revision)
            friendly("A newer class file is already loaded.");
          localStorage.setItem(
            roomPrefix + data.roomId,
            JSON.stringify({ tickets: data.tickets, revision: data.revision }),
          );
          login("Class loaded. Enter your private code.");
          $("#entryCode").focus();
          return;
        }
        if (type === "load" && data.type !== "progress")
          friendly("Choose a class or progress file.");
        pending = data;
        const teacher = data.type === "teacher";
        formPage(`<h1>Restore ${teacher ? "register" : "progress"}</h1><p>Unlock this file using your original ${teacher ? "passphrase" : "login code"}.</p>
    <form id="restoreFile" class="stack"><label>${teacher ? "Passphrase" : "Login code"}<div class="field"><input type="password" id="${teacher ? "teacherPass" : "entryCode"}" required autocomplete="off"></div></label>${notice}${submit("Restore")}</form>${B("login", "Cancel", "link")}`);
      });
    input.click();
  }
  async function restoreStudent() {
    const code = $("#entryCode").value.trim(),
      key = await deviceKey(code);
    const saved = await unseal(key.key, pending.encrypted);
    validateState(saved.state);
    if (
      localStorage.getItem(key.id) &&
      !confirm(
        "Replace the saved progress for this code in this browser with your file?",
      )
    )
      return;
    if (saved.seat) {
      const t = await unseal(await rawKey(key.ticket), pending.ticket);
      validateTicket(t);
      if (t.id !== saved.seat) fail(errors.data);
      const pack = storedClass(t.roomId) || {
        type: "class",
        roomId: t.roomId,
        revision: 0,
        tickets: {},
      };
      if (pack.revision > t.revision && !pack.tickets[key.id])
        friendly("Ask your teacher for the replacement code.");
      if (!pack.tickets[key.id] || pack.revision < t.revision)
        pack.tickets[key.id] = pending.ticket;
      localStorage.setItem(roomPrefix + t.roomId, JSON.stringify(pack));
    }
    localStorage.setItem(key.id, pending.encrypted);
    pending = null;
    await signIn(code);
  }
  function confirmAction(action) {
    const approve = action === "approve";
    const skills = [
      "Open, minimise, restore and close a window. Navigate and create nested folders.",
      "Rename without changing the file type. Find a file with Search.",
      "Select a group, copy or move it and restore a deleted file.",
      "Download a template, save an editable copy and export a PDF.",
      "Attach the right PDF, submit it and identify the receipt.",
    ];
    const check = approve
      ? '<fieldset id="skillCheck"><legend>Observed without coaching</legend>' +
        skills
          .map((text) => '<label><input type="checkbox">' + text + "</label>")
          .join("") +
        "</fieldset>"
      : "";
    modal(
      approve ? "Approve certificate?" : "Replace code?",
      `<p>${approve ? "Confirm the student can independently organise, save and submit schoolwork. Print here or let the student log in again with the class link or updated class file." : "A new code keeps recorded step credit. The old one stops working here. Use your class link or an updated class file on other computers. Unshared work and practice files stay on the original PC."}</p>${check}${notice}${B(approve ? "verify" : "replace", approve ? "Approve" : "Replace and show code", "primary")}`,
    );
    if (approve) {
      const btn = dialog.querySelector('[data-action="verify"]');
      btn.disabled = true;
      $("#skillCheck").onchange = () => {
        btn.disabled = !!$("#skillCheck input:not(:checked)");
      };
    }
  }
  async function task(work) {
    if (busy) return;
    busy = true;
    const box = dialog.open ? dialog : root;
    const warn = box.querySelector(".err");
    if (warn) warn.textContent = "";
    box.setAttribute("aria-busy", "true");
    try {
      await work();
    } catch (e) {
      displayError(e);
    } finally {
      busy = false;
      box.removeAttribute("aria-busy");
    }
  }
  function clickAccount(ev) {
    const el = ev.target.closest("[data-action]");
    if (!el) return;
    const a = el.dataset.action;
    task(async () => {
      if (a === "eye") {
        const f = $("#entryCode"),
          visible = f.type === "text";
        f.type = visible ? "password" : "text";
        el.innerHTML = icon(visible ? "Eye" : "EyeOff");
        el.setAttribute("aria-label", visible ? "Show code" : "Hide code");
      } else if (a === "login") login();
      else if (a === "first") firstLogin();
      else if (a === "lost") lost();
      else if (a === "create") showCode(deviceCode());
      else if (a === "guest") guest();
      else if (a === "teacher" || a === "register")
        teacherLogin(a === "register");
      else if (a === "logout") await logout();
      else if (a === "back") back();
      else if (a === "shop") {
        back();
        shop();
      } else if (a === "reveal") {
        revealed = !revealed;
        $("#privateCode").textContent = revealed
          ? loginCode
          : "•••• – •••• – ••••";
        el.textContent = revealed ? "Hide my code" : "Show my code";
      } else if (a === "retry") {
        if (await flush()) settings(3);
      } else if (a === "test") {
        tone(true);
        $("#update").textContent =
          state.muted || quiet() || state.volume === 0
            ? "Sound is off"
            : "Playing a success chime";
      } else if (a.startsWith("avatar")) {
        state.avatar = avatars[+a.slice(6)];
        save();
        settings(0);
      } else if (a.startsWith("tab")) settings(+a.slice(3));
      else if (a === "connect") connectClass();
      else if (a === "copyLink") {
        try {
          await navigator.clipboard.writeText($("#classLink").value);
          el.textContent = "Copied";
        } catch {
          $("#classLink").select();
          el.textContent = "Press Ctrl+C";
        }
      } else if (a === "newClass" || a === "batch") batch(a === "newClass");
      else if (a.startsWith("person")) detail(+a.slice(6));
      else if (a === "refresh") {
        await manage("refresh");
        if (!teacherError) $("#update").textContent = "✓ Register updated";
      } else if (a === "reset" || a === "approve") confirmAction(a);
      else if (a === "replace" || a === "verify")
        await manage(a === "replace" ? "reset" : "approve", {
          id: roster.roster[targetAgent].id,
        });
      else if (a === "printCards") printCards();
      else if (a === "discard") {
        cardList = [];
        dialog.close();
      } else if (a === "printAward") printAward();
      else if (a === "pack") {
        const room = activeClass();
        download(
          "Class-" + room.title.replace(/[^a-z0-9]/gi, "-"),
          await classPacket(room),
        );
      } else if (a === "backup") {
        ensureSingleTab();
        download("Private-register", {
          type: "teacher",
          encrypted: auth.snapshot,
        });
      } else if (a === "export") await exportProgress();
      else if (["load", "collect", "restore"].includes(a)) chooseFile(a);
    });
  }
  function submitAccount(e) {
    const id = e.target.id;
    if (
      ![
        "studentLogin",
        "finish",
        "registerTeacher",
        "teacherLogin",
        "policy",
        "teacherAward",
        "newClassForm",
        "connectClass",
        "batchForm",
        "restoreFile",
      ].includes(id)
    )
      return;
    e.preventDefault();
    task(async () => {
      if (id === "studentLogin") await signIn($("#entryCode").value.trim());
      else if (id === "finish") await signIn(loginCode, true);
      else if (id === "teacherLogin" || id === "registerTeacher")
        await openTeacher(id === "registerTeacher");
      else if (id === "connectClass") {
        const pairing = $("#pairKey").value.trim();
        $("#pairKey").value = "";
        await manage("connect", { pairing });
      } else if (id === "policy")
        await manage("policy", {
          unlocked: +$("#limit").value,
          muted: $("#quiet").checked,
        });
      else if (id === "restoreFile") {
        if (pending.type === "teacher") await openTeacher(false, pending);
        else await restoreStudent();
      } else if (id === "teacherAward") {
        const name = $("#awardName").value.trim();
        if (!name) return;
        printSheet(
          `<section class="paper"><label>Ctrl Academy · Year 7</label>${icon("Trophy", 54, "#b77c1e")}<h1>Certificate of PC competency</h1><p>Awarded to</p><h2>${esc(name)}</h2><p>For independently organising files, saving work and submitting an assignment.</p><strong>${new Date().toLocaleDateString("en-GB", { dateStyle: "long" })}</strong></section>`,
        );
        $("#awardName").value = "";
      } else {
        const title = $("#className")?.value.trim();
        if (id === "newClassForm" && !title)
          friendly("Give your class a name.");
        await manage(id === "newClassForm" ? "create" : "batch", {
          title,
          count: +$("#qty").value,
        });
      }
    });
  }
  root.addEventListener("change", (e) => {
    if (e.target.id === "classPicker")
      task(() => manage("refresh", { room: e.target.value }));
  });
  dialog.addEventListener("cancel", (e) => {
    if (busy && kind === "teacher") e.preventDefault();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open && kind === "teacher") {
      cardList = [];
      dialog.replaceChildren();
    }
  });
  for (const el of [root, dialog]) {
    el.addEventListener("click", clickAccount);
    el.addEventListener("submit", submitAccount);
  }
  login();
  return {
    save,
    allowed,
    canPrint,
    quiet,
    settings,
    logout,
    statusText,
    speak,
  };
})();
