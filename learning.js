// Keep the real header button available and avoid a modal intercepting Esc.
// Advance only when the browser confirms the change, including a native exit.
function screenWarmup(next) {
  dialog.close();
  const map = $("#map"),
    toggle = $("#screenToggle");
  const original = toggle.onclick,
    scroll = window.scrollY;
  const lesson = document.createElement("section");
  lesson.id = "screenLesson";
  lesson.setAttribute("aria-label", "Full screen warm-up");
  map.before(lesson);
  $("#wallet").inert = true;
  map.hidden = true;
  window.scrollTo(0, 0);
  let model = !document.fullscreenEnabled;
  let stage = document.fullscreenElement ? 1 : 0;
  let busy = false;
  const replay = !!state.screenSkill;
  let showAward = false;
  const steps = ["Enter", "Exit", "Enter again"];

  function finish() {
    document.removeEventListener("fullscreenchange", changed);
    document.removeEventListener("keydown", practiceEscape);
    toggle.onclick = original;
    toggle.disabled = false;
    lesson.remove();
    $("#wallet").inert = false;
    map.hidden = false;
    window.scrollTo(0, scroll);
    if (!state.screenSkill) {
      state.screenSkipped = true;
      save();
    }
    $("#screenTip")?.remove();
    next();
  }
  function advanceScreen(active) {
    if (!lesson.isConnected || active === (stage % 2 === 1)) return;
    stage = stage === 3 ? 2 : stage + 1;
    if (stage === 3) {
      showAward = !state.screenSkill;
      if (!state.screenSkill || !model)
        state.screenSkill = model ? "model" : "live";
      delete state.screenSkipped;
      score();
      save();
      chime("level");
      animateIn($("#score"), "pulse");
      animateIn($("#wallet"), "pulse");
    } else chime("step");
    draw();
  }
  function changed() {
    if (!model) advanceScreen(!!document.fullscreenElement);
  }
  function practiceEscape(e) {
    if (e.key !== "Escape" || e.repeat || busy) return;
    if (model && stage === 1) {
      e.preventDefault();
      advanceScreen(false);
    } else if (stage === 0 || stage === 2) {
      $("#screenStatus").textContent =
        "Esc takes you out of full screen. Click Enter full screen to go in.";
      tone(false);
    }
  }
  async function changeMode() {
    if (busy) return;
    if (model) return advanceScreen(stage % 2 === 0);
    busy = true;
    toggle.disabled = true;
    $("#screenAction").disabled = true;
    const allowed = await fullscreen();
    busy = false;
    toggle.disabled = false;
    if (!lesson.isConnected) return;
    if (!allowed) {
      const status = $("#screenStatus");
      status.textContent = document.fullscreenElement
        ? "Press Esc to leave full screen."
        : "Your browser blocked that change. Try again or use the practice screen below.";
      $("#screenAction").disabled = false;
      if (!document.fullscreenElement) $("#useModel").hidden = false;
      tone(false);
    }
  }
  function draw() {
    const done = stage === 3,
      exit = stage === 1,
      full = exit || done;
    const title = [
      "Enter full screen",
      "Exit full screen",
      "Go back to full screen",
      "Ready for rescue!",
    ][stage];
    const action = done
      ? "Continue"
      : exit
        ? "Exit full screen"
        : "Enter full screen";
    const art = full ? "Shrink" : "Maximize";
    const corner = model ? "in the practice screen below" : "at the top right";
    const note = [
      "Full screen hides your browser tabs and gives you more room. Click the four corners " +
        corner +
        ".",
      "Press <kbd>Esc</kbd> at the top left of your keyboard, or click the inward arrows " +
        corner +
        ". Your work stays safe.",
      "The tabs are back. Click the four corners again and stay in full screen for your mission.",
      model
        ? "You did it on the practice screen. You can keep learning in this window."
        : "You’re back in full screen. Leave it on for the mission. You can press <kbd>Esc</kbd> whenever you need your tabs.",
    ][stage];
    lesson.dataset.stage = stage;
    lesson.dataset.model = model;
    lesson.innerHTML = `
      <div class="screenCard">
        <div class="between"><b>PC BASICS · WARM-UP</b><span class="points">${icon("Zap", 16)} ${replay ? "Replay" : "50 XP"}</span></div>
        <ol>${steps.map((label, i) => `<li class="${i < stage ? "finished" : ""}" ${i === stage ? 'aria-current="step"' : ""}><span>${i < stage ? icon("Check", 16) : i + 1}</span>${label}</li>`).join("")}</ol>
        <div class="screenTalk">${byteArt}<div aria-live="polite"><h1>${title}</h1><p>${note}</p></div></div>
        ${model ? '<p class="modelNote">Practice screen · Your browser will stay in its window.</p>' : ""}
        <div class="screenExample ${full ? "expanded" : ""}">
          <div class="screenTabs"><span>Ctrl Academy</span> +</div>
          <div class="screenWindow"><div><b>Ctrl Academy</b>${done ? icon(art, 22) : '<button id="screenExampleButton" aria-label="' + action + ' from example">' + icon(art, 22) + "</button>"}</div><span>${exit ? "<kbd>Esc</kbd>" : icon(done ? "CheckCircle2" : "Maximize", 36)}</span></div>
        </div>
        <p id="screenStatus" role="status">${done ? (showAward ? "✓ +50 XP and +10 coins" : "Practice complete · XP already earned") : ""}</p>
        <button class="primary" id="screenAction">${icon(done ? "ArrowRight" : art)} ${action}</button>
        <button id="useModel" hidden>Use the practice screen</button>
        ${done ? "" : '<button id="skipScreen">Skip warm-up</button>'}
      </div>`;
    $("#screenAction").onclick = done ? finish : changeMode;
    $("#useModel").onclick = () => {
      model = true;
      draw();
    };
    if (!done) {
      $("#screenExampleButton").onclick = changeMode;
      $("#skipScreen").onclick = finish;
    }
    $("#screenAction").focus({ preventScroll: true });
  }
  toggle.onclick = changeMode;
  document.addEventListener("fullscreenchange", changed);
  document.addEventListener("keydown", practiceEscape);
  draw();
}

