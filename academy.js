// Dashboard, skill progression and certificates.
const academy = (() => {
  const hub = $("#hub"),
    labFooter = $("footer").innerHTML;
  let page = "home",
    track = 0;
  const count = (t) => courseIds(t).filter(passedSkill).length;
  const nextTrack = () => trackOf(nextSkill() < 0 ? 18 : nextSkill());
  // Shared illustrations for the pathway cards, skill tabs and awards.
  const emblem = (
    t,
  ) => `<svg class="emblem tier${t}" aria-hidden="true" viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="39" fill="var(--wash)"/>
    <path d="M11 24q6 0 6-8 0 8 6 8-6 0-6 7 0-7-6-7M58 58q5 0 5-6 0 6 6 6-6 0-6 6 0-6-5-6" fill="var(--tier)"/>
    <path d="M55 17q5 0 5-6 0 6 6 6-6 0-6 6 0-6-5-6M9 50q5 0 5-6 0 6 6 6-6 0-6 6 0-6-5-6" fill="var(--gold)"/>
    ${
      [
        '<path d="M40 14 61 23V39Q61 54 40 66Q19 54 19 39V23Z" fill="var(--tier)"/><path d="M40 14 61 23V39Q61 54 40 66" fill="var(--deep)"/><path d="m40 26 4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z" fill="white"/>',
        '<path d="m14 35 12-14h28l12 14-26 29Z" fill="var(--tier)"/><path d="m14 35 26 29 26-29ZM26 21h28L40 35Z" fill="var(--deep)"/><path d="m27 35 13-14 13 14Z" fill="white" opacity=".8"/><path d="m27 35 13 29 13-29Z" fill="var(--tier)"/>',
        '<path d="m17 30 13 8 10-18 10 18 13-8-6 26H23Z" fill="var(--tier)"/><path d="m40 20 10 18 13-8-6 26H40Z" fill="var(--deep)"/><rect x="22" y="54" width="36" height="6" rx="3" fill="var(--tier)"/><g fill="var(--gold)"><circle cx="17" cy="30" r="4"/><circle cx="40" cy="20" r="4"/><circle cx="63" cy="30" r="4"/></g><path d="m40 34 6 8-6 8-6-8Z" fill="white"/>',
      ][t]
    }
  </svg>`;
  function meter(t) {
    const n = count(t),
      length = courseIds(t).length,
      percent = Math.round((n * 100) / length);
    return `<span class="acMeter"><i style="width:${percent}%"></i></span>
      <span class="acRow acCounts"><span>${n} / ${length} skills</span><b>${percent}%</b></span>`;
  }
  function pathway(title, t) {
    const locked = t && !certified(t - 1);
    const status = certified(t)
      ? "Completed"
      : locked
        ? "Unlock with " + tracks[t - 1].split(" ")[1]
        : [
            "Computer and file basics",
            "Everyday school tasks",
            "Optional challenges",
          ][t];
    return `<button class="acCard acTrack tier${t}" onclick="academy.home('skills',${t})">
      <span class="acTrackTitle">${emblem(t)}<span><b>${title}</b><small>${locked ? icon("Lock", 14) : ""}${status}</small></span>${icon(certified(t) ? "CheckCircle2" : "ChevronRight", 20)}</span>
      ${meter(t)}
    </button>`;
  }
  const button = (label, action, ic = "ArrowRight", style = "acPrimary") =>
    `<button class="${style}" onclick="${action}">${label}${icon(ic, 17)}</button>`;
  const link = (id, ic, label) =>
    `<button ${page === id ? 'aria-current="page"' : ""} onclick="academy.home('${id}')">${icon(ic, 20)} ${label}</button>`;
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
    // Clear the fictional key from memory when leaving the practice desktop.
    passwordForge.clear();
    if (view === "pc") return launchScreen(() => startLab());
    if (!$("main").hidden && r && !activity?.finished) {
      rememberExplorer();
      save();
    }
    activity = null;
    lab = false;
    $("footer").innerHTML = labFooter;
    coaching = null;
    page = view;
    track = chosen;
    dialog.close();
    clearCue();
    closePanels();
    window.speechSynthesis?.cancel();
    document.body.classList.remove("playing", "inLab", "details", "inCourse");
    document.body.classList.add("atHome");
    $("header").hidden = $("#awardPage").hidden = $("main").hidden = true;
    $("#awardPage").replaceChildren();
    hub.hidden = false;
    hub.innerHTML = `<div class="acBar"><div class="acWrap">
   <button class="acLogo" aria-label="Ctrl Academy home" onclick="academy.home()"><img class="logo" src="assets/keycap.svg" alt="Ctrl">Academy</button>
   <div class="acNav" role="navigation" aria-label="Academy">${link("home", "House", "Home")}${link("skills", "BookOpen", "Skills")}${link("awards", "Trophy", "Achievements")}${link("pc", "Monitor", "Practice PC")}</div>
   <div class="acTools"><button title="Rewards shop" aria-label="Rewards shop" onclick="shop()">${icon("Gift", 20)} <span>Rewards</span></button><button title="Settings" aria-label="Settings" onclick="practice.settings()">${icon("Settings", 21)}</button></div>
   </div></div>
   <div class="acWrap acBody">
   <div class="acRow acTitle">
    <h1>${view === "home" ? (courseCount() === catalogue.length ? "You’ve mastered every skill!" : courseCount() || progressBook().last || progressBook().diagnostic.started ? "Welcome back!" : "Welcome to Ctrl Academy!") : view === "skills" ? "Your skills" : "Achievements"}</h1>
    <div class="acStats">
      <button onclick="academy.home('awards')" title="See achievements">${icon("Zap", 22)} ${experience(state)} XP</button>
      <button onclick="academy.home('awards')" title="Skills completed">${icon("CheckCircle2", 21)} ${courseCount()} ${courseCount() === 1 ? "skill" : "skills"}</button>
      <button onclick="shop()" title="Spend coins">${coin} <span data-coin-count>${coins()}</span> coins</button>
    </div></div>
    ${page === "skills" ? skills() : page === "awards" ? awards() : today()}
    <div class="acBottom">${icon("Monitor", 16)}<span id="saveNote" role="status">${practice.statusText()}</span><button onclick="academy.help()">How it works ${icon("CircleHelp", 16)}</button></div>
   </div>`;
    score();
    save();
    scrollTo(0, 0);
    animateIn($(".acBody"));
    if (view === "skills") requestAnimationFrame(revealSkill);
  }
  function enterPC() {
    if (!activity) $("footer").innerHTML = labFooter;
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
    const last = b.runs[b.last],
      saved = last && canLaunch(last.i, last.mode) ? last : null,
      i = saved?.i ?? nextSkill(),
      finished = i === -1,
      showReveal = b.reveal === i && saved?.mode !== "diagnostic";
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
        ? d.started
          ? "Continue your skills check"
          : "Take <span>CTRL.</span>"
        : catalogue[i][0];
    const body = finished
      ? "Both certificates are ready. Revisit your skills or open a practice PC to experiment."
      : check
        ? "Take a 5-minute check to skip skills you already know, or start from the basics."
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
            showReveal
              ? "See unlocked skill"
              : saved
                ? "Continue"
                : "Start skill",
            showReveal
              ? "academy.home('skills')"
              : saved?.mode === "diagnostic"
                ? "academy.launch(" + i + ",'diagnostic')"
                : "academy.choose(" + i + ")",
          ) +
          button(
            "All skills",
            "academy.home('skills')",
            "LayoutGrid",
            "acWhite",
          );
    const companion = check ? "click" : finished ? "zap" : skillMascot(i);
    return `<section class="acFeature"><div class="acCopy">
    ${check && !d.started ? "" : `<div class="acLabel">${check ? "Skills check" : finished ? "Digital Mastery" : (saved ? "Continue learning" : "Up next") + " · " + tracks[trackOf(i)]}${!finished && !check ? " · " + catalogue[i][2] + " min" : ""}</div>`}
    <h2>${next}</h2>${check && !d.started ? "<strong>Real skills. Virtual missions.</strong>" : ""}
    <p>${body}</p><div class="acActions">${launch}</div>
    </div><div class="acScene" aria-hidden="true">${rewardArt.buddy(companion)}</div></section>
    <div id="savingFor"></div>
    <div class="acRow acSection"><h2>Your pathways</h2>
      <button class="acLink" onclick="academy.home('skills')">View all skills ${icon("ArrowRight", 18)}</button></div>
    <div class="acTracks">${tracks.map(pathway).join("")}</div>
    <div class="acRow acSection"><h2>Explore</h2></div>
    <div class="acExtras acPair">
    ${card(byteArt, "Meet Byte", "New to a PC? Start here", "academy.basics()")}
    ${card(mascot("axo"), "Practice PC", "Explore freely in Windows 11", "academy.home('pc')")}</div>`;
  }
  function card(art, title, desc, fn) {
    return `<button class="acCard acItem" onclick="${fn}">${art}<span><b>${title}</b><small>${desc}</small></span>${icon("ChevronRight", 18)}</button>`;
  }
  const skillNumber = (i) => String(skillOrder.indexOf(i) + 1).padStart(2, "0");
  function skillCard(i) {
    const locked = !unlocked(i),
      passed = passedSkill(i),
      // A diagnostic or an older save may already cover the preceding card.
      prior =
        locked &&
        skillOrder
          .slice(0, skillOrder.indexOf(i))
          .findLast((id) => !passedSkill(id)),
      number = skillNumber(i),
      title = catalogue[i][0];
    const action = locked
      ? icon("Lock", 15) + " Complete skill " + skillNumber(prior)
      : (addedPractice(i)
          ? "Try new tasks"
          : passed
            ? "Practise again"
            : "Open skill") + icon("ArrowRight", 16);
    return `<button class="acCard acModule ${locked ? "acLocked" : passed ? "" : "acCurrent"}" data-skill="${i}"
      ${locked ? `disabled aria-label="Skill ${number}, ${esc(title)}. Locked until you finish skill ${skillNumber(prior)}."` : `onclick="academy.choose(${i})"`}>
    <span class="acRow"><span class="acTile">${mascot(skillMascot(i))}<i>${icon(catalogue[i][1], 16)}</i></span><span class="acStatus ${passed ? "acPassed" : ""}">${locked ? icon("Lock", 15) + " Locked" : lessonTag(i)}</span></span>
    <strong><span class="acNumber">${number}</span> ${title}</strong><small>${catalogue[i][3]}</small>
    <span class="acMore">${action}</span></button>`;
  }
  function skills() {
    const b = progressBook();
    const hint =
      track && !certified(track - 1)
        ? "Earn " + tracks[track - 1] + " to unlock these skills."
        : courseIds(track).every(passedSkill)
          ? "All skills complete. Choose any card to practise again."
          : track === 2
            ? "These challenges are optional. Complete each one to unlock the next."
            : "Complete each skill on your own to unlock the next card. If you use help, you’ll retry just those tasks.";
    return `<div class="acTabs">${tracks.map((name, j) => `<button aria-pressed="${track === j}" onclick="academy.home('skills',${j})">${emblem(j)}${name}</button>`).join("")}</div>
    <div class="acRow acIntro"><div><h2>${tracks[track]} · ${count(track)} / ${courseIds(track).length}</h2>
    <p>${hint}</p></div>
    ${track === 0 && b.diagnostic.index < 6 ? button(b.diagnostic.started ? "Resume diagnostic" : "5-minute diagnostic", "academy.diagnostic()", "Target", "acWhite") : certified(track) && track < 2 ? button("Certificate", "academy.certificate(" + track + ")", "Medal", "acWhite") : ""}</div>
    <div class="acModules tier${track}">${courseIds(track)
      .map(skillCard)
      .join("")}</div>
      ${track === 2 ? masteryGame() : ""}`;
  }
  // A result or certificate dialog may still be covering the skills grid.
  // Consume the saved reveal only when the student can see the card.
  function revealSkill() {
    if (page !== "skills" || hub.hidden || dialog.open || document.hidden)
      return;
    const book = progressBook(),
      i = book.reveal;
    if (trackOf(i) !== track || !unlocked(i) || passedSkill(i)) return;
    const card = hub.querySelector(`.acModule[data-skill="${i}"]`);
    if (!card) return;
    delete book.reveal;
    save();
    card.querySelector(".acStatus").innerHTML =
      icon("Sparkles", 15) + " Unlocked!";
    const bounds = card.getBoundingClientRect();
    if (bounds.top < 8 || bounds.bottom > innerHeight - 8)
      card.scrollIntoView({ block: "center", behavior: "instant" });
    card.focus({ preventScroll: true });
    if (!motion()) return chime("unlock");

    const veil = document.createElement("span");
    veil.className = "acUnlockVeil";
    veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = `<svg viewBox="0 0 64 64" width="64" height="64" fill="none">
      <path class="acShackle" d="M20 31V20a12 12 0 0124 0v11" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      <rect x="11" y="26" width="42" height="32" rx="8" fill="currentColor"/>
      <path d="M32 41v6" stroke="white" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="40" r="4" fill="white"/>
    </svg>`;
    card.append(veil);
    card.classList.add("acRevealing");
    // Sync the chime and paper burst with the shackle opening.
    setTimeout(() => {
      if (card.isConnected && !hub.hidden && !dialog.open && !document.hidden)
        celebrateUnlock(card);
    }, 440);
    setTimeout(() => veil.remove(), 1300);
  }
  dialog.addEventListener("close", revealSkill);
  document.addEventListener("visibilitychange", revealSkill);

  function masteryGame() {
    return `<section class="acCard acGame">
      ${mascot("zap")}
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
        ) => `<section class="acCard acAward tier${t} ${certified(t) ? "earned" : ""}">${emblem(t)}<h2>${title}</h2><p>${certified(t) ? "Earned · " + dateLabel(t) : t === 2 ? "Optional badge" : "Certificate of achievement"}</p>${meter(t)}
    ${certified(t) && t < 2 ? button("Get certificate", "academy.certificate(" + t + ")", "FileDown") : button(certified(t) ? "Review badge" : "View skills", "academy.home('skills'," + t + ")", "ArrowRight", "acWhite")}</section>`,
      )
      .join("")}</div>
   <div class="acExtras acPair">${card(mascot("zap"), "Rewards shop", `<span data-coin-count>${coins()}</span> coins to spend`, "shop()")}${card(rewardArt.profile(), "Nickname and avatar", esc(state.agent || "Choose an avatar"), "locker()")}</div>
   <div class="acIntro"><h2>My skills passport</h2><p>Earn 100 XP for demonstrating every task on your own. If you use help, you earn 25 XP for practice before checking just those tasks. Each reward is paid once.</p></div>
   <div class="acPassport">${tracks
     .map(
       (title, t) =>
         `<section class="acCard"><h3>${emblem(t)} ${title}</h3>${courseIds(t)
           .map(
             (i) =>
               `<div class="acRow"><span>${catalogue[i][0]}</span><small class="${passedSkill(i) ? "acPassed" : ""}">${passedSkill(i) ? icon("CheckCircle2", 16) + " Independent" : progressBook().taught[i] ? "With support" : "Still to try"}</small></div>`,
           )
           .join("")}</section>`,
     )
     .join("")}</div>`;
  }
  function choose(i) {
    if (!unlocked(i)) return;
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
      `<div class="briefing">${byteArt}<p>Try six skill checks with 17 short steps in total. Each skill you demonstrate counts towards Digital Essentials.</p></div><p class="note">About five minutes · No timer. Choose <b>Practise later</b> to pause this skill and keep completed steps. Your progress saves here.</p>
   <button class="primary" id="beginCheck" onclick="academy.launch(${d.index},'diagnostic')">${d.started ? "Continue" : "Start skills check"} ${icon("ArrowRight")}</button>`,
    );
  }
  function launch(i, mode, reset = false, freshCheck = false) {
    if (!catalogue[i] || !canLaunch(i, mode)) return;
    const b = progressBook(),
      k = i + mode;
    if (mode === "diagnostic") {
      b.diagnostic.started = true;
      b.diagnostic.declined = false;
    } else if (b.diagnostic.index < 6) b.diagnostic.declined = true;
    if (b.reveal === i && mode !== "diagnostic") delete b.reveal;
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

    const open = () => startPC({ i, mode, k, steps, run: b.runs[k] });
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
      `<div class="briefing">${mascot("zap")}<p>You passed <b>${d.passed.length} of 6 checks</b>.</p></div>
   ${d.passed.includes(1) && !passedSkill(1) ? `<p>${d.passed.length - 1} full skills complete. File Explorer basics are done too. Continue with tabs and split screen.</p>` : ""}
   ${d.passed.length ? '<p class="note">Already covered · ' + d.passed.map((i) => (i === 1 && !passedSkill(i) ? "File Explorer basics" : catalogue[i][0])).join(", ") + "</p>" : ""}
   <p>${d.skips.length ? "Practise next · " + d.skips.map((i) => catalogue[i][0]).join(", ") : "You can move straight to the remaining challenges."}</p>
   <button class="primary" onclick="academy.home('skills',0)">See my pathway</button>`,
    );
    chime(state.gear?.Sound || "level");
  }
  function finish() {
    const { i, k, mode } = activity,
      b = progressBook(),
      t = trackOf(i),
      before = experience(state);
    const was = certified(t);
    const locked = rewardBook.items.filter(
      (x) => x.unlock && !rewardBook.owns(x),
    );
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
    const available = skillOrder.filter(unlocked);
    b.passed[i] = true;
    delete b.runs[i + "learn"];
    delete b.runs[i + "test"];
    if (courseIds(t).every(passedSkill) && !was) b.awards[t] = Date.now();
    const reveal = skillOrder.find(
      (id) => !available.includes(id) && !passedSkill(id) && unlocked(id),
    );
    if (reveal !== undefined) b.reveal = reveal;
    delete b.runs[k];
    delete b.last;
    save();
    score();
    chime(state.gear?.Sound || "level");
    if (mode === "diagnostic") return diagnosticNext(true);
    const xp = experience(state) - before,
      earned = certified(t) && !was;
    const returning = reveal !== undefined && motion();
    if (reveal !== undefined) home("skills", trackOf(reveal));
    else home(earned ? "awards" : "skills", t);
    const next = nextSkill();
    const label = earned ? tracks[t] + " earned!" : "Skill demonstrated!";
    modal(
      label,
      `<div class="acWon">${earned ? emblem(t) : rewardArt.buddy("zap")}<p>${rewardArt.reaction(4)}</p><p><b>${catalogue[i][0]}</b></p>${payout(xp)}${backup}${locked
        .filter(rewardBook.owns)
        .map(
          (x) => `<p class="rpUnlock">${icon("Gift")} Unlocked · ${x.name}</p>`,
        )
        .join("")}
   <p>${earned ? (t === 2 ? "All optional challenges completed." : "Your personal certificate is ready.") : "You showed you can do every task on your own."}</p></div>
   ${earned && t < 2 ? '<button class="primary" onclick="academy.certificate(' + t + ')">Get my certificate</button>' : ""}
   ${reveal !== undefined ? `<button class="${earned ? "choice" : "primary"}" onclick="dialog.close()">See next skill · ${catalogue[reveal][0]}</button>` : next >= 0 ? '<button class="primary" onclick="academy.choose(' + next + ')">Next · ' + catalogue[next][0] + "</button>" : ""}
   <button class="choice" onclick="academy.home()">Back to Home</button>
   ${returning ? '<div id="acReturn">Returning to skills… <button>Stay here</button></div>' : ""}`,
    );
    if (returning) {
      const notice = $("#acReturn");
      const timer = setTimeout(() => {
        if (notice.isConnected && dialog.open) dialog.close();
      }, 4200);
      notice.querySelector("button").onclick = () => {
        clearTimeout(timer);
        notice.remove();
      };
    }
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
      `<p>Start with the optional skills check or the first skill. Complete each skill to unlock the next card. You can practise completed skills again at any time. Aim for 15–20 minutes a day. You can finish Essentials in one sitting or over two or three days. Open a skill to start right away. <b>Hint</b> points to your next action. <b>Show me</b> demonstrates it, then gives you a turn. At the end, show what you can do with a new example for each task where you used help.</p><p class="note">Pass ten Essentials checks, then nine more for Proficiency. Mastery is optional. Every file, email and upload is simulated. Use made-up information.</p><p>${practice.statusText()}</p>`,
    );
  }
  function basics() {
    enterPC();
    screenWarmup(() => {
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
  const palette = getComputedStyle(cv);
  const color = (key) => palette.getPropertyValue("--" + key).trim();
  const ink = color("ink"),
    purple = color("purple"),
    gold = color("gold");
  const first = qualification === tracks[0];
  const accent = first ? purple : color("good");
  const wash = first ? color("lavender") : color("success");
  const text = (
    value,
    y,
    size,
    weight = 500,
    fill = ink,
    x = w / 2,
    width = w - 260,
    family = "body",
  ) => {
    ctx.fillStyle = fill;
    ctx.textAlign = "center";
    ctx.font = `${weight} ${size}px ${color(family)}`;
    ctx.fillText(value, x, y, width);
  };
  const box = (x, y, width, height, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
    ctx.fill();
  };
  box(0, 0, w, h, 0, accent);
  box(18, 18, w - 36, h - 36, 0, color("white"));
  // A mirrored pair of keycaps and sparkles in each corner.
  for (const x of [1, -1])
    for (const y of [1, -1]) {
      ctx.save();
      ctx.translate(x > 0 ? 0 : w, y > 0 ? 0 : h);
      ctx.scale(x, y);
      box(54, 54, 82, 82, 22, wash);
      box(154, 54, 46, 46, 12, first ? color("mint") : purple);
      box(54, 154, 46, 46, 12, gold);
      ctx.fillStyle = accent;
      ctx.fill(
        new Path2D(
          "M95 62 Q98 92 128 95 Q98 98 95 128 Q92 98 62 95 Q92 92 95 62",
        ),
      );
      ctx.restore();
    }
  box(660, 94, 120, 86, 22, color("hover"));
  box(660, 88, 120, 81, 22, purple);
  text("Ctrl", 146, 48, 700, color("white"), 720, 104, "display");
  text("Academy", 149, 54, 700, ink, 913, 239, "display");
  text(
    "Y E A R   7     /     C E R T I F I C A T E   O F   A C H I E V E M E N T",
    259,
    25,
    700,
    accent,
  );
  text(qualification, 393, 104, 700, ink, w / 2, w - 250, "display");
  text("Awarded to", 480, 32, 500, color("muted"));
  text(name, 595, 84, 700, accent, w / 2, w - 270, "display");
  box(452, 638, 780, 7, 4, gold);
  text(
    "For demonstrating these skills independently in the practice simulator",
    723,
    31,
  );
  box(126, 765, w - 252, skills.length > 9 ? 232 : 190, 32, wash);
  skills.forEach((v, i) =>
    text(
      v,
      (skills.length > 9 ? 820 : 826) + Math.floor(i / 3) * 50,
      26,
      600,
      ink,
      skills.length === 10 && i === 9 ? w / 2 : 376 + (i % 3) * 466,
      438,
    ),
  );
  text("Issued " + date, 1078, 29, 600, accent);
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
