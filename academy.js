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
  const lessonTag = (i) =>
    passedSkill(i)
      ? "Independent"
      : progressBook().taught[i]
        ? "Ready to check"
        : Object.values(progressBook().runs).some((s) => s.i === i)
          ? "In progress"
          : catalogue[i][2] + " min";
  function home(view = "home", chosen = nextTrack()) {
    if (demo) return;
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
    document.body.classList.toggle("details", !!state.details);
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
        ? "Try six short tasks on a Windows 11 practice PC. Skip the lessons you already know."
        : catalogue[i][3];
    const launch = finished
      ? button("View certificates", "academy.home('awards')")
      : check
        ? (d.started
            ? button("Continue check", "academy.diagnostic()")
            : demoButton) +
          button("Start learning", "academy.begin()", "BookOpen", "acWhite")
        : saved
          ? button(
              "Continue",
              "academy.launch(" + i + ",'" + saved.mode + "')",
            ) +
            button(
              "All skills",
              "academy.home('skills')",
              "LayoutGrid",
              "acWhite",
            )
          : b.taught[i]
            ? button("Test me", "academy.launch(" + i + ",'test')", "Target") +
              button(
                "Practise again",
                "academy.launch(" + i + ",'learn')",
                "BookOpen",
                "acWhite",
              )
            : button(
                "Teach me",
                "academy.launch(" + i + ",'learn')",
                "BookOpen",
              ) +
              button(
                "Test me",
                "academy.launch(" + i + ",'test')",
                "Target",
                "acWhite",
              );
    return `<div class="acGrid"><section class="acFeature"><div class="acCopy">
    <div class="acLabel">${check ? "Getting started" : finished ? "Digital Mastery" : tracks[trackOf(i)]} ${!finished ? " <i></i> " + (check ? "5" : catalogue[i][2]) + " min" : ""}</div>
    <h2>${next}</h2><p>${body}</p><div class="acActions">${launch}</div>
    </div><img src="assets/course.svg" alt=""></section>
    <section class="acCard acTracks"><div class="acRow"><h2>Your pathway</h2>${pill(courseCount() + " / 21")}</div>
    ${tracks.map((name, t) => `<button class="acTrack" onclick="academy.home('skills',${t})">${glyphBox(badge(t), t)}<span><b>${name}</b><small>${count(t)} of ${courseIds(t).length} skills · ${t === 2 ? "Optional" : certified(t) ? "Earned" : t === 0 ? "30–45 min" : "75–100 min total"}</small><span class="acMeter"><i style="width:${(100 * count(t)) / courseIds(t).length}%"></i></span></span>${icon(certified(t) ? "CheckCircle2" : "ChevronRight", 17)}</button>`).join("")}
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
    <p>${track && !certified(track - 1) ? "Earn " + tracks[track - 1] + " to unlock these skills." : track === 2 ? "Optional challenges for confident students. Your certificates are already secure." : "Learn with Byte or go straight to an independent check. Work at your own pace."}</p></div>
    ${track === 0 && b.diagnostic.index < 6 ? button(b.diagnostic.started ? "Resume diagnostic" : "5-minute diagnostic", "academy.diagnostic()", "Target", "acWhite") : certified(track) && track < 2 ? button("Certificate", "academy.certificate(" + track + ")", "Medal", "acWhite") : ""}</div>
    <div class="acModules">${courseIds(track)
      .map(
        (i) => `<button class="acCard acModule" onclick="academy.choose(${i})">
    <span class="acRow">${glyphBox(catalogue[i][1], i % 4)}<span class="acStatus ${passedSkill(i) ? "acPassed" : ""}">${!unlocked(i) ? icon("Lock", 15) + " Locked" : passedSkill(i) ? icon("CheckCircle2", 16) + " Independent" : lessonTag(i)}</span></span>
    <strong>${catalogue[i][0]}</strong><small>${catalogue[i][3]}</small>
    <span class="acMore">${passedSkill(i) ? "Practise again" : unlocked(i) ? "Open skill" : "How to unlock"}${icon("ArrowRight", 16)}</span></button>`,
      )
      .join("")}</div>`;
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
   <div class="acIntro"><h2>My skills passport</h2><p>Pass an independent check to earn 100 XP. Guided practice earns 25 XP. Each reward is paid once.</p></div>
   <div class="acCard acPassport">${catalogue.map(([title], i) => `<div class="acRow">${title}<span class="${passedSkill(i) ? "acPassed" : ""}">${passedSkill(i) ? "Independent" : progressBook().taught[i] ? "With support" : "Still to try"}</span></div>`).join("")}</div>`;
  }
  function choose(i) {
    if (!unlocked(i))
      return modal(
        "How to unlock this skill",
        `<p>Finish the independent checks in ${tracks[nextTrack()]} first. Your next skill is <b>${catalogue[nextSkill()][0]}</b>.</p><button class="primary" onclick="academy.choose(${nextSkill()})">Open next skill</button>`,
      );
    const b = progressBook(),
      final = [8, 17].includes(i);
    modal(
      catalogue[i][0],
      `<p>${catalogue[i][3]}</p><p class="note">${catalogue[i][2]} min · ${tracks[trackOf(i)]}</p>
    <button class="choice" onclick="academy.launch(${i},'learn')">${icon("BookOpen")} ${b.runs[i + "learn"] ? "Resume practice" : "Teach me"} · Hints and Show me</button>
    <button class="primary" onclick="academy.launch(${i},'test')">${icon("Target")} ${b.runs[i + "test"] ? "Resume check" : final ? "Start final check" : "Test me"} · Independent</button>`,
    );
  }
  function begin() {
    const b = progressBook();
    b.diagnostic.declined = true;
    save();
    launch(nextSkill(), "learn");
  }
  function diagnostic() {
    const d = progressBook().diagnostic;
    if (d.index >= 6) return summary();
    modal(
      d.started ? "Continue your skills check" : "Find your starting point",
      `<p>Try six short tasks in Windows 11. Each skill you demonstrate counts towards Digital Essentials.</p><p class="note">About five minutes · No timer. Choose <b>Practise later</b> if you get stuck. Your progress saves here.</p>
   <button class="primary" id="beginCheck" onclick="academy.launch(${d.index},'diagnostic')">${d.started ? "Continue" : "Start skills check"} ${icon("ArrowRight")}</button>`,
    );
  }
  function launch(i, mode, reset = false) {
    if (!unlocked(i) || !catalogue[i]) return;
    const b = progressBook(),
      k = i + mode;
    if (mode === "diagnostic") {
      b.diagnostic.started = true;
      b.diagnostic.declined = false;
    } else if (b.diagnostic.index < 6) b.diagnostic.declined = true;
    // Targeted help uses the student's current practice PC, then requires
    // a fresh independent attempt from the first task.
    const focused = !reset && mode === "learn" && b.runs[k]?.focused;
    const steps = courseSteps(i, focused ? "test" : mode);
    if (focused) steps.length = b.runs[k].step + 1;
    if (reset || !b.runs[k] || b.runs[k].step >= steps.length)
      b.runs[k] = { ...freshPC(i), i, mode };
    b.last = k;
    save();

    launchScreen(() =>
      start(state.m, false, false, { i, mode, k, steps, run: b.runs[k] }),
    );
  }
  function diagnosticNext(ok) {
    const b = progressBook(),
      d = b.diagnostic,
      i = activity.i;
    if (!d.passed.includes(i) && !d.skips.includes(i))
      d[ok ? "passed" : "skips"].push(i);
    delete b.runs[activity.k];
    delete b.last;
    d.index = i + 1;
    save();
    if (d.index >= 6) return summary();
    if (!ok) return launch(d.index, "diagnostic");
    home();
    modal(
      "Skill demonstrated",
      `<p>${catalogue[i][0]} counts towards Digital Essentials. You can skip its tutorial.</p>
    <button class="primary" id="nextCheck" onclick="academy.launch(${d.index},'diagnostic')">Next · ${catalogue[d.index][0]} ${icon("ArrowRight")}</button>`,
    );
  }
  function summary() {
    const d = progressBook().diagnostic;
    home();
    modal(
      "Your starting point",
      `<p>You demonstrated <b>${d.passed.length} of 6 skills</b> independently.</p>
   ${d.passed.length ? '<p class="note">Already covered · ' + d.passed.map((i) => catalogue[i][0]).join(", ") + "</p>" : ""}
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
    const guided = mode === "learn",
      was = certified(t);
    (guided ? b.taught : b.passed)[i] = true;
    if (!guided) {
      delete b.runs[i + "learn"];
      delete b.runs[i + "test"];
    }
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
    const label = earned
      ? tracks[t] + " earned!"
      : guided
        ? "Ready to try it yourself?"
        : "Skill demonstrated!";
    modal(
      label,
      `<div class="acWon">${earned ? icon("Trophy", 58, "#c88814") : byteArt}<p><b>${catalogue[i][0]}</b> ${xp ? " · +" + xp + " XP" : ""}</p>
   <p>${earned ? (t === 2 ? "All optional challenges completed." : "Your personal certificate is ready.") : guided ? "Practise as often as you like. Pass the independent check to add this skill to your passport." : "You completed this task independently."}</p></div>
   ${earned && t < 2 ? '<button class="primary" onclick="academy.certificate(' + t + ')">Get my certificate</button>' : guided ? '<button class="primary" onclick="academy.launch(' + i + ",'test',true)\">Test me</button>" : next >= 0 ? '<button class="primary" onclick="academy.choose(' + next + ')">Next · ' + catalogue[next][0] + "</button>" : ""}
   <button class="choice" onclick="academy.home()">Back to Home</button>`,
    );
    celebration();
  }
  function assist() {
    if (!activity) return;
    if (activity.mode === "diagnostic") return diagnosticNext(false);
    const i = activity.i;
    modal(
      "Practise with Byte?",
      `<p>Byte will help you with <b>${esc(current().title)}</b> on this practice PC. Then try the full check again independently.</p><button class="primary" onclick="academy.teach(${i})">Teach me</button><button class="choice" onclick="dialog.close()">Keep trying</button>`,
    );
  }
  function teach(i) {
    const b = progressBook();
    rememberExplorer();
    b.runs[i + "learn"] = {
      ...structuredClone(r),
      mode: "learn",
      focused: true,
    };
    delete b.runs[i + "test"];
    launch(i, "learn");
  }
  function restart() {
    const { i, mode } = activity;
    modal(
      "Restart this skill?",
      `<p>Only the current attempt will restart. You keep your other skills and XP.</p><button class="primary" onclick="academy.launch(${i},'${mode}',true)">Restart skill</button>`,
    );
  }
  function help() {
    modal(
      "How Ctrl Academy works",
      `<p>Start with the optional skills check or choose a skill. Aim for 15–20 minutes a day. You can finish Essentials in one sitting or over two or three days. <b>Teach me</b> gives hints and demonstrations. <b>Test me</b> lets you pass independently.</p><p class="note">Pass nine Essentials checks, then nine more for Proficiency. Mastery is optional. Every file, email and upload is simulated. Use made-up information.</p><p>${practice.statusText()}</p>`,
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
        courseIds(t).map((i) => catalogue[i][0]),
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
    assist,
    teach,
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
      829 + Math.floor(i / 3) * 58,
      26,
      620,
      ink,
      376 + (i % 3) * 466,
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