// Short, replayable exercises before the first assessed action.
function firstSteps(launch = false) {
  let index = 0;
  const tour = [
    [
      "Meet your team",
      "I’m Byte. Glitch has mixed up our school files! Help me organise the PC, rescue a worksheet and hand it in. This is a practice desktop. Your real files are safe.",
    ],
    [
      "One click selects",
      "Click the worksheet once with the left mouse button. The blue highlight means it is selected.",
    ],
    [
      "Double-click opens",
      "Click the yellow folder twice quickly to open it. You can also select it and press Enter.",
    ],
    [
      "Right-click for options",
      "Right-click the worksheet to open its menu. On a trackpad, try tapping with two fingers. Choose Rename.",
    ],
    [
      "Give it a useful name",
      "Type Reef, then press Enter. Use Backspace to fix a mistake. The letters .docx tell Windows this is a Word document.",
    ],
    [
      "Drag and drop",
      "Hold the left mouse button on Reef.docx, move it onto Science and let go. Or select the file, then choose the folder.",
    ],
    [
      "Meet the desktop",
      "Click the yellow File Explorer button on the taskbar inside this practice desktop. If you see another taskbar below it, that one controls your real PC.",
    ],
    [
      "Window controls",
      "The dash hides a window. The square makes it fill the screen. The X closes it. Click the square to maximise this window.",
    ],
    [
      "Find your way",
      "The address bar shows the path. Documents → Year 7 means Year 7 is inside Documents. Click the path.",
    ],
    [
      "Close the practice window",
      "Click the X. Closing the window leaves your files on the computer.",
    ],
  ];
  function draw() {
    const end = index === tour.length;
    const [title, text] = tour[index] || [
      "Ready for rescue!",
      "Glitch left us a messy PC. Start with a Year 7 folder, like a school bag with space for each subject.",
    ];
    modal(
      title,
      `<section id="training"><div class="tourBar"><progress value="${index}" max="${tour.length}"></progress> ${index} / ${tour.length}</div>
      <div class="tourTalk">${byteArt}<p>${text}</p></div>
      <div class="tourStage"></div>
      <div id="tourResult" role="status"></div>
      <div class="tourFoot"><button id="tourBack" ${!index ? "disabled" : ""}>← Back</button><button id="tourSkip">${launch ? "I know the basics · Start mission" : "Return to map"}</button></div></section>`,
    );
    const area = $(".tourStage");
    const next = () => {
      chime("progress");
      index++;
      draw();
    };
    const wrong = (msg) => {
      $("#tourResult").textContent = msg;
      tone(false);
      animateIn(area, "shake");
    };
    $("#tourSkip").onclick = () => {
      dialog.close();
      if (typeof launch === "function") launch();
      else if (launch) openLevel(0);
    };
    $("#tourBack").onclick = () => {
      index--;
      draw();
    };
    if (index === 0 || end) {
      area.innerHTML = end
        ? icon("Trophy", 54, "#d99000")
        : glitchArt + "<b>“Good luck finding anything!”</b>";
      area.insertAdjacentHTML(
        "afterend",
        '<button class="primary" id="tourNext">' +
          (end
            ? launch
              ? "Start first mission"
              : "Back to map"
            : "Start the two-minute tour") +
          "</button>",
      );
      $("#tourNext").onclick = end ? $("#tourSkip").onclick : next;
      if (end) $(".tourFoot").hidden = true;
    } else if (index === 4) {
      area.innerHTML =
        '<label>File name &nbsp;<input aria-label="File name" maxlength="20" autocomplete="off">.docx</label>';
      const input = area.querySelector("input");
      input.focus();
      input.onkeydown = (e) => {
        if (e.key === "Enter")
          input.value.trim().toLowerCase() === "reef"
            ? next()
            : wrong("Type just Reef. The .docx ending is already there.");
      };
    } else if (index < 6) {
      area.innerHTML =
        (index !== 2
          ? '<button id="tourFile">' +
            img("winWord") +
            (index === 5 ? "Reef" : "Worksheet") +
            ".docx</button>"
          : "") +
        ([2, 5].includes(index)
          ? '<button id="tourFolder">' + img("folder") + "Science</button>"
          : "");
      const doc = $("#tourFile"),
        dir = $("#tourFolder");
      if (index === 1)
        doc.onclick = () => {
          doc.classList.add("selected");
          doc.disabled = true;
          setTimeout(() => {
            if (doc.isConnected) next();
          }, 430);
        };
      if (index === 2) {
        dir.onclick = (e) => {
          dir.classList.add("selected");
          if (e.detail === 0) next();
          else $("#tourResult").textContent = "Selected! Double-click to open.";
        };
        dir.ondblclick = next;
      }
      if (index === 3) {
        const menu = (e) => {
          e.preventDefault();
          if ($("#tourRename")) return;
          area.insertAdjacentHTML(
            "beforeend",
            '<button id="tourRename">' +
              icon("TextCursorInput") +
              " Rename</button>",
          );
          $("#tourRename").onclick = next;
        };
        doc.oncontextmenu = menu;
        doc.onclick = (e) =>
          e.detail === 0
            ? menu(e)
            : wrong(
                "That was a left click. Try the other button, or press Shift + F10.",
              );
        doc.onkeydown = (e) => {
          if (e.key === "F10" && e.shiftKey) menu(e);
        };
      }
      if (index === 5) {
        doc.draggable = true;
        doc.ondragstart = (e) => {
          e.dataTransfer.setData("text/plain", "tour");
          doc.classList.add("selected");
        };
        dir.ondragover = (e) => {
          e.preventDefault();
          dir.classList.add("selected");
        };
        dir.ondragleave = () => dir.classList.remove("selected");
        dir.ondrop = (e) => {
          e.preventDefault();
          if (e.dataTransfer.getData("text/plain") === "tour") next();
        };
        doc.onclick = () => doc.classList.add("selected");
        dir.onclick = () =>
          doc.classList.contains("selected")
            ? next()
            : wrong("Start with the file. Then move it onto the folder.");
      }
    } else {
      area.classList.add("miniPC");
      area.innerHTML =
        (index === 6
          ? ""
          : `<div class="miniWin ${index > 7 ? "big" : ""}"><div>File Explorer <button title="Minimise">−</button><button title="Maximise">□</button><button title="Close">×</button></div><button id="tourPath">Documents › Year 7</button></div>`) +
        '<div class="miniBar"><button title="Explorer">' +
        img("explorer") +
        "</button>" +
        img("edge") +
        img("winWord") +
        "</div>";
      area
        .querySelectorAll("button")
        .forEach(
          (b) =>
            (b.onclick = () =>
              (b.id || b.title) ===
              ["Explorer", "Maximise", "tourPath", "Close"][index - 6]
                ? next()
                : wrong("Try again. " + text)),
        );
    }
    animateIn(area);
  }
  draw();
}
function briefMission(i) {
  const briefs = {
    1: [
      "Spot a useful filename",
      "A file is a piece of work. Its ending tells you the type. Which name would help you find a report about volcanoes next term?",
      ["Stuff.docx", "Volcano Report.docx", "final2.docx"],
      1,
      "Include the topic and the kind of work.",
    ],
    3: [
      "Two ways to select",
      "Ctrl adds individual files. Shift selects everything between two clicks. Which key picks two files with an unwanted one between them?",
      ["Shift", "Ctrl"],
      1,
      "Shift would include the file in the middle.",
    ],
    6: [
      "Where did it go?",
      "In Edge, Open file lets you read a download. Show in folder finds it in File Explorer. A second download can be called Cells (1).pdf. Which button helps you organise the file?",
      ["Show in folder", "Open file"],
      0,
      "Choose the button that shows the file beside your other downloads.",
    ],
    8: [
      "Glitch’s final challenge",
      "Glitch has copied ten files onto a fresh practice PC. Your earlier work is safe. Organise the subjects, then save and submit the report. Try it on your own first. You can pause at the map after sorting.",
    ],
  };
  if (i === 0 && !state.runs[0] && !state.earned.length)
    return firstSteps(true);
  if (!briefs[i] || state.runs[i]) return openLevel(i);
  const [title, body, options, correct, help] = briefs[i];
  const files =
    i === 1
      ? '<div class="fileTypes">' +
        [
          ["winWord", "Word · .docx"],
          ["powerpoint", "Slides · .pptx"],
          ["excel", "Sheet · .xlsx"],
          ["", "PDF · .pdf"],
        ]
          .map(
            ([art, n]) =>
              "<span>" +
              (art ? img(art) : icon("FileText", 24, "#c83634")) +
              n +
              "</span>",
          )
          .join("") +
        "</div>"
      : "";
  modal(
    title,
    `<div class="tourTalk">${i === 8 ? glitchArt : byteArt}<p>${body}</p></div>${files}<div id="briefChoices">${(options || ["Take on Glitch"]).map((n) => '<button class="choice">' + n + "</button>").join("")}</div><p role="status" id="briefHelp"></p>`,
  );
  $("#briefChoices")
    .querySelectorAll("button")
    .forEach(
      (b, j) =>
        (b.onclick = () => {
          if (!options || correct === j) {
            chime("step");
            return openLevel(i);
          }
          tone(false);
          $("#briefHelp").textContent = help;
          animateIn(b, "shake");
        }),
    );
}

