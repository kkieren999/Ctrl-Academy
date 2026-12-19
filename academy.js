// Dashboard and progression. File Rescue remains an optional, separate trail.
const academy = (() => {
  const hub = $("#hub"),
    classicFooter = $("footer").innerHTML;
  let page = "home",
    track = 0;
  const count = (t) => courseIds(t).filter(passedSkill).length;
  const nextTrack = () => trackOf(nextSkill() < 0 ? 18 : nextSkill());
  const glyphBox = (id, n = 0) =>
    `<span class="acTile tint${n}">${icon(id, 23)}</span>`;
  const button = (label, action, ic = "ArrowRight", style = "acPrimary") =>
    `<button class="${style}" onclick="${action}">${label}${icon(ic, 17)}</button>`;
  const pill = (s) => `<span class="acPill">${s}</span>`;
  const link = (id, ic, label) =>
    `<button ${page === id ? 'aria-current="page"' : ""} onclick="academy.home('${id}')">${icon(ic, 17)} ${label}</button>`;
  const badge = (t) => ["Medal", "Trophy", "Sparkles"][t];
  const addedPractice = (i) =>
    [1, 9].includes(i) &&
    passedSkill(i) &&
    !progressBook().workspacePassed?.[i];
  const lessonTag = (i) => {
    const b = progressBook();
    const run = b.runs[i + "test"] || b.runs[i + "learn"];
    if (run?.review?.total) return checksLeft(run);
    if (run) return "In progress";
    if (passedSkill(i)) return icon("CheckCircle2", 16) + " Completed";
    return b.taught[i] ? "Try again" : catalogue[i][2] + " min";
  };
  function checksLeft(run) {
    const n = run.review.pending.length;
    return n === 1 ? "1 check left" : n + " checks left";
  }
  function home(view = "home", chosen = nextTrack()) {
    if (demo) return;
    wm.reset();
    if ($("#pwNew")) {
      clearPasswordPractice();
      $("#studio").replaceChildren();
    }
    if (view === "pc") return launchScreen(() => startLab());
    if (!$("main").hidden && r && !activity?.finished) {
      rememberExplorer();
      save();
    }
    activity = null;
    lab = false;
    $("footer").innerHTML = classicFooter;
    coaching = null;
    page = view;
    track = chosen;
    dialog.close();
    clearCue();
    closePanels();
    window.speechSynthesis?.cancel();
    document.body.classList.remove(
      "playing",
      "inLab",
      "details",
      "boss",
      "inCourse",
    );
    document.body.classList.add("atHome");
    $("header").hidden =
      $("#map").hidden =
      $("#awardPage").hidden =
      $("main").hidden =
        true;
    $("#awardPage").replaceChildren();
    hub.hidden = false;
    hub.innerHTML = `<div class="acBar"><div class="acWrap">
   <button class="acLogo" onclick="academy.home()"><i>${icon("CornerDownLeft", 22)}</i>Ctrl Academy</button>
   <div class="acNav" role="navigation">${link("home", "House", "Home")}${link("skills", "BookOpen", "Skills")}${link("awards", "Trophy", "Achievements")}${link("pc", "Monitor", "Practice PC")}</div>
   <div class="acTools"><button title="Rewards shop" onclick="shop()">${coin} ${coins()}</button><button title="Settings" aria-label="Settings" onclick="practice.settings()">${icon("Settings", 21)}</button></div>
   </div></div>
   <div class="acWrap acBody">
   <div class="acRow acTitle"><div><div class="acSub">Year 7 <span>/</span> Digital skills</div>
    <h1>${view === "home" ? (courseCount() === catalogue.length ? "You’ve mastered every skill!" : "Today’s practice") : view === "skills" ? "Your skills" : "Achievements"}</h1></div>
    <button class="acXP" onclick="academy.home('awards')" title="See achievements">${icon("Zap", 17)} ${experience(state)} XP</button></div>
    ${page === "skills" ? skills() : page === "awards" ? awards() : today()}
    <div class="acBottom">${icon("Monitor", 16)}<span id="saveNote">${practice.statusText()}</span><button onclick="academy.help()">How it works ${icon("CircleHelp", 16)}</button></div>
   </div>`;
    score();
    save();
    scrollTo(0, 0);
    animateIn($(".acBody"));
  }
  function enterPC() {
    if (!activity) $("footer").innerHTML = classicFooter;
    hub.hidden = true;
    $("header").hidden = false;
    document.body.classList.remove("atHome");
    document.body.classList.toggle("inCourse", !!activity);
    applyCoachLayout();
  }
  function launchScreen(action) {
    enterPC();
    dialog.close();
    if (!state.screenSkill && !state.screenSkipped && $("main").hidden)
      return screenWarmup(action);
    action();
  }
  function today() {
    const b = progressBook(),
      d = b.diagnostic;
    const saved = b.runs[b.last],
      i = saved?.i ?? nextSkill(),
      finished = i === -1;
    const check =
      !finished &&
      d.index < 6 &&
      !d.declined &&
      (!courseCount() || d.started) &&
      !saved;
    const demoButton = button("Try the skills check", "academy.diagnostic()");
    const next = finished
      ? "Course complete"
      : check
        ? "Find your starting point"
        : catalogue[i][0];
    const body = finished
      ? "Both certificates are ready. Revisit your skills or open a practice PC to experiment."
      : check
        ? "Try six skill checks on a Windows 11 practice PC. Get credit for skills you already know."
        : saved?.review?.total
          ? checksLeft(saved) +
            ". Show what you can do on the tasks where you used help."
          : catalogue[i][3];
    const launch = finished
      ? button("View certificates", "academy.home('awards')")
      : check
        ? (d.started
            ? button("Continue check", "academy.diagnostic()")
            : demoButton) +
          button("Start learning", "academy.begin()", "BookOpen", "acWhite")
        : button(
            saved ? "Continue" : "Start skill",
            saved?.mode === "diagnostic"
              ? "academy.launch(" + i + ",'diagnostic')"
              : "academy.choose(" + i + ")",
          ) +
          button(
            "All skills",
            "academy.home('skills')",
            "LayoutGrid",
            "acWhite",
          );
    return `<div class="acGrid"><section class="acFeature"><div class="acCopy">
    <div class="acLabel">${check ? "Getting started" : finished ? "Digital Mastery" : tracks[trackOf(i)]} ${!finished ? " <i></i> " + (check ? "5" : catalogue[i][2]) + " min" : ""}</div>
    <h2>${next}</h2><p>${body}</p><div class="acActions">${launch}</div>
    ${check ? '<button class="acFirstTime" onclick="academy.basics()">New to a PC? Start here with Byte ' + icon("ArrowRight", 15) + "</button>" : '<small class="acLocal">Saved in this browser profile. Anyone using this profile shares your progress.</small>'}
    </div><img src="assets/course.svg" alt=""></section>
    <section class="acCard acTracks"><div class="acRow"><h2>Your pathway</h2>${pill(count(0) + count(1) + " / " + (courseIds(0).length + courseIds(1).length) + " core")}</div>
    ${tracks.map((name, t) => `<button class="acTrack" onclick="academy.home('skills',${t})">${glyphBox(badge(t), t)}<span><b>${name}</b><small>${count(t)} of ${courseIds(t).length} skills · ${t === 2 ? "Optional" : certified(t) ? "Earned" : t === 0 ? "40–55 min" : "85–115 min total"}</small><span class="acMeter"><i style="width:${(100 * count(t)) / courseIds(t).length}%"></i></span></span>${icon(certified(t) ? "CheckCircle2" : "ChevronRight", 17)}</button>`).join("")}
    <button class="acLink" onclick="academy.home('skills')">Explore all skills ${icon("ArrowRight", 16)}</button></section>
    </div>
    <div class="acExtras">
    ${card(byteArt, "Meet Byte", "Mouse and keyboard basics", "academy.basics()")}
    ${card(glyphBox("Monitor", 3), "Practice PC", "Explore freely in Windows 11", "academy.home('pc')")}
    ${card(glitchArt, "Operation File Rescue", total() + " / 9 bonus missions", "missions()")}</div>`;
  }
  function card(art, title, desc, fn) {
    return `<button class="acCard acItem" onclick="${fn}">${art}<span><b>${title}</b><small>${desc}</small></span>${icon("ChevronRight", 18)}</button>`;
  }
  function skills() {
    const b = progressBook();
    return `<div class="acTabs">${tracks.map((name, j) => `<button aria-pressed="${track === j}" onclick="academy.home('skills',${j})">${icon(badge(j), 17)}${name}</button>`).join("")}</div>
    <div class="acRow acIntro"><div><h2>${tracks[track]} · ${count(track)} / ${courseIds(track).length}</h2>
    <p>${track && !certified(track - 1) ? "Earn " + tracks[track - 1] + " to unlock these skills." : track === 2 ? "Optional challenges for confident students. Your certificates are already secure." : "Choose a skill to start. If you use help, you’ll try just that task with a new example at the end."}</p></div>
    ${track === 0 && b.diagnostic.index < 6 ? button(b.diagnostic.started ? "Resume diagnostic" : "5-minute diagnostic", "academy.diagnostic()", "Target", "acWhite") : certified(track) && track < 2 ? button("Certificate", "academy.certificate(" + track + ")", "Medal", "acWhite") : ""}</div>
    <div class="acModules">${courseIds(track)
      .map(
        (
          i,
        ) => `<button class="acCard acModule" data-skill="${i}" onclick="academy.choose(${i})">
    <span class="acRow">${glyphBox(catalogue[i][1], i % 4)}<span class="acStatus ${passedSkill(i) ? "acPassed" : ""}">${!unlocked(i) ? icon("Lock", 15) + " Locked" : lessonTag(i)}</span></span>
    <strong>${catalogue[i][0]}</strong><small>${catalogue[i][3]}</small>
    <span class="acMore">${addedPractice(i) ? "Try new tasks" : passedSkill(i) ? "Practise again" : unlocked(i) ? "Open skill" : "How to unlock"}${icon("ArrowRight", 16)}</span></button>`,
      )
      .join("")}</div>
      ${track === 2 ? masteryGame() : ""}`;
  }
  function masteryGame() {
    return `<section class="acCard acGame">
      ${glyphBox("Sparkles", 2)}
      <div><small>Optional · No XP</small><h2>The Password Game</h2>
      <p>Can you keep up as the rules get sillier? This puzzle opens on neal.fun in a new tab. Use made-up text only. Never enter a real password.</p></div>
      ${certified(1) ? '<a class="acPrimary" href="https://neal.fun/password-game/" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Play on neal.fun ' + icon("ArrowRight", 16) + "</a>" : '<span class="acStatus">' + icon("Lock", 15) + " Earn Proficiency to play</span>"}
    </section>`;
  }
  function awards() {
    return `<div class="acExtras">${tracks
      .map(
        (
          title,
          t,
        ) => `<section class="acCard acAward">${glyphBox(badge(t), t)}<h2>${title}</h2><p>${certified(t) ? "Earned · " + dateLabel(t) : count(t) + " of " + courseIds(t).length + " checks passed"}</p>
    ${certified(t) && t < 2 ? button("Get certificate", "academy.certificate(" + t + ")", "FileDown") : button(certified(t) ? "Review badge" : "View skills", "academy.home('skills'," + t + ")", "ArrowRight", "acWhite")}</section>`,
      )
      .join("")}</div>
   <div class="acExtras">${card(glyphBox("Gift", 1), "Rewards shop", coins() + " coins to spend", "shop()")}${card(byteArt, "Agent locker", esc(state.agent || "Choose an avatar"), "locker()")}${card(glitchArt, "File Rescue", total() + " of 9 missions", "missions()")}</div>
   <div class="acIntro"><h2>My skills passport</h2><p>Earn 100 XP for demonstrating every task on your own. If you use help, you earn 25 XP for practice before checking just those tasks. Each reward is paid once.</p></div>
   <div class="acCard acPassport">${skillOrder.map((i) => `<div class="acRow">${catalogue[i][0]}<span class="${passedSkill(i) ? "acPassed" : ""}">${passedSkill(i) ? "Independent" : progressBook().taught[i] ? "With support" : "Still to try"}</span></div>`).join("")}</div>`;
  }
  function choose(i) {
    if (!unlocked(i))
      return modal(
        "How to unlock this skill",
        `<p>Finish the remaining skills in ${tracks[nextTrack()]} first. Your next skill is <b>${catalogue[nextSkill()][0]}</b>.</p><button class="primary" onclick="academy.choose(${nextSkill()})">Open next skill</button>`,
      );
    // Preserve unfinished sessions from the old two-choice screen.
    const { runs } = progressBook();
    const old = runs[i + "learn"];
    if (addedPractice(i) && !old && !runs[i + "test"]) {
      const step = courseSteps(i, "test").findIndex((s) => s.multi);
      runs[i + "test"] = { ...freshPC(i), i, mode: "test", step };
    }
    if (old?.focused && !runs[i + "test"]) {
      // Earlier hints made a copy of a test under a practice key.
      runs[i + "test"] = { ...old, mode: "test", helpStep: old.step };
      delete runs[i + "learn"];
    }
    launch(i, old && !runs[i + "test"] ? "learn" : "test");
  }
  function begin() {
    const b = progressBook();
    b.diagnostic.declined = true;
    save();
    launchScreen(() => choose(nextSkill()));
  }
  function diagnostic() {
    const d = progressBook().diagnostic;
    if (d.index >= 6) return summary();
    modal(
      d.started ? "Continue your skills check" : "Find your starting point",
      `<p>Try six skill checks with 17 short steps in total. Each skill you demonstrate counts towards Digital Essentials.</p><p class="note">About five minutes · No timer. Choose <b>Practise later</b> to pause this skill and keep completed steps. Your progress saves here.</p>
   <button class="primary" id="beginCheck" onclick="academy.launch(${d.index},'diagnostic')">${d.started ? "Continue" : "Start skills check"} ${icon("ArrowRight")}</button>`,
    );
  }
  function launch(i, mode, reset = false, freshCheck = false) {
    if (!unlocked(i) || !catalogue[i]) return;
    const b = progressBook(),
      k = i + mode;
    if (mode === "diagnostic") {
      b.diagnostic.started = true;
      b.diagnostic.declined = false;
    } else if (b.diagnostic.index < 6) b.diagnostic.declined = true;
    if (reset && mode === "test") delete b.runs[i + "learn"];
    const createRun = () => ({ ...coursePC(i), i, mode });
    let run = reset ? createRun() : b.runs[k] || createRun();
    let steps = courseSteps(i, mode, run);
    if (run.step >= steps.length) {
      run = createRun();
      steps = courseSteps(i, mode, run);
    }
    b.runs[k] = run;
    if (i === 8 && !run.review?.total) {
      const draft = run.files.find((f) => f.id === 5);
      if (draft?.p === "bin")
        Object.assign(draft, { name: "Map Notes.txt", prev: "docs" });
    }
    installCheck(run, steps, freshCheck);
    b.last = k;
    save();

    const open = () =>
      start(state.m, false, false, { i, mode, k, steps, run: b.runs[k] });
    if (mode === "diagnostic") return launchScreen(open);
    open();
  }
  function diagnosticNext(ok) {
    const b = progressBook(),
      d = b.diagnostic,
      i = activity.i;
    if (!d.passed.includes(i) && !d.skips.includes(i))
      d[ok ? "passed" : "skips"].push(i);
    if (!ok && r.step && !b.runs[i + "test"] && !passedSkill(i)) {
      rememberExplorer();
      b.runs[i + "test"] = { ...structuredClone(r), mode: "test" };
    }
    delete b.runs[activity.k];
    delete b.last;
    d.index = i + 1;
    save();
    if (d.index >= 6) return summary();
    if (!ok) return launch(d.index, "diagnostic");
    home();
    modal(
      "Skill demonstrated",
      `<p>${i === 1 && !passedSkill(i) ? "You’ve covered the File Explorer tasks. Continue with tabs and split screen in Windows & multitasking." : catalogue[i][0] + " counts towards Digital Essentials. You can move on."}</p>
    <button class="primary" id="nextCheck" onclick="academy.launch(${d.index},'diagnostic')">Next · ${catalogue[d.index][0]} ${icon("ArrowRight")}</button>`,
    );
  }
  function summary() {
    const d = progressBook().diagnostic;
    home();
    modal(
      "Your starting point",
      `<p>You passed <b>${d.passed.length} of 6 checks</b>.</p>
   ${d.passed.includes(1) && !passedSkill(1) ? `<p>${d.passed.length - 1} full skills complete. File Explorer basics are done too. Continue with tabs and split screen.</p>` : ""}
   ${d.passed.length ? '<p class="note">Already covered · ' + d.passed.map((i) => (i === 1 && !passedSkill(i) ? "File Explorer basics" : catalogue[i][0])).join(", ") + "</p>" : ""}
   <p>${d.skips.length ? "Practise next · " + d.skips.map((i) => catalogue[i][0]).join(", ") : "You can move straight to the remaining challenges."}</p>
   <button class="primary" onclick="academy.home('skills',0)">See my pathway</button>`,
    );
    chime("level");
  }
  function finish() {
    const { i, k, mode } = activity,
      b = progressBook(),
      t = trackOf(i),
      before = experience(state);
    const was = certified(t);
    // The short diagnostic covers only the original Explorer section.
    if (mode === "diagnostic" && i === 1) {
      if (!passedSkill(i) && !b.runs["1test"] && !b.runs["1learn"])
        b.runs["1test"] = {
          ...freshPC(i),
          i,
          mode: "test",
          step: activity.steps.length,
          boot: 3,
        };
      return diagnosticNext(true);
    }
    if ([1, 9].includes(i))
      b.workspacePassed = { ...b.workspacePassed, [i]: true };
    const completedFiles = r.review?.courseFiles || r.files;
    const backup = backupSummary(i, completedFiles);
    keepCourseFiles(i, completedFiles);
    b.passed[i] = true;
    delete b.runs[i + "learn"];
    delete b.runs[i + "test"];
    if (courseIds(t).every(passedSkill) && !was) b.awards[t] = Date.now();
    delete b.runs[k];
    delete b.last;
    save();
    score();
    chime("level");
    if (mode === "diagnostic") return diagnosticNext(true);
    const xp = experience(state) - before,
      earned = certified(t) && !was;
    home(earned ? "awards" : "skills", t);
    const next = nextSkill();
    const label = earned ? tracks[t] + " earned!" : "Skill demonstrated!";
    modal(
      label,
      `<div class="acWon">${earned ? icon("Trophy", 58, "#c88814") : byteArt}<p><b>${catalogue[i][0]}</b> ${xp ? " · +" + xp + " XP" : ""}</p>${backup}
   <p>${earned ? (t === 2 ? "All optional challenges completed." : "Your personal certificate is ready.") : "You showed you can do every task on your own."}</p></div>
   ${earned && t < 2 ? '<button class="primary" onclick="academy.certificate(' + t + ')">Get my certificate</button>' : next >= 0 ? '<button class="primary" onclick="academy.choose(' + next + ')">Next · ' + catalogue[next][0] + "</button>" : ""}
   <button class="choice" onclick="academy.home()">Back to Home</button>`,
    );
    celebration();
  }
  function skipDiagnostic() {
    if (activity?.mode === "diagnostic") diagnosticNext(false);
  }
  function restart() {
    const { i, mode } = activity;
    if (r.review?.total)
      return modal(
        "Restart this task?",
        `<p>Your other tasks are safe. You’ll start this check again.</p><button class="primary" onclick="restartTaskCheck()">Restart task</button>`,
      );
    modal(
      "Restart this skill?",
      `<p>Start again from task 1 of this skill. You keep completed skills and XP.</p><button class="primary" onclick="academy.launch(${i},'${mode === "diagnostic" ? mode : "test"}',true)">Restart skill</button>`,
    );
  }
  function help() {
    modal(
      "How Ctrl Academy works",
      `<p>Start with the optional skills check or choose a skill. Aim for 15–20 minutes a day. You can finish Essentials in one sitting or over two or three days. Open a skill to start right away. <b>Hint</b> points to your next action. <b>Show me</b> demonstrates it, then gives you a turn. At the end, show what you can do with a new example for each task where you used help.</p><p class="note">Pass ten Essentials checks, then nine more for Proficiency. Mastery is optional. Every file, email and upload is simulated. Use made-up information.</p><p>${practice.statusText()}</p>`,
    );
  }
  function basics() {
    launchScreen(() => {
      home();
      firstSteps();
    });
  }
  const dateLabel = (t) =>
    new Date(progressBook().awards[t]).toLocaleDateString("en-AU", {
      dateStyle: "long",
    });
  function certificate(t) {
    if (t > 1 || !certified(t)) return;
    modal(
      "Your certificate",
      `<form id="award"><p>${tracks[t]} · ${dateLabel(t)}</p><p class="note">Enter the name for your certificate. It isn’t stored in your browser save.</p><input required maxlength="48" autocomplete="off" aria-label="Certificate name" placeholder="Your name"><button class="primary">Preview certificate</button></form>`,
    );
    $("#award").onsubmit = (e) => {
      e.preventDefault();
      const name = $("#award input").value.trim();
      if (!name) return;
      dialog.close();
      dialog.replaceChildren();
      hub.hidden = true;
      const award = $("#awardPage");
      award.hidden = false;
      award.innerHTML = `<section class="paper"><canvas id="certCanvas" width="1684" height="1190" role="img" aria-label="${esc(name)} · ${tracks[t]}"></canvas></section><button onclick="academy.home('awards')">Back to achievements</button><button onclick="academy.certificate(${t})">Edit name</button><button onclick="window.print()">Print</button><button id="certDownload" class="primary">Download PDF</button>`;
      drawCertificate(
        name,
        tracks[t],
        dateLabel(t),
        courseIds(t)
          .filter(passedSkill)
          .map((i) =>
            i === 14 ? "Email, attachments & sharing" : catalogue[i][0],
          ),
      );
      $("#certDownload").onclick = () => certificatePDF(tracks[t]);
      scrollTo(0, 0);
    };
  }
  return {
    home,
    enterPC,
    choose,
    launch,
    diagnostic,
    begin,
    finish,
    skipDiagnostic,
    restart,
    help,
    basics,
    certificate,
  };
})();

