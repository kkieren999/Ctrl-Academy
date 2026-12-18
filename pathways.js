// Course checkpoints use the same Explorer, Word, portal, shortcut and demo
// engines as File Rescue. Practice, checks and the diagnostic have separate PCs.
const catalogue = [
  [
    "Laptop basics",
    "Laptop",
    4,
    "Connect to the school network and adjust your sound.",
  ],
  [
    "Windows 11",
    "LayoutGrid",
    5,
    "Open, minimise and restore an app, then find a folder.",
  ],
  [
    "Keyboard & mouse",
    "MousePointerClick",
    5,
    "Select separate files and copy them together.",
  ],
  [
    "Files & folders",
    "FolderOpen",
    7,
    "Build a subject folder and give a document a useful name.",
  ],
  [
    "OneDrive",
    "Cloud",
    5,
    "Keep a cloud copy, check its sync status and find it again.",
  ],
  [
    "Downloads",
    "Download",
    4,
    "Download a school resource, locate it and put it away.",
  ],
  [
    "Save & submit",
    "ClipboardCheck",
    6,
    "Complete a Word assignment, submit a PDF and check the receipt.",
  ],
  [
    "Safety & recovery",
    "ShieldCheck",
    4,
    "Protect your password and recover a deleted draft.",
  ],
  [
    "Essentials challenge",
    "Medal",
    5,
    "Organise a fresh set of work, protect a copy and recover a file.",
  ],
  [
    "Efficient workflows",
    "Keyboard",
    5,
    "Find a file fast and move several documents in one go.",
  ],
  [
    "Microsoft Word",
    "FileText",
    8,
    "Edit, format and save a short report in Word.",
  ],
  [
    "Microsoft Excel",
    "Table2",
    8,
    "Record data, calculate a total and chart a survey.",
  ],
  [
    "PowerPoint",
    "PanelTop",
    6,
    "Create a title slide, add findings and present your work.",
  ],
  [
    "Research & references",
    "Globe",
    5,
    "Search for a reliable source and acknowledge its author.",
  ],
  [
    "Email & sharing",
    "Mail",
    5,
    "Share a document safely and write a clear school email.",
  ],
  [
    "Cybersecurity",
    "LockKeyhole",
    5,
    "Recognise a phishing message, report it and protect your data.",
  ],
  [
    "Troubleshooting",
    "Settings",
    5,
    "Diagnose a connection problem, fix it and verify your work.",
  ],
  [
    "Proficiency challenge",
    "Trophy",
    8,
    "Turn new survey data into a presentation and send it safely.",
  ],
  [
    "Archive rescue",
    "Files",
    6,
    "Organise three subjects and keep a separate backup.",
  ],
  [
    "Data detective",
    "FileSearch",
    6,
    "Find and correct an error in a spreadsheet, then present the results.",
  ],
  [
    "Glitch’s last trick",
    "Sparkles",
    6,
    "Check a suspicious email and verify an AI claim against a source.",
  ],
];
const tracks = ["Digital Essentials", "Digital Proficiency", "Digital Mastery"];
const trackOf = (i) => Math.floor(i / 9);
const courseIds = (track) =>
  catalogue.map((_, i) => i).filter((i) => trackOf(i) === track);
const pathwayXP = (profile) =>
  Object.keys(profile.pathways?.passed || {}).length * 100 +
  Object.keys(profile.pathways?.taught || {}).length * 25;
const courseCount = () => Object.keys(state.pathways?.passed || {}).length;
function progressBook() {
  return (state.pathways ??= {
    passed: {},
    taught: {},
    runs: {},
    diagnostic: { index: 0, skips: [], passed: [] },
    awards: {},
  });
}
const certified = (t) => !!progressBook().awards[t];
const passedSkill = (i) => !!progressBook().passed[i];
const unlocked = (i) =>
  (i < 9 || certified(0)) &&
  (i < 18 || certified(1)) &&
  (![8, 17].includes(i) ||
    courseIds(trackOf(i)).slice(0, -1).every(passedSkill));