// Missions keep the earlier tree. When another exercise needs the original
// files, give the learner a new set in Downloads with separate identities.
function missionFiles(m) {
  const prev = m && m !== 8 && state.runs[m - 1];
  const files = prev ? structuredClone(prev.files) : [];
  let next = prev ? prev.next : 11;
  const recent = [...(prev?.recent || [])];
  const reassign = (f) => {
    const j = recent.indexOf(f.id);
    f.source = f.id;
    f.id = allocate();
    if (j >= 0) recent[j] = f.id;
  };
  const allocate = () => {
    if (next >= 90 && next <= 92) next = 93;
    return next++;
  };
  if (m === 4) {
    for (const f of files)
      if (f.id < 9 && f.p !== "down") {
        reassign(f);
      }
  }
  sample.forEach((n, id) => {
    if (!files.some((f) => f.id === id))
      files.push({
        name: n,
        id,
        p: "down",
        modified: Date.now() - (id + 1) * 86400000,
      });
  });
  if (m === 4) files.sort((a, b) => a.id - b.id);
  if (m === 2) {
    const ensure = (p, name) => {
      const old = files.find(
        (f) =>
          f.dir && f.p === p && f.name.toLowerCase() === name.toLowerCase(),
      );
      if (old) return old.id;
      const id = allocate();
      files.push({ id, p, name, dir: true, modified: Date.now() });
      return id;
    };
    ensure(ensure("docs", "Year 7"), "Science");
  }
  if (m === 7) {
    // Last lesson's photo stays in Pictures. The detective's target is a new photo.
    const old = files.find((f) => f.id === 6 && f.p !== "down");
    if (old) {
      reassign(old);
      files.push({
        id: 6,
        p: "down",
        name: "Rainforest survey.jpg",
        modified: Date.now(),
      });
    }
    const clutter = [
      "Beach.jpg",
      "Timetable.pdf",
      "Presentation.pptx",
      "Research.docx",
      "Reading list.pdf",
      "Rivers.jpg",
      "Field trip.pdf",
      "Plant life.jpg",
      "Map.jpg",
      "School dates.pdf",
      "Measurements.xlsx",
      "Holiday.jpg",
      "Draft.docx",
      "Notebook.txt",
      "Training.jpg",
      "School logo.jpg",
    ];
    clutter.forEach((name, i) =>
      files.unshift({
        name,
        id: allocate(),
        p: "down",
        modified: Date.now() - 3600000 * (i + 1),
      }),
    );
    // The writing draft was already rescued. Keep it and supply a new copy.
    const draft = files.find((f) => f.id === 5 && f.p !== "down");
    if (draft) {
      reassign(draft);
      files.push({
        id: 5,
        p: "down",
        name: "Story Ideas (1).txt",
        modified: Date.now(),
      });
    }
  }
  return { files, loc: m === 0 ? "home" : "down", next, step: 0, recent };
}

