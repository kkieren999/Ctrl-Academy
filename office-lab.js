// The formula exercise understands sums of cell references only. Never
// execute input as JavaScript. Check the references, not just the total.
function isVoteFormula(value, cells) {
  const text = String(value || "")
    .toUpperCase()
    .replace(/\s/g, "");
  if (!text.startsWith("=")) return false;
  const terms = text.slice(1).match(/^SUM\(([^()]+)\)$/);
  const parts = terms ? terms[1].split(/[,;+]/) : text.slice(1).split("+");
  const refs = [];
  for (const part of parts) {
    const m = part.match(/^\$?B\$?(\d+)(?::\$?B\$?(\d+))?$/);
    if (!m || (!terms && m[2])) return false;
    const a = Number(m[1]),
      b = Number(m[2] || m[1]);
    if (
      !Number.isSafeInteger(a) ||
      !Number.isSafeInteger(b) ||
      Math.abs(a - b) > cells.length
    )
      return false;
    for (let j = Math.min(a, b); j <= Math.max(a, b); j++) refs.push("B" + j);
  }
  return refs.length === cells.length && cells.every((c) => refs.includes(c));
}

function practiceDocument(filename, data, place = "docs") {
  let doc = r.files.find(
    (f) => f.name === filename && f.p === place && f.lessonDoc,
  );
  if (!doc) {
    doc = { name: filename, id: r.next++, p: place, lessonDoc: true };
    r.files.push(doc);
  }
  if (data) Object.assign(doc, { content: data, modified: Date.now() });
  return doc;
}
function sheetUI(config) {
  const { labels, values, cells, total, stage, variant, detective } = config;
  const head = 1 + variant,
    range = "A" + (head + 1) + ":" + cells[2];
  const initial = detective ? [values[0], 99, values[2]] : [];
  const action = ["save", "apply", "keep"][stage];
  return `${officeTabs("Home", "Insert", "Formulas", "Data")}
    <div class="wsRibbon">${wsButton("save", icon("Save", 16) + " Save")}${wsButton("sum", "∑ AutoSum")}
    <button id="selectRange" title="Select labels and votes">${icon("Table2", 15)} Select data</button>
    ${wsButton("chart", icon("Table2", 15) + " Bar chart")}</div>
    <div class="formula"><input id="cellRef" aria-label="Name box" value="${cells[0]}"><i>fx</i><input id="cellContent" aria-label="Formula bar" autocomplete="off" placeholder="Enter a value or formula"></div>
    <div class="wsData"><table aria-label="Club votes"><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>
    ${["Club", ...labels, "Total"].map((label, j) => `<tr><th>${head + j}</th><td data-cell="A${head + j}">${label}</td><td data-cell="B${head + j}">${j ? wsField("B" + (head + j), "Cell B" + (head + j), initial[j - 1] ?? "", 'maxlength="60"') : "Votes"}</td><td></td><td></td></tr>`).join("")}
    ${[6, 7].map((n) => `<tr><th>${n + variant}</th><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>
    <div class="surveyNotes"><b>Survey notes</b><p>${labels.map((l, j) => l + " · " + values[j]).join("<br>")}</p><small id="sheetAdvice"></small></div></div>
    ${stage === 2 ? '<div class="wsChartHere"></div>' : ""}
    <div class="wsCommands"><span class="wsTab">Sheet1</span><small id="sheetStatus" aria-live="polite"></small><span class="space"></span>${wsButton(action, ["Save values", "Apply formula", "Save chart"][stage], true)}</div>`;
}
function bindSheet(box, s) {
  const w = r.work,
    { cells, total, variant, stage } = s;
  const one = (q) => box.querySelector(q),
    bar = one("#cellContent"),
    ref = one("#cellRef"),
    out = one("#sheetStatus");
  const row = (key) => one("#ws-" + key);
  const coords = [...cells, total];
  let active = stage === 1 ? total : cells[0],
    anchor = null,
    dragging = false;
  const allRange = "A" + (2 + variant) + ":" + cells[2];
  function update() {
    const vals = cells.map((c) => Number(w[c]));
    const valid = isVoteFormula(w[total], cells);
    if (document.activeElement !== row(total))
      row(total).value = valid
        ? String(vals.reduce((a, b) => a + b, 0))
        : w[total] || "";
    if (document.activeElement !== bar) bar.value = w[active] || "";
    one("#sheetAdvice").textContent =
      stage === 0
        ? "Column B · Votes"
        : valid
          ? "Check your data against the notes."
          : "Enter a formula in " + total;
    if (one(".wsChartHere") && w.chart)
      one(".wsChartHere").innerHTML = chartHTML(
        vals.map((n) => (Number.isFinite(n) ? Math.max(0, n) : 0)),
        variant,
      );
    for (const cell of box.querySelectorAll("[data-cell]")) {
      const k = cell.dataset.cell;
      cell.classList.toggle(
        "rangeSelected",
        !!w.range && cells.includes("B" + k.slice(1)),
      );
      cell.classList.toggle("cellActive", !w.range && active === k);
    }
  }
  function select(key, focus) {
    active = key;
    w.range = false;
    ref.value = key;
    out.textContent = "Ready";
    if (focus) row(key).select();
    update();
  }
  function range() {
    if (stage !== 2)
      return correction(
        "Save your total first",
        "Complete the values and formula before selecting chart data.",
      );
    ref.value = allRange;
    w.range = true;
    out.textContent = "6 cells · labels and votes";
    update();
    save();
  }
  for (const k of coords) {
    const cell = row(k);
    cell.onfocus = () => {
      if (k === total) cell.value = w[k] || "";
      select(k, false);
    };
    cell.onblur = () => queueMicrotask(update);
    cell.oninput = () => {
      w[k] = cell.value;
      active = k;
      w.range = false;
      clearCue();
      update();
      save();
    };
    cell.onkeydown = (e) => {
      if (!["Enter", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const delta = e.key === "ArrowUp" || e.shiftKey ? -1 : 1;
      const next = coords[coords.indexOf(k) + delta];
      if (next) select(next, true);
      else if (e.key === "Enter") one('[data-do="' + s.answer + '"]').click();
    };
  }
  ref.onkeydown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const key = ref.value.toUpperCase();
    if (coords.includes(key)) select(key, true);
    else if ([allRange, "A" + (1 + variant) + ":" + cells[2]].includes(key))
      range();
    else
      correction(
        "Check the cell reference",
        "Use the labels and votes only. Leave the total out of your chart.",
      );
  };
  bar.oninput = () => {
    w[active] = row(active).value = bar.value;
    w.range = false;
    update();
    save();
  };
  bar.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      row(active).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    }
  };
  for (const cell of box.querySelectorAll("[data-cell]")) {
    cell.onpointerdown = (e) => {
      if (stage !== 2) return;
      const key = cell.dataset.cell;
      if (e.shiftKey && anchor) {
        e.preventDefault();
        endRange(key);
        return;
      }
      anchor = key;
      dragging = true;
    };
    function endRange(key) {
      const [lo, hi] = [Number(anchor.slice(1)), Number(key.slice(1))].sort(
        (a, b) => a - b,
      );
      if (
        key[0] !== anchor[0] &&
        lo >= 1 + variant &&
        lo <= 2 + variant &&
        hi === 4 + variant
      )
        range();
      else if (key !== anchor) {
        w.range = false;
        out.textContent = "Select " + allRange;
        update();
      }
      dragging = false;
    }
    cell.onpointerup = () => {
      if (dragging) endRange(cell.dataset.cell);
    };
  }
  one("#selectRange").onclick = range;
  one('[data-do="sum"]').onclick = () => {
    if (!stage)
      return correction(
        "No survey yet",
        "Enter the three votes first, then use AutoSum.",
      );
    const el = row(total);
    el.focus();
    el.value = s.formula;
    el.oninput();
    el.select();
  };
  one('[data-do="chart"]').onclick = () => {
    if (stage !== 2 || !w.range)
      return correction(
        "Select your data",
        stage !== 2
          ? "Save the numbers and total first."
          : "Select the club names and votes first. Leave out the total.",
      );
    w.chart = true;
    update();
    save();
  };
  ref.value = w.range ? allRange : active;
  update();
}

function deckUI(s) {
  const { stage, values, variant, detective } = s,
    w = r.work;
  const chart = chartHTML(values, variant);
  const index = w.slide ?? (stage ? 1 : 0);
  const finding = wsField(
    "finding",
    "Main finding",
    "",
    "placeholder='Click to add a finding' maxlength='125'",
  );
  const controls = `${officeTabs("Home", "Insert", "Slide Show")}
    <div class="wsRibbon">${wsButton("newSlide", icon("Plus", 16) + " New slide")}
    ${stage ? '<button id="insertChart">' + icon("Table2", 16) + " Insert chart</button>" : ""}
    ${wsButton("play", icon("Play", 15) + " Slide Show")}<span class="space"></span>${wsButton("saveDeck", icon("Save", 16) + " Save")}</div>`;
  if (stage === 2 && !w.editing) {
    return `<div class="presentation"><div class="slide present">${index ? chart + "<p>" + esc(w.finding) + "</p>" : "<h2>" + esc(w.title) + "</h2>"}</div></div>
    ${wsCommands('<button data-slide="0">‹ Previous</button>', "<span>Slide " + (index + 1) + " of 2</span>", '<button data-slide="1">Next ›</button>', wsButton("end", "End show", true))}`;
  }
  const options =
    '<option value="">Club</option>' +
    s.labels.map((n) => `<option>${n}</option>`).join("");
  const builder = `<div class="findingBuilder">${detective ? '<select id="oldLeader" aria-label="Leader before correction">' + options + "</select> led before. " : ""}<select id="winner" aria-label="Winning club">${options}</select> won with <input id="voteCount" type="number" min="0" max="999" aria-label="Vote count"> votes. <button id="buildFinding">Use sentence</button></div>`;
  const results = w.insertedChart
    ? chart + finding + builder
    : `<button id="insertFromFile">${icon("Table2", 18)} Insert chart from workbook</button>`;
  return `${controls}<div class="wsDeck"><div>${[0, 1]
    .slice(0, stage ? 2 : 1)
    .map(
      (i) =>
        `<button class="thumb" data-slide="${i}" aria-pressed="${index === i}"><b>${i + 1}</b><br>${i ? "Results" : esc(w.title || "Title")}</button>`,
    )
    .join("")}</div>
    <div class="slide">${index ? results : wsField("title", "Slide title", "", "placeholder='Click to add title' maxlength='45'")}</div></div>
    ${wsCommands(`<span>Slide ${index + 1} of ${stage ? 2 : 1}</span><span class="space"></span>`, stage === 2 ? wsButton("saveDeck", "Save presentation", true) : stage ? wsButton("play", "Present slides", true) : wsButton("newSlide", "Add a slide", true))}`;
}
function bindDeck(box, s, submit) {
  const w = r.work;
  const repaint = () => workshopOpen(s);
  for (const b of box.querySelectorAll("[data-slide]"))
    b.onclick = () => {
      w.slide = Number(b.dataset.slide);
      if (s.stage === 2 && !w.editing && !w.slide) w.reviewedTitle = true;
      repaint();
    };
  for (const b of box.querySelectorAll("#insertFromFile,#insertChart"))
    b.onclick = () => {
      filePicker("insert", "docs", (f) => {
        if (f.name !== s.book || !f.lessonDoc || !f.content?.chart)
          return correction(
            "Choose your workbook",
            "The saved chart is in " + s.book + " in Documents.",
          );
        w.insertedChart = true;
        w.slide = 1;
        repaint();
        save();
      });
    };
  for (const b of box.querySelectorAll("[data-do]")) {
    b.onclick = () => {
      const action = b.dataset.do;
      if (action === "end") {
        w.editing = true;
        w.slide = 1;
        repaint();
        save();
        return;
      }
      if (action === "newSlide" && s.stage) {
        w.slide = 1;
        repaint();
        return;
      }
      if (action === "play" && s.stage === 2) {
        w.editing = false;
        w.reviewedTitle = true;
        w.slide = 0;
        repaint();
        return;
      }
      if (action === "saveDeck" && s.stage < 2) {
        save();
        return success("Draft saved · " + s.deck);
      }
      submit(action);
    };
  }
}
function saveMailAttachment(f) {
  r.work.attach = f?.name || "";
  r.work.attachId = f?.id;
  workshopOpen(current());
  save();
}
function schoolKeys(e) {
  const step = current();
  if (
    !step?.app ||
    !$("#pcLayer").hidden ||
    demo ||
    dialog.open ||
    $("main").hidden
  )
    return;
  const ctrl = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();
  const press = (button) => {
    if (!button) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    button.click();
  };
  if (
    isSchoolWeb(step) &&
    pc.active === "browser" &&
    $("#browser .schoolWeb") &&
    (k === "f5" || (ctrl && k === "r"))
  )
    return press($("#browser [title=Refresh]"));
  if (pc.active !== "studio") return;
  if (step.app === "email" && ctrl && k === "s") return press($("#saveDraft"));
  if (step.app === "email" && ctrl && k === "enter")
    return press($('#studio [data-do="send"]'));
  if (step.app !== "slides") return;
  if (ctrl && k === "s") return press($('#studio [data-do="saveDeck"]'));
  if (ctrl && k === "m") return press($('#studio [data-do="newSlide"]'));
  if (k === "f5") return press($('#studio [data-do="play"]'));
  if (!$("#studio .presentation")) return;
  if (k === "escape") return press($('#studio [data-do="end"]'));
  if (["arrowleft", "arrowup", "pageup"].includes(k))
    return press($('#studio [data-slide="0"]'));
  if (["arrowright", "arrowdown", "pagedown", " "].includes(k))
    return press($('#studio [data-slide="1"]'));
}
window.addEventListener("keydown", schoolKeys, true);

// Accept a short, checkable finding. The sentence builder is an accessible
// alternative for students who know the result but phrase it differently.
const countWords = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
];
function correctFinding(text, winner, n, previous = "") {
  const statement = studyText(text)
    .replace(/[.!]+$/, "")
    .replace(/\s+/g, " ");
  const count = "(?:" + n + "|" + countWords[n] + ")";
  const change = previous
    ? previous + " (?:led|was first|was winning)(?: before)?[.,] (?:now )?"
    : "";
  const fact =
    winner +
    " (?:won|wins|(?:is|was) (?:the )?(?:winner|most popular(?: club)?|first)) (?:with |on |at )?" +
    count +
    "(?: votes?)?";
  return new RegExp(
    "^" +
      change +
      "(?:" +
      fact +
      "|" +
      winner +
      " (?:had|got|received) (?:the )?most votes (?:with |at )?" +
      count +
      "|" +
      winner +
      " ?[-:,] ?" +
      count +
      " votes?)$",
    "i",
  ).test(statement);
}
function emailProblem(w, s) {
  if (studyText(w.to) !== s.address)
    return "Check the To address, including everything after @.";
  if (studyText(w.subject) !== studyText(s.subject))
    return "The subject line needs to match the task.";
  if (
    !/^(hello|dear|hi|hey|g[’']?day|greetings|good (morning|afternoon|evening)|morning|afternoon|evening)\b/i.test(
      studyText(w.body),
    )
  )
    return "Start with a greeting such as Hello or Good evening.";
  const words = studyText(w.body).match(/[a-z]+/g) || [];
  const topic = s.integrated
    ? /\b(slides?|presentation|powerpoint|results?|clubs?|survey|activities|choices)\b/i
    : /\b(report|draft|project|update|notes?|assignment|research|homework)\b/i;
  if (
    words.length < 6 ||
    new Set(words.filter((x) => x.length > 1)).size < 5 ||
    !topic.test(w.body) ||
    !/\b(attach(?:ed|ment|ing|ments)?|find|here|sent|sending|sharing|share|enclosed|included|review|read|see|check|please|submitting|submit)\b/i.test(
      w.body,
    ) ||
    !/\b(for|so|because|review|read|check|mark|see|feedback|please (?:look|consider|use)|to (?:show|explain|share|submit|help)|submitting)\b/i.test(
      w.body,
    )
  )
    return (
      "Use at least six words. Mention your " +
      (s.integrated ? "presentation" : "report") +
      " and why you’re sending it."
    );
  const f = file(w.attachId);
  if (
    !f?.lessonDoc ||
    f.name !== s.filename ||
    w.attach !== f.name ||
    f.p !== s.place
  )
    return (
      "Check the attachment. " +
      (f ? "You attached " + f.name + ". " : "") +
      "Look in " +
      name(s.place) +
      " for " +
      s.filename +
      "."
    );
  return "";
}
function workshopProblem(s) {
  const w = r.work;
  if (s.app === "excel") {
    const wrong = s.cells.find((c, j) => Number(w[c]) !== s.values[j]);
    if (wrong)
      return (
        wrong + " differs from the survey notes. Check the number in that row."
      );
    if (!isVoteFormula(w[s.total], s.cells))
      return "Use a formula that includes each of the three votes once. Start with =.";
    return "Select the names and votes, then insert a bar chart before saving.";
  }
  if (s.app === "slides") {
    if (studyText(w.title) !== studyText(s.slideTitle))
      return "Check the title on slide 1.";
    if (s.stage && !w.insertedChart)
      return "Insert your saved Excel chart on slide 2 first.";
    if (s.stage === 2 && !w.reviewedTitle)
      return "The title slide still needs a check. Start Slide Show and use the arrows to review both slides.";
    if (!s.stage) return "Add a second slide before you start the slide show.";
    return "Check the longest bar and its value. Use the sentence builder below the chart for the format.";
  }
  if (s.app === "email") return emailProblem(w, s);
  if (s.app === "share")
    return w.recipient === s.school
      ? "That permission changes what the recipient can do. Check whether they can edit."
      : "Check who can access the link. Limit it to the named person or group.";
  return (
    {
      safety:
        "A sign-in code can unlock your account just like a password. Keep both private.",
      phishing:
        "Look closely at the sender’s domain and the pressure to act quickly. The link could steal a sign-in.",
      research:
        s.answer === "cite"
          ? "Check the publisher and the complete four-digit year."
          : "Look for the subject, who wrote it and whether there is evidence.",
      privacy:
        "Check for personal details, unsupported claims and whether AI help is declared.",
      offline: "Check the connection before changing Windows or any files.",
      verify:
        "Describe the problem, checks you tried and what you need. Never include a password.",
      cloud: "Check the symbol beside the filename. Is the copy still syncing?",
    }[s.app] || "Look at the task again."
  );
}
function workshopAdvice(s) {
  const w = r.work;
  const cue = (target, text) => ({ target, text });
  if (pc.picker && ["mail", "insert"].includes(pc.picker.kind)) {
    const mail = pc.picker.kind === "mail",
      p = mail ? s.place : "docs",
      label = mail ? s.filename : s.book;
    const doc = r.files.find(
      (f) => f.name === label && f.p === p && f.lessonDoc,
    );
    if (pc.picker.place !== p)
      return cue("#pick-" + p, "Choose " + name(p) + " on the left.");
    if (!doc || !$('[data-upload="' + doc.id + '"]'))
      return cue("#pickSearch", "Clear the search to see your saved file.");
    return pc.picker.selected === doc.id
      ? cue("#confirmOpen", "Choose Open to use your file.")
      : cue(
          '[data-upload="' + doc.id + '"]',
          "Choose " + label + " and click Open.",
        );
  }
  if (s.app === "excel") {
    const incorrect = s.cells.find((c, j) => Number(w[c]) !== s.values[j]);
    if (incorrect)
      return cue(
        "#ws-" + incorrect,
        "Look at " +
          incorrect +
          " (column B, row " +
          incorrect.slice(1) +
          "). Compare that vote with the survey notes.",
      );
    if (s.stage && !isVoteFormula(w[s.total], s.cells))
      return cue(
        "#ws-" + s.total,
        "Use " + s.formula + " in " + s.total + " or choose AutoSum.",
      );
    if (s.stage === 2 && !w.chart)
      return w.range
        ? cue(
            '[data-do="chart"]',
            "Insert a bar chart of the selected names and votes.",
          )
        : cue(
            "#selectRange",
            "Drag across the names and votes or choose Select data. Leave out Total.",
          );
  }
  if (s.app === "slides") {
    if (s.stage === 2 && !w.reviewedTitle)
      return w.editing
        ? cue(
            '[data-do="play"]',
            "Start Slide Show to review your title and results before saving.",
          )
        : cue(
            '[data-slide="0"]',
            "Use the left arrow to check the title slide. Then return to your results.",
          );
    if (s.stage === 2 && !w.editing)
      return cue(
        '[data-do="end"]',
        "Use the arrow keys to review the slides. Press Esc or End show to return and save.",
      );
    if (studyText(w.title) !== studyText(s.slideTitle))
      return $("#ws-title")
        ? cue("#ws-title", "Type " + s.slideTitle + " in the title box.")
        : cue('[data-slide="0"]', "Open slide 1 to check the title.");
    if (s.stage && !$("#ws-finding") && !$("#insertFromFile"))
      return cue(
        '[data-slide="1"]',
        "Click the second thumbnail to review the result.",
      );
    if ($("#insertFromFile"))
      return cue(
        "#insertFromFile",
        "Insert your chart from " + s.book + " in Documents.",
      );
  }
  if (s.app === "email") {
    const problem = emailProblem(w, s);
    if (problem)
      return cue(
        problem.includes("address")
          ? "#ws-to"
          : problem.includes("subject")
            ? "#ws-subject"
            : problem.includes("attachment")
              ? "#mailAttach"
              : "#ws-body",
        problem +
          " " +
          (problem.includes("six")
            ? "Try “Hello team, please review my attached " +
              (s.integrated ? "presentation" : "report") +
              ".”"
            : ""),
      );
  }
  if (
    s.app === "share" &&
    w.recipient === s.school &&
    w.permission !== s.permission
  )
    return cue(
      "#ws-permission",
      "You have the right recipient. Set access to " + s.permission + ".",
    );
  if (s.valid(w) && s.inputs.length)
    return cue(
      '[data-do="' + s.answer + '"]',
      "Your entries are ready. Choose " +
        ($('[data-do="' + s.answer + '"]')?.innerText || "Save") +
        ".",
    );
  return cue(
    s.inputs.find((k) => !w[k])
      ? "#ws-" + s.inputs.find((k) => !w[k])
      : resolve(s.focus),
    s.tip,
  );
}

function officeTabs(home, ...extra) {
  return (
    '<div class="officeTabs">' +
    ["File", home, ...extra]
      .map(
        (label) =>
          '<button type="button" data-tab="' +
          label +
          '" aria-pressed="' +
          (label === home) +
          '" ' +
          (label === "Insert" ? 'id="insertTab"' : "") +
          ">" +
          label +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function bindRibbon(box, s) {
  const ribbon = box.querySelector(".wsRibbon");
  const tabs = box.querySelectorAll(".officeTabs button");
  const controls = [...ribbon.querySelectorAll("button")];
  const info = document.createElement("small");
  const filename =
    s.app === "email"
      ? "Outlook draft · Practice PC"
      : "Documents  ›  " + (s.app === "excel" ? s.book : s.deck);
  ribbon.append(info);
  const commands = {
    File: ["save", "saveDeck", "saveDraft"],
    Insert: ["selectRange", "chart", "newSlide", "insertChart", "mailAttach"],
    Formulas: ["sum"],
    Data: ["selectRange", "chart"],
    "Slide Show": ["play"],
  };
  if (s.app === "email") {
    const draft = document.createElement("button");
    draft.id = "saveDraft";
    draft.hidden = true;
    draft.textContent = "Save draft";
    draft.onclick = () => {
      save();
      success("Draft saved on your practice PC");
    };
    ribbon.prepend(draft);
    controls.push(draft);
  }
  for (const tab of tabs) {
    tab.onclick = () => {
      for (const other of tabs)
        other.setAttribute("aria-pressed", String(other === tab));
      const label = tab.dataset.tab;
      for (const el of controls) {
        const id = el.dataset.do || el.id;
        el.hidden = commands[label]
          ? !commands[label].includes(id)
          : id === "saveDraft";
      }
      info.textContent =
        label === "File"
          ? filename
          : label === "Formulas"
            ? "Add values with SUM"
            : label === "Slide Show"
              ? "Review slides with the arrow keys"
              : "";
      const shortcut = ribbon.querySelector("small");
      if (shortcut !== info) shortcut.hidden = label !== "Message";
    };
  }
}