const nextSkill = () => catalogue.findIndex((_, i) => !passedSkill(i));
const goal = (s, objective) => ({ ...s, objective });
function networkTasks(test, fix = false) {
  const target = test ? 40 : 60;
  const pick = async ({ click }, selector, text) =>
    click(selector, text, (el) => el.click());
  return [
    {
      title: fix ? "Restore the connection" : "Join school Wi-Fi",
      kind: "skill",
      network: true,
      body: "Connect to <b>Campus Wi-Fi</b>. Public hotspots can expose your work.",
      objective: "Connect this PC to Campus Wi-Fi.",
      tip: "Click the Wi-Fi and speaker area on the taskbar. Open Wi-Fi, choose Campus Wi-Fi and connect.",
      where: () => r.loc,
      focus: () =>
        $("#connectWifi")
          ? "#connectWifi"
          : $("#chooseCampus")
            ? "#chooseCampus"
            : $("#wifiList")
              ? "#wifiList"
              : "#tray",
      ok: () => !!r.connected,
      async show(d) {
        await pick(d, "#tray", "Open Quick Settings.");
        await pick(d, "#wifiList", "See the available networks.");
        await pick(d, "#chooseCampus", "Use the school network.");
        await pick(d, "#connectWifi", "Connect to the approved network.");
      },
    },
    ...(fix
      ? []
      : [
          {
            title: "Set the volume",
            kind: "skill",
            network: true,
            body: `Adjust the practice speaker volume to about <b>${target}%</b> (within 5%).`,
            objective: `Set the practice volume to about ${target}% (within 5%).`,
            tip: "Open Quick Settings on the taskbar. Drag the volume slider or use its arrow keys.",
            where: () => r.loc,
            focus: () => ($("#volume") ? "#volume" : "#tray"),
            ok: () => Math.abs(r.loudness - target) <= 5,
            async show(d) {
              await pick(d, "#tray", "Open Quick Settings.");
              await d.click(
                "#volume",
                "Drag the speaker slider to " + target + "%.",
                (el) => {
                  el.value = target;
                  el.dispatchEvent(new Event("input"));
                },
                "",
                "Drag",
              );
            },
          },
        ]),
  ];
}
function networkPanel(f) {
  f.innerHTML = `<b>Quick Settings</b><button id="wifiList">${icon("Wifi")} ${r.connected ? "Campus Wi-Fi · Connected" : "Wi-Fi · Not connected"} ${icon("ChevronRight")}</button><label for="volume">Practice volume · <span id="loudness">${r.loudness}%</span></label><div class="rowflex">${icon("Volume2")}<input id="volume" type="range" value="${r.loudness}"></div>`;
  $("#wifiList").onclick = () => {
    f.innerHTML = `<button onclick="quickSettings(true)">${icon("ArrowLeft")} Wi-Fi</button><button id="chooseCampus">${icon("Wifi")} Campus Wi-Fi · Secured</button><div id="campusChoice"></div><button id="choosePublic">${icon("Wifi")} Free public Wi-Fi · Open</button>`;
    $("#choosePublic").onclick = () =>
      correction(
        "Check the network",
        "Use the network approved by your school.",
      );
    $("#chooseCampus").onclick = () => {
      $("#campusChoice").innerHTML =
        '<button id="connectWifi">Connect</button>';
      $("#connectWifi").onclick = () => {
        r.connected = true;
        closePanels();
        report();
      };
    };
  };
  $("#volume").oninput = (e) => {
    r.loudness = +e.target.value;
    $("#loudness").textContent = r.loudness + "%";
    save();
  };
  $("#volume").onchange = report;
}
function wordTasks(test) {
  const title = test ? "Reef survey" : "Science report";
  const returnToWord = () => {
    if (pc.word?.id !== 0) openWord(0, true);
    else {
      wordReturn();
      showApp("office");
    }
  };
  const base = {
    kind: "skill",
    word: true,
    where: () => r.loc,
    focus: "#observation",
  };
  const matches = () =>
    pc.word?.id === 0 &&
    pc.word.text.trim().toLowerCase() === title.toLowerCase();
  return [
    {
      ...base,
      title: "Write a title",
      body: `Replace the text in the document with <b>${title}</b>.`,
      tip: "Click the page, press Ctrl + A, then type the new title.",
      ok: matches,
      async show({ click, show }) {
        returnToWord();
        await click("#observation", "Click inside the page.", () => {});
        await show("Select the text.", ["Ctrl", "A"]);
        $("#observation").textContent = title;
        wordChanged();
        await show("Type " + title + ".", ["Shift", title[0]]);
      },
    },
    {
      ...base,
      title: "Format the title",
      body: "Make the entire title <b>bold</b>.",
      tip: "Select the title and press Ctrl + B, or choose Bold on Home.",
      focus: '.wordRibbon [data-command="bold"]',
      ok: () => matches() && hasBoldTitle(pc.word.rich, title),
      async show({ click, show }) {
        returnToWord();
        wordTab("Home");
        await click("#observation", "Select the title.", () => {});
        await show("Select all of the title.", ["Ctrl", "A"]);
        await click('.wordRibbon [data-command="bold"]', "Choose Bold.", () => {
          $("#observation").innerHTML = "<b>" + title + "</b>";
          wordChanged();
        });
      },
    },
    {
      ...base,
      title: "Save your document",
      body: "Save the formatted title in <b>Volcanoes.docx</b>.",
      tip: "Click the floppy disk at the top of Word or press Ctrl + S.",
      focus: "#saveDoc",
      ok: () =>
        hasBoldTitle(file(0).rich, title) &&
        file(0).content?.trim().toLowerCase() === title.toLowerCase(),
      async show({ click }) {
        returnToWord();
        await click("#saveDoc", "Save your changes.", () => saveReport());
      },
    },
  ];
}
function hasBoldTitle(rich, title) {
  const root = document.createElement("div");
  root.innerHTML = safeDocument({ rich });
  return (
    [...root.querySelectorAll("strong,b")]
      .map((el) => el.textContent)
      .join("")
      .trim()
      .toLowerCase() === title.toLowerCase()
  );
}
function courseSteps(i, mode) {
  const test = mode !== "learn",
    subject = test ? "English" : "Science",
    id = test ? 2 : 0;
  const target = test ? "English Review.docx" : "Volcano Report.docx";
  const pair = test ? [2, 8] : [1, 7];
  const selection = selectTask(pair, false);
  selection.tip =
    "Select " +
    sample[pair[0]] +
    ", then hold Ctrl and click " +
    sample[pair[1]] +
    ".";
  const copy = (ids, dest, label) =>
    move(
      ids,
      dest,
      label,
      "Toolbar",
      "Use Copy, open " +
        label +
        " and choose Paste. Leave the original in place.",
      true,
    );
  const retrieve = { ...levels[5][1][1], title: "Restore a lost draft" };
  const doc = () => folder(schoolFolder(), subject);
  const newSubject = () => make(schoolFolder, "Documents → Year 7", subject);
  const checkFile = () => ({
    title: "Find the cloud copy",
    body: `Open <b>OneDrive</b> and select the copy of <b>${sample[id]}</b>.`,
    kind: "skill",
    where: "cloud",
    tip: "In File Explorer, click OneDrive on the left. Click your saved file once.",
    focus: () =>
      r.loc === "cloud"
        ? at(r.files.find((f) => f.source === id)?.id)
        : side("cloud"),
    ok: () =>
      r.loc === "cloud" &&
      sel.length === 1 &&
      file(sel[0])?.source === id &&
      pc.active === "win",
    async show({ navigate, mark }) {
      showApp("win");
      await navigate("cloud");
      await mark([r.files.find((f) => f.source === id).id]);
    },
  });
  switch (i) {
    case 0:
      return networkTasks(test);
    case 1:
      return [
        ...bootSteps.map((s, j) =>
          goal(
            s,
            [
              "Open File Explorer.",
              "Minimise File Explorer without closing it.",
              "Bring File Explorer back.",
            ][j],
          ),
        ),
        goal(
          visit(test ? "pics" : "docs", test ? "Pictures" : "Documents"),
          "Open " + (test ? "Pictures" : "Documents") + " in File Explorer.",
        ),
      ];
    case 2:
      return [
        goal(
          selection,
          "Select only " +
            pair.map((n) => sample[n]).join(" and ") +
            " together.",
        ),
        copy(pair, "desktop", "Desktop"),
      ];
    case 3:
      return [
        make("docs", "Documents", "Year 7"),
        newSubject(),
        goal(
          renameTask(id, target, "A clear name helps you find work later."),
          "Rename " + sample[id] + " to " + target + " in Downloads.",
        ),
        {
          ...move(
            [id],
            doc,
            subject,
            "Cut and paste",
            "Cut the renamed file. Go to Documents, open the subject folder and paste.",
          ),
          body:
            "Move <b>" +
            target +
            "</b> into <b>Documents → Year 7 → " +
            subject +
            "</b>.",
        },
      ];
    case 4:
      return [
        copy([id], "cloud", "OneDrive"),
        checkFile(),
        ...workshopSteps("cloud", test),
      ];
    case 5:
      return [
        goal(
          download,
          "Download Cells.pdf from the school portal in Edge. Select it in Downloads.",
        ),
        move([9], test ? "docs" : "desktop", test ? "Documents" : "Desktop"),
      ];
    case 6:
      return assignmentSteps(8).map((s, j) =>
        goal(
          s,
          [
            "Get Field Notes.docx from the school portal.",
            "Open the downloaded worksheet.",
            "Save a Word copy called Reef Report in OneDrive.",
            "Record Turtle as the observation and save the change.",
            "Publish Reef Report.pdf to OneDrive.",
            "Attach the PDF to your assignment in Edge.",
            "Submit your work to the school portal.",
            "Confirm which file and status appear on the receipt.",
          ][j],
        ),
      );
    case 7:
      return [...workshopSteps("safety", test), retrieve];
    case 8:
      return [
        make("docs", "Documents", "Geography"),
        move(
          [6],
          () => folder("docs", "Geography"),
          "Documents → Geography",
          "Cut and paste",
          "Move the image into the new Geography folder.",
        ),
        copy([6], "cloud", "OneDrive"),
        retrieve,
        ...workshopSteps("safety", true),
      ];
    case 9:
      return [
        goal(
          levels[7][1][0],
          "Use Search Downloads to find and select Rainforest.jpg.",
        ),
        move([6], "pics", "Pictures"),
        move(
          test ? [0, 3] : [2, 5, 8],
          "docs",
          "Documents",
          "Cut and paste",
          "Select a group with Ctrl, cut and paste into Documents.",
        ),
      ];
    case 10:
      return wordTasks(test);
    case 11:
      return workshopSteps("excel", test);
    case 12:
      return workshopSteps("slides", test);
    case 13:
      return workshopSteps("research", test);
    case 14:
      return [...workshopSteps("share", test), ...workshopSteps("email", test)];
    case 15:
      return [
        ...workshopSteps("phishing", test),
        ...workshopSteps("privacy", test),
      ];
    case 16:
      return [
        ...workshopSteps("offline", test),
        ...networkTasks(test, true),
        ...workshopSteps("verify", test),
      ];
    case 17:
      return [
        ...workshopSteps("excel", true, true),
        ...workshopSteps("slides", true, true),
        ...workshopSteps("email", true, true),
      ];
    case 18:
      return [
        ...subjects.map((n) => make("docs", "Documents", n)),
        ...subjects.map((n, j) =>
          move(
            [j, j + 3, j + 6],
            () => folder("docs", n),
            "Documents → " + n,
            "Cut and paste",
            "Group the files in Downloads and paste them in the subject folder.",
          ),
        ),
        copy([0], "cloud", "OneDrive"),
      ];
    case 19:
      return [
        ...workshopSteps("excel", false, true),
        ...workshopSteps("slides", false, true),
      ];
    case 20:
      return [
        ...workshopSteps("phishing", true),
        ...workshopSteps("research", true),
        ...workshopSteps("privacy", false),
      ];
  }
}
function freshPC(i) {
  const files = sample.map((name, id) => ({ id, name, p: "down" }));
  if ([7, 8].includes(i)) Object.assign(files[5], { p: "bin", prev: "down" });
  return {
    loc: i === 1 ? "home" : [0, 3, 8, 18].includes(i) ? "docs" : "down",
    files,
    step: 0,
    next: 101,
    phase: 0,
    boot: 0,
    loudness: 10,
    work: {},
  };
}
// Record explicit help on the current run. A wrong click alone never costs a pass.
function usedSkillHelp() {
  return activity.mode === "learn" || r.helpStep != null;
}
function requestSkillHelp() {
  if (!activity || activity.mode === "diagnostic" || demo || !current()) return;
  r.helpStep = r.step;
  $("#lesson .points").innerHTML = skillPoints();
  $("footer .helpNote")?.remove();
  $("#feedback").textContent = "";
  save();
}
function skillPoints() {
  return icon("Zap", 15) + (usedSkillHelp() ? " 25 XP" : " 100 XP");
}
function pathwayLesson() {
  const { mode, i, steps } = activity,
    s = current();
  if (!s) return;
  const diag = mode === "diagnostic";
  coaching = null;
  clearCue();
  closePanels();
  drawAssignment();
  clock();
  if (s.network) {
    win.hidden = true;
    raiseApp(null);
  }
  if (s.app) workshopOpen(s);
  else if ($("#studio").firstChild) minimiseApp("studio", true);
  if (s.word) {
    if (pc.word?.id !== 0) {
      openWord(0, true);
      if (r.wordDraft) {
        Object.assign(pc.word, {
          text: String(r.wordDraft.text),
          rich: safeDocument(r.wordDraft),
          dirty: true,
        });
        wordReturn();
      }
    }
    showApp("office");
  }
  const body = mode === "learn" ? s.body : s.objective || s.body;
  const label = diag ? "Skills check " + (i + 1) + " / 6" : tracks[trackOf(i)];
  $("#lesson").innerHTML =
    `<div id="hero">${byteArt}<div><label>${label}</label><h1>${catalogue[i][0]}</h1></div></div>
 <div class="between">Task ${r.step + 1} of ${steps.length}<span class="points">${skillPoints()}</span></div>
 <div id="progress">${steps.map((_, j) => '<i class="' + (j <= r.step ? "on" : "") + '"></i>').join("")}</div>
 <h2>${s.title}</h2><p>${body}</p>`;
  $("footer").innerHTML = diag
    ? `<button onclick="academy.skipDiagnostic()">${icon("BookOpen")} Practise later</button><button class="reset" onclick="restart()">${icon("RotateCcw")} Retry</button>`
    : `${!passedSkill(i) && !usedSkillHelp() ? '<small class="helpNote">Finish without help to earn this skill.</small>' : ""}<button onclick="hint(true)">${icon("Lightbulb")} Hint</button><button class="primary" onclick="guide()">${icon("Play")} Show me</button><button class="reset" onclick="restart()">Restart</button>`;
  $("#feedback").removeAttribute("role");
  $("#feedback").textContent = "";
  $("aside").scrollTop = 0;
  practice.speak({ title: s.title, body });
  score();
  save();
}
function checkFeedback() {
  if (demo || !activity || !current()) return;
  tone(false);
  menu.hidden = true;
  $("#feedback").setAttribute("role", "alert");
  $("#feedback").textContent =
    "Check the goal and try again. " +
    (activity.mode === "diagnostic"
      ? "You can save this skill for later."
      : "Try Hint or Show me if you need help.");
  animateIn($("#feedback"), "shake");
}
function advancePathway() {
  const s = current();
  if (demo || !s?.ok() || activity.finished) return;
  r.step++;
  sel = s.kind === "select" ? sel : [];
  clip = null;
  query = "";
  undo = [];
  redo = [];
  if (r.step >= activity.steps.length) {
    activity.finished = true;
    academy.finish();
    return;
  }
  pathwayLesson();
  render();
  success("Correct!");
}