// Retain the view and virtual clipboard. Never store the system clipboard.
function rememberExplorer() {
  if (!r || demo) return;
  r.explorer = {
    sel: [...sel],
    clip: clip ? structuredClone(clip) : null,
    sort,
    reverse,
    query,
    grid,
  };
}
function cleanEnding(n, ext) {
  const end = "." + ext;
  while (ext && n.toLowerCase().endsWith(end + end))
    n = n.slice(0, -end.length);
  return n;
}
function selectionPlan(s) {
  const order = visible().map((f) => f.id);
  const ids = order.filter((id) => s.ids.includes(id));
  const range =
    s.range &&
    ids.length === s.ids.length &&
    order.indexOf(ids.at(-1)) - order.indexOf(ids[0]) === ids.length - 1;
  if (ids.length !== s.ids.length)
    return {
      ids: s.ids,
      range: false,
      text: "Clear the search to see all the files.",
    };
  const text = range
    ? "Click " +
      name(ids[0]) +
      ", then hold Shift and click " +
      name(ids.at(-1)) +
      ". Shift adds the files in between."
    : "Click " +
      name(ids[0]) +
      ", then hold Ctrl and click " +
      ids.slice(1).map(name).join(" and ") +
      ". These files are separate.";
  return { ids, range, text };
}
function showCount(s) {
  if (activity && r.helpStep !== r.step) {
    if (sel.length && !sel.some((id) => !s.ids.includes(id)))
      $("#feedback").textContent =
        sel.length +
        " of " +
        s.ids.length +
        " selected. A plain click replaces the selection.";
    return;
  }
  $("#feedback").textContent =
    sel.length +
    " selected · " +
    sel.filter((i) => s.ids.includes(i)).length +
    " of " +
    s.ids.length +
    " targets. " +
    selectionPlan(s).text;
}
function subjectProgress() {
  return groups
    .map((group, j) => {
      const n = group.filter((id) => moved(id, finalSort.destFor(id))).length;
      return (
        (n === group.length ? "✓ " : "") +
        subjects[j] +
        " " +
        n +
        "/" +
        group.length
      );
    })
    .join("   ·   ");
}
function goalText(s) {
  if (state.m === 2 && s.kind === "visit")
    return "Find <b>Science</b> inside Documents → Year 7. Open it from the sidebar or double-click each folder.";
  if (s.kind === "sort")
    return "Clear Downloads. Put nature and space in <b>Science</b>, numbers in <b>Maths</b> and writing in <b>English</b>. Move one subject at a time.";
  if (s.missing && s.kind !== "sort") {
    const list = s
      .missing()
      .map((id) => "<b>" + esc(name(id)) + "</b>")
      .join(", ");
    if (s.method === "Recycle Bin") return s.body;
    const dest = resolve(s.dest);
    return (
      (s.kind === "copy" ? "Copy " : "Move ") +
      list +
      " " +
      (s.kind === "copy" ? "to " : "into ") +
      "<b>" +
      paths(dest)
        .map((k) => esc(name(k)))
        .join(" → ") +
      "</b>." +
      (s.kind === "copy"
        ? " Leave the originals in place."
        : state.m === 2
          ? " Drag onto the Science folder."
          : state.m === 3 && s.ids.length > 1
            ? " Cut prepares the move. Paste finishes it."
            : "")
    );
  }
  if (s.kind === "search")
    return (
      "Use <b>Search Downloads</b> to find and select <b>" +
      esc(name(6)) +
      "</b>. Click a column heading to sort by date, type or size."
    );
  if (s.kind === "select")
    return (
      "Select <b>" +
      s.ids.map((id) => esc(name(id))).join(", ") +
      "</b>. " +
      (s.range
        ? "Shift selects neighbours. Ctrl adds separate files."
        : "Hold Ctrl while clicking the second file.")
    );
  if (state.m === 5 && s.phase === 2)
    return "OneDrive is your school’s cloud storage. Use <b>File → Save As → Browse</b>. Choose OneDrive and type <b>Reef Report</b>. Keep .docx.";
  if (state.m === 5 && s.phase === 4)
    return "Choose <b>File → Export → Create PDF/XPS</b>. Publish Reef Report.pdf in OneDrive. A PDF keeps the layout when you share your work.";
  if (s.kind === "new" && s.where === schoolFolder && r.loc !== schoolFolder())
    return (
      (r.loc === "docs"
        ? "Double-click"
        : "Open <b>Documents</b> and double-click") +
      " <b>Year 7</b>. Inside it, choose New → Folder and type <b>" +
      s.wanted +
      "</b>."
    );
  if (s.kind === "new")
    return (
      "Inside <b>" +
      esc(name(resolve(s.where))) +
      "</b>, choose <b>New → Folder</b>. Type <b>" +
      s.wanted +
      "</b> and press Enter. Use <b>Shortcuts</b> for safe on-screen keys."
    );
  return s.body;
}
const explorerTask = '#tasks [title="File Explorer"]',
  wordTask = '#tasks [title="Word documents"]',
  edgeTask = '#tasks [title="Microsoft Edge"]';