// Use the same artwork for print and download. Rendering the name in the
// browser supports installed fonts and keeps it out of the progress record.
function drawCertificate(name, qualification, date, skills) {
  const cv = $("#certCanvas"),
    ctx = cv.getContext("2d"),
    w = cv.width,
    h = cv.height;
  const ink = "#172340",
    accent = qualification === tracks[0] ? "#4447be" : "#046f68";
  const text = (
    value,
    y,
    size,
    weight = 500,
    color = ink,
    x = w / 2,
    width = w - 260,
  ) => {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = weight + " " + size + "px Inter, Arial, sans-serif";
    ctx.fillText(value, x, y, width);
  };
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 15;
  ctx.strokeRect(25, 25, w - 50, h - 50);
  ctx.strokeStyle = "#dbc58b";
  ctx.lineWidth = 3;
  ctx.strokeRect(53, 53, w - 106, h - 106);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(w / 2, 155, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(870, 134);
  ctx.lineTo(870, 158);
  ctx.lineTo(816, 158);
  ctx.lineTo(832, 142);
  ctx.moveTo(816, 158);
  ctx.lineTo(832, 174);
  ctx.stroke();
  text("C T R L   A C A D E M Y     /     Y E A R   7", 267, 27, 700, accent);
  text(qualification, 398, 94, 770);
  text("Certificate of achievement awarded to", 491, 33);
  text(name, 615, 80, 690, accent);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#dbc58b";
  ctx.beginPath();
  ctx.moveTo(455, 663);
  ctx.lineTo(1229, 663);
  ctx.stroke();
  text(
    "For completing the following independent checks in the practice simulator",
    745,
    30,
  );
  skills.forEach((v, i) =>
    text(
      v,
      skills.length > 9
        ? 804 + Math.floor(i / 3) * 57
        : 829 + Math.floor(i / 3) * 58,
      26,
      620,
      ink,
      skills.length === 10 && i === 9 ? 842 : 376 + (i % 3) * 466,
      444,
    ),
  );
  text("Issued " + date, 1060, 29, 600, accent);
}
function certificatePDF(title) {
  const jpg = atob(
    $("#certCanvas").toDataURL("image/jpeg", 0.96).split(",")[1],
  );
  const stream = "q 842 0 0 595 0 0 cm /PageImage Do Q";
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /PageImage 4 0 R >> >> /Contents 5 0 R >>",
    `<< /Type /XObject /Subtype /Image /Width 1684 /Height 1190 /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n${jpg}\nendstream`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n",
    xref = "xref\n0 6\n0000000000 65535 f \n";
  objs.forEach((o, i) => {
    xref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
    pdf += i + 1 + " 0 obj\n" + o + "\nendobj\n";
  });
  pdf +=
    xref +
    "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" +
    pdf.length +
    "\n%%EOF";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([Uint8Array.from(pdf, (c) => c.charCodeAt(0))], {
      type: "application/pdf",
    }),
  );
  a.download = "Ctrl Academy - " + title + ".pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