function nextAction(s) {
  if (s.multi) return workspaceHint(s);
  if (activity) {
    const advice = courseAdvice(s);
    if (advice) return advice;
  }
  if (s.kind === "skill")
    return {
      target: typeof s.focus === "function" ? s.focus() : s.focus,
      text: s.tip,
    };
  const step = (target, text) => ({ target, text });
  const i = phase();
  const p = pc.picker;
  if (!$("#pcLayer").hidden) {
    const restore = $("#restoreProp");
    if (
      restore &&
      s.method === "Recycle Bin" &&
      s.ids.includes(Number(restore.dataset.file))
    )
      return step(
        "#restoreProp",
        "Click Restore here in Properties to return your file to " +
          name(resolve(s.dest)) +
          ".",
      );
    if (!p)
      return step(
        ".sysCaption .exit",
        "Close this dialog to return to the task. Keep any changes you still need.",
      );
    const cancel = () =>
      step(
        ".sysCaption .exit",
        "Close this dialog first. Then use Show hint again.",
      );
    if (p.kind === "open") {
      if (![1, 2, 3, 4].includes(i)) return cancel();
      const folder = i <= 2 ? "down" : "cloud",
        id = i <= 2 ? 90 : 91;
      if (p.place !== folder)
        return step("#pick-" + folder, "Choose " + name(folder) + ".");
      if (!$(`[data-upload="${id}"]`))
        return step(
          "#pickSearch",
          "Clear the search box to find your document.",
        );
      return p.selected === id
        ? step("#confirmOpen", "Click Open.")
        : step(
            `[data-upload="${id}"]`,
            "Choose " + name(id) + " and click Open.",
          );
    }
    if (!(
      (i === 2 && p.kind === "save") ||
      (i === 4 && p.saving) ||
      (i === 5 && p.kind === "attach")
    ))
      return cancel();
    if (p.saving && pc.word?.id !== (i === 2 ? 90 : 91))
      return step(
        ".sysCaption .exit",
        "Close this dialog. First open " +
          name(i === 2 ? 90 : 91) +
          " in Word.",
      );
    if (p.place !== "cloud")
      return step("#pick-cloud", "Choose OneDrive – School on the left.");
    if (p.kind === "attach") {
      if ($("#pickSearch").value && !$('[data-upload="92"]'))
        return step("#pickSearch", "Clear the search box.");
      if (!$('[data-upload="92"]'))
        return step(
          "#saveType",
          "Choose All files or PDF so you can see your PDF.",
        );
      return p.selected === 92
        ? step("#confirmOpen", "Click Open to attach your PDF.")
        : step(
            '[data-upload="92"]',
            `Select ${reportName()}.pdf. The Word file is your editable copy.`,
          );
    }
    const ext = i === 4 ? "pdf" : "docx";
    if ($("#saveType").value !== ext)
      return step(
        "#saveType",
        "Set Save as type to " + (i === 4 ? "PDF." : "Word Document."),
      );
    if (
      cleanEnding($("#saveName").value.trim().toLowerCase(), ext).replace(
        /\.(docx|pdf)$/,
        "",
      ) !== reportName().toLowerCase()
    )
      return step(
        "#saveName",
        `Select the file name, type ${reportName()} and keep the .` +
          ext +
          " ending.",
      );
    return step(
      "#confirmSave",
      p.kind === "pdf"
        ? "Click Publish to create the PDF."
        : "Click Save to keep your own copy.",
    );
  }
  if (s.kind === "boot" && (s.index !== 1 || pc.active === "win"))
    return step(s.focus, s.tip);
  if (s.kind === "download" || i === 0 || i === 1 || i >= 5) {
    const id = s.kind === "download" ? 9 : 90;
    if (i < 2 && file(id)) {
      if (pc.active === "browser") {
        const show = '[data-show="' + id + '"]';
        if (id === 90 && $("#downloadPanel .dlLink"))
          return step(
            "#downloadPanel .dlLink",
            "Choose Open file to open the worksheet in Word, or Show in folder to find it in Downloads.",
          );
        if ($(show))
          return step(
            show,
            "Click Show in folder to locate " +
              name(id) +
              ". Open file only displays it.",
          );
        return step(
          "#edgeDownloads",
          "You already downloaded it. Click the Downloads arrow, then Show in folder.",
        );
      }
      if (pc.active !== "win")
        return step(explorerTask, "Return to File Explorer on the taskbar.");
      if (r.loc !== "down")
        return step(side("down"), "Open Downloads in the sidebar.");
      if (!$(at(id)))
        return step(
          ".search input",
          "Clear Search Downloads to see your file.",
        );
      return step(
        at(id),
        i === 1
          ? `Double-click ${resourceName(90)} to open the worksheet.`
          : `Click ${resourceName(9)} once to select your download.`,
      );
    }
    if (pc.active !== "browser")
      return step(edgeTask, "Click Microsoft Edge on the taskbar.");
    if ($("#downloadPanel"))
      return step(
        '#downloadPanel [title="Close downloads"]',
        "Close the Downloads panel to see the portal.",
      );
    if (!$(".siteBody"))
      return step(
        ".pdfTools button:first-child,.edgeBlank button",
        "Click School portal to return to the assignment.",
      );
    return step(
      i === 0
        ? "#getTemplate"
        : i === 5
          ? "#attach"
          : i >= 6
            ? s.focus
            : "#getCells",
      i === 5
        ? "Click Attach file. Choose OneDrive and select the PDF."
        : i === 6
          ? "Check the PDF name and click Submit."
          : i === 7
            ? "Match both the file ending and the submission status on your receipt."
            : "Click the download button beside " + resourceName(id) + ".",
    );
  }
  if (i >= 2 && i <= 4) {
    if (pc.active !== "office")
      return step(wordTask, "Return to Word using the blue W on the taskbar.");
    const id = i === 2 ? 90 : 91;
    if (pc.word?.id !== id) {
      if ($("#recent" + id))
        return step("#recent" + id, "Open " + name(id) + " in Recent.");
      return $(".backstage")
        ? step(
            ".backNav [onclick*=Home]",
            "Choose Home to see your recent files.",
          )
        : step("#wordFile", "Choose File to find " + name(id) + " in Recent.");
    }
    if ($(".backstage")) {
      if (i === 2)
        return $('#saveAs[aria-pressed="true"]') && $("#browseSave")
          ? step("#browseSave", "Choose Browse to pick a folder and filename.")
          : step("#saveAs", "Click Save As to keep your original.");
      if (i === 4)
        return $("#createPDF")
          ? step("#createPDF", "Click Create PDF/XPS.")
          : step("#exportPDF", "Choose Export in the File menu.");
      return step(
        ".backNav button",
        "Click the back arrow to edit your report.",
      );
    }
    if (i === 3) {
      if (pc.word.read)
        return step(".wordEdit", "Click Viewing to switch back to Editing.");
      return validObservation(pc.word.text)
        ? step("#saveDoc", "Click the Save icon or press Ctrl + S.")
        : step(
            "#observation",
            `Type ${observationTarget()} in the observation box.`,
          );
    }
    return step(
      "#wordFile",
      i === 2
        ? "Click File, then Save As to protect the original."
        : "Click File, then Export to make a PDF.",
    );
  }
  if (pc.active !== "win" || win.hidden)
    return step(
      explorerTask,
      (win.hidden ? "Open" : "Return to") +
        " File Explorer using the yellow folder on the taskbar.",
    );
  const dest = destination(s),
    where = dest ?? resolve(s.where);
  const route = paths(where);
  if (r.loc === "home" && s.kind === "visit" && where === "docs")
    return step(
      side("docs"),
      "Click Documents on the left. The address bar at the top shows your path.",
    );
  if (r.loc !== where) {
    const part = route[route.indexOf(r.loc) + 1];
    if (!file(part))
      return step(
        side(part),
        "Click " +
          name(part) +
          " on the left." +
          (s.method === "Recycle Bin" ? " Your deleted file is there." : ""),
      );
    if (!$(at(part)))
      return step(
        ".search input",
        "Clear your search first to see " + name(part) + ".",
      );
    return step(
      at(part),
      "Double-click " +
        name(part) +
        " to open it." +
        (s.kind === "new" ? " Then choose New → Folder." : ""),
    );
  }
  if (dest)
    return step(
      '.toolbar [title="Paste"]',
      "Paste here in " + name(dest) + " with the clipboard button or Ctrl + V.",
    );
  if (s.kind === "search") {
    const id = s.id ?? 6;
    return query.trim() && $(at(id))
      ? step(at(id), "Select " + name(id) + " from the search results.")
      : step(".search input", s.tip);
  }
  if (
    query &&
    (s.kind === "new" ||
      (s.kind === "select" && s.ids.some((id) => !$(at(id)))) ||
      !$(resolve(s.focus)))
  )
    return step(".search input", "Clear the search box to see all your files.");
  if (s.kind === "select") {
    const plan = selectionPlan(s);
    if (
      sel.length &&
      sel.every((id) => plan.ids.includes(id)) &&
      sel.length < plan.ids.length
    ) {
      const missing = plan.ids.filter((id) => !sel.includes(id));
      const otherEnd = plan.ids[0] === sel[0] ? plan.ids.at(-1) : plan.ids[0];
      if (
        plan.range &&
        sel.length === 1 &&
        [plan.ids[0], plan.ids.at(-1)].includes(sel[0])
      )
        return step(
          at(otherEnd),
          "Hold Shift and click " + name(otherEnd) + ".",
        );
      return step(
        missing.map(at).join(","),
        "Keep holding Ctrl as you click " +
          missing.map(name).join(" and ") +
          ".",
      );
    }
    return step(
      (plan.range ? [plan.ids[0], plan.ids.at(-1)] : plan.ids)
        .map(at)
        .join(","),
      plan.text,
    );
  }
  if (s.kind === "sort") {
    const ids =
      sel.length &&
      sel.every((id) => s.missing().includes(id) && id % 3 === sel[0] % 3)
        ? sel
        : [s.missing()[0]];
    const to = s.destFor(ids[0]);
    if (sel.length && ids === sel && $(side(to)))
      return step(
        side(to),
        "Drag your selection onto " + name(to) + " in the sidebar.",
      );
    return step(
      resolve(s.focus),
      sortHint() + " Drag to its folder on the left, or use Cut and Paste.",
    );
  }
  if (s.kind === "rename") {
    if ($(".files input"))
      return step(
        ".files input",
        "Type " + s.wanted.split(".")[0] + " and press Enter.",
      );
    if (!menu.hidden && $('#menu [title="Rename"]'))
      return step('#menu [title="Rename"]', "Choose Rename.");
    return step(at(s.id), s.tip);
  }
  if (s.kind === "new") {
    if ($(".files input"))
      return step(".files input", "Type " + s.wanted + " and press Enter.");
    if (!menu.hidden && $('#menu [title="Folder"]'))
      return step(
        '#menu [title="Folder"]',
        "Click Folder, type " + s.wanted + " and press Enter.",
      );
    return step(".toolbar [title=New]", s.tip);
  }
  if (s.missing) {
    const ids = s.missing();
    if (s.method === "Recycle Bin")
      return step(
        at(ids[0]),
        `Right-click ${name(ids[0])} and choose Restore.`,
      );
    if (resolve(s.dest) === "bin")
      return step(at(5), "Select Story Ideas.txt and press Delete.");
    if (
      ids.length &&
      sel.length === ids.length &&
      ids.every((id) => sel.includes(id))
    )
      return step(
        s.kind === "copy"
          ? '.toolbar [title="Copy"]'
          : '.toolbar [title="Cut"]',
        s.kind === "copy"
          ? "Choose Copy to put a copy on the clipboard."
          : "Click Cut to move the selection. Your files stay here until you paste.",
      );
    if (ids.length > 1)
      return step(
        ids.map(at).join(","),
        "Select " +
          ids.map(name).join(", ") +
          ". Hold Ctrl as you add each file.",
      );
    const to = resolve(s.dest);
    if (s.kind === "copy")
      return step(
        at(ids[0]),
        "Select " +
          name(ids[0]) +
          " and choose Copy. Open " +
          name(to) +
          " and paste. You can also hold Ctrl while dragging to make a copy.",
      );
    return step(
      at(ids[0]),
      $(side(to))
        ? "Drag " + name(ids[0]) + " onto " + name(to) + " in the sidebar."
        : "Select " +
            name(ids[0]) +
            " and cut it. Open " +
            paths(to).map(name).join(" → ") +
            " and paste.",
    );
  }
  return step(resolve(s.focus), s.tip);
}
let coaching = null;
function keepCueClear(el) {
  const cue = $("#cue");
  cue.style.left = "";
  if (!el || cue.hidden) return;
  const a = el.getBoundingClientRect(),
    b = cue.getBoundingClientRect();
  if (
    a.right > b.left &&
    a.left < b.right &&
    a.bottom > b.top &&
    a.top < b.bottom
  )
    cue.style.left = "14px";
}
// Read the live controls after navigation settles, including dialog changes.
function refreshCoach() {
  if (activity) {
    if (
      !demo &&
      !dialog.open &&
      current() &&
      coaching === current() &&
      $("#cue").hidden &&
      !current().ok()
    ) {
      clearCue();
      point(current());
    }
    return;
  }
  if (demo || lab || $("main").hidden || !r) return;
  const s = current();
  if (!s) return;
  const p = $("#lesson > p");
  if (s.kind === "sort" && state.m === 8)
    $("#lesson > h2").textContent =
      "Clear Downloads · " + (10 - finalSort.missing().length) + "/10";
  if (
    state.m === 0 &&
    (s.kind === "new" || s.kind === "visit") &&
    !coaching &&
    !query
  )
    $(".crumb")?.classList.add("pathReady");
  const detail = $("#lesson .tip p");
  if (detail && !s.ok()) detail.textContent = nextAction(s).text;
  if (p) {
    const goal = goalText(s);
    if (p.innerHTML !== goal) p.innerHTML = goal;
  }
  if (s.kind === "sort") $("#feedback").textContent = subjectProgress();
  if (s.kind === "select" && r.loc === "down") showCount(s);
  if (coaching !== s || !$("#cue").hidden || s.ok()) return;
  clearCue();
  point(s);
  if (s.kind !== "select")
    $("#feedback").textContent = "Byte · " + nextAction(s).text;
}
desk.addEventListener("click", () => queueMicrotask(refreshCoach));
desk.addEventListener("dblclick", () => queueMicrotask(refreshCoach));
desk.addEventListener("input", () => queueMicrotask(refreshCoach));
document.addEventListener("keyup", () => {
  if (coaching && !dialog.open) refreshCoach();
});

function rememberOpened(id) {
  r.recent = [id, ...(r.recent || []).filter((n) => n !== id)].slice(0, 12);
  save();
}
function recentFiles() {
  return (r.recent || [])
    .map(file)
    .filter((f) => f && !f.dir && !paths(f.id).includes("bin") && !f.hidden);
}
function explorerHighlights() {
  if (query || !["home", "pc"].includes(r.loc)) return;
  const box = $(".files");
  box.classList.remove("grid");
  if (r.loc === "pc") {
    box.innerHTML = `<h3>Devices and drives</h3><button class="practiceDrive" data-id="drive" onclick="go('drive')">${img("thispc")}<span>Local Disk (C:)<progress max="128" value="42"></progress>86 GB free of 128 GB</span></button>`;
    return;
  }
  box.innerHTML =
    '<h3>Quick access</h3><div class="pins">' +
    roots
      .map(
        (id) =>
          `<button data-id="${id}" onclick="go('${id}')">${glyph(id)}${name(id)} ${icon("Pin", 12)}</button>`,
      )
      .join("") +
    "</div><h3>Recent</h3>" +
    (recentFiles()
      .map(
        (f) =>
          `<button class="historyFile" data-recent="${f.id}" onclick="preview(${f.id})">${glyph(f.id)}${esc(f.name)} <small>${esc(name(f.p))}</small></button>`,
      )
      .join("") || "<p>Files you open will appear here.</p>");
}
function endDrag() {
  $("#dragTip")?.remove();
  desk.querySelectorAll(".over").forEach((el) => el.classList.remove("over"));
}
desk.addEventListener("dragstart", (e) => {
  if (!sel.length || !e.target.closest(".files [data-id],.virtual")) return;
  e.dataTransfer.effectAllowed = "copyMove";
  const tip = document.createElement("span");
  tip.id = "dragTip";
  tip.hidden = true;
  desk.append(tip);
});
desk.addEventListener("dragover", (e) => {
  const tip = $("#dragTip");
  if (!tip) return;
  const el = target(e);
  const p = el
    ? idOf(el)
    : e.target.closest(".files")
      ? r.loc
      : e.target === desk || e.target === $("#icons")
        ? "desktop"
        : null;
  if (p == null) {
    tip.hidden = true;
    return;
  }
  e.dataTransfer.dropEffect = e.ctrlKey ? "copy" : "move";
  tip.hidden = false;
  tip.textContent =
    (e.ctrlKey ? "+ Copy " : "➜ Move ") +
    (sel.length === 1 ? name(sel[0]) : sel.length + " items") +
    " to " +
    name(p);
  tip.style.left =
    Math.min(innerWidth - tip.offsetWidth - 5, e.clientX + 14) + "px";
  tip.style.top = e.clientY + 18 + "px";
});
document.addEventListener("dragend", endDrag);
document.addEventListener("drop", endDrag);

// Assist on a detour without interrupting a valid alternative route.
// Asking for help enables step-by-step highlighting until the goal changes.
function checkDetour() {
  if (
    demo ||
    lab ||
    !r ||
    $("main").hidden ||
    dialog.open ||
    !$("#pcLayer").hidden ||
    !$("#cue").hidden
  )
    return;
  const s = current();
  if (!s || s.ok()) return;
  const explorer = [
    "visit",
    "select",
    "move",
    "copy",
    "search",
    "rename",
    "sort",
    "new",
  ].includes(s.kind);
  if (
    explorer &&
    pc.active !== "win" &&
    (win.hidden ||
      ["viewer", "office", "notepad", "browser"].includes(pc.active))
  ) {
    correction(
      win.hidden ? "Your files are safe" : "Back to your files",
      nextAction(s).text,
    );
  } else if (
    s.kind === "download" &&
    $(".pdfTools") &&
    pc.active === "browser" &&
    file(9)
  ) {
    correction("The worksheet is open", nextAction(s).text, false);
  } else if (
    phase() === 5 &&
    pc.active === "browser" &&
    !$("#attach") &&
    !$("#downloadPanel")
  ) {
    correction("Back to the portal", nextAction(s).text, false);
  }
}
desk.addEventListener("dblclick", () => queueMicrotask(checkDetour));
desk.addEventListener("click", (e) => {
  if (e.target.closest("#tasks,#win .exit,.dlLink,.edgeTab"))
    queueMicrotask(checkDetour);
});
