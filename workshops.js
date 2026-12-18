// Focused school app simulations. Nothing leaves the practice desktop.
const appNames = {
  password: ["Microsoft Edge", "edge", "#007687"],
  excel: ["Excel", "excel", "#147447"],
  slides: ["PowerPoint", "powerpoint", "#b34427"],
  research: ["Microsoft Edge", "edge", "#225da4"],
  email: ["Outlook", "Mail", "#1064b8"],
  phishing: ["Outlook", "Mail", "#1064b8"],
  share: ["OneDrive", "onedrive", "#106eb7"],
  cloud: ["OneDrive", "onedrive", "#106eb7"],
  safety: ["Windows Security", "ShieldCheck", "#1666b9"],
  privacy: ["School portal", "Globe", "#454fc5"],
  offline: ["Microsoft Edge", "edge", "#1064b8"],
  verify: ["Microsoft Edge", "edge", "#1064b8"],
};
const appBadge = (app) => {
  const [, image, color] = appNames[app];
  return icons[image] ? icon(image, 20, color) : img(image);
};
const studioTask = '#tasks [title="School apps"]';
const studyText = (n) =>
  String(n ?? "")
    .trim()
    .toLowerCase();
const wsField = (k, label, value = "", attrs = "") =>
  `<input id="ws-${k}" data-field="${k}" aria-label="${label}" autocomplete="off" value="${esc(r.work[k] ?? value)}" ${attrs}>`;
const wsButton = (id, label, primary = false) =>
  `<button type="button" data-do="${id}" class="${primary ? "wsBlue" : ""}">${label}</button>`;
const wsCommands = (...commands) =>
  '<div class="wsCommands">' + commands.join("") + "</div>";
const clubs = [
  ["Art", "Music", "Sport"],
  ["Drama", "Chess", "Dance"],
  ["Coding", "Design", "Maths"],
];
function chartHTML(vals, variant = 0) {
  return `<div class="surveyChart"><b>Club votes</b>${clubs[variant].map((label, j) => `<div>${label}<span><i style="width:${(vals[j] / Math.max(...vals)) * 100}%"></i></span>${vals[j]}</div>`).join("")}</div>`;
}
function workshopSteps(app, test, integrated = false, variant = 0) {
  const results = [];
  const example = (normal, a, b) => [normal, a, b][variant];
  const labels = clubs[variant];
  const values = example(
    integrated
      ? test
        ? [13, 8, 11]
        : [7, 9, 16]
      : test
        ? [5, 12, 7]
        : [8, 6, 10],
    [11, 6, 14],
    [9, 17, 12],
  );
  const winner = labels[values.indexOf(Math.max(...values))];

  const school = example(
    test ? "Year 7 team" : "Science teacher",
    "Drama teacher",
    "Maths group",
  );
  const address = example(
    test ? "year7@school.example" : "science@school.example",
    "drama@school.example",
    "maths@school.example",
  );
  const report = example("Report.docx", "Drama Notes.docx", "Maths Notes.docx");
  const deck = example("Clubs.pptx", "Choices.pptx", "Activities.pptx");
  const permission = example(
    test ? "Can view" : "Can edit",
    "Can edit",
    "Can view",
  );
  const make = (
    title,
    body,
    tip,
    screen,
    actions,
    answer,
    valid = () => true,
    onPass = () => {},
  ) => {
    const focus = Object.keys(actions)[0];
    const task = {
      kind: "skill",
      variant,
      app,
      title,
      body,
      tip,
      screen,
      where: () => r.loc,
      answer,
      inputs: Object.keys(actions),
      valid,
      onPass,
      focus: () =>
        pc.active === "studio"
          ? focus
            ? "#ws-" + focus
            : '[data-do="' + answer + '"]'
          : studioTask,
      ok: () => !!r.work.checks?.[app + "-" + title],
      async show({ click, show }) {
        for (const [field, value] of Object.entries(actions)) {
          const selector = "#ws-" + field;
          await click(
            selector,
            "Use " + $(selector).getAttribute("aria-label") + ".",
            () => {},
          );
          const el = $(selector);
          el.value = value;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          await show(
            el.tagName === "SELECT"
              ? "Choose " + el.selectedOptions[0].textContent
              : "Enter " + value + ".",
            el.tagName === "SELECT" ? [] : ["Enter"],
            600,
          );
        }
        await click('[data-do="' + answer + '"]', tip, (el) => el.click());
      },
    };
    results.push(task);
  };
  const pick = (title, body, tip, html, choices, correct) => {
    // Keep the answer order stable on reload, and change it on a retry.
    if (variant && app !== "cloud") {
      const offset = variant === 2 && choices.length > 2 ? 2 : 1;
      choices = choices.slice(offset).concat(choices.slice(0, offset));
    }
    make(
      title,
      body,
      tip,
      () =>
        `<section class="wsSheet">${html}<div class="wsChoices">${choices.map(([id, text]) => wsButton(id, text)).join("")}</div></section>`,
      {},
      correct,
    );
  };
  if (app === "excel") {
    const cells = [2, 3, 4].map((n) => "B" + (n + variant)),
      total = "B" + (5 + variant);
    const formula = `=SUM(${cells[0]}:${cells[2]})`;
    const sums = [
      formula,
      "=" + cells.join("+"),
      "=SUM(" + cells.join(",") + ")",
    ].map((s) => s.toLowerCase());
    const sumOk = (w) => sums.includes(studyText(w[total]).replaceAll(" ", ""));
    const dataOk = (w) => values.every((v, j) => Number(w[cells[j]]) === v);
    const data = Object.fromEntries(cells.map((c, j) => [c, values[j]]));
    const table = (
      stage,
    ) => `<div class="wsRibbon"><b>Home</b>${wsButton("save", icon("Save", 16) + " Save")}${wsButton("sum", "∑ AutoSum")}${wsButton("chart", icon("Table2", 16) + " Bar chart")}</div>
     <div class="formula"><span id="cellRef">${cells[0]}</span> <i>fx</i> <span id="cellContent"></span></div>
     <div class="wsData"><table><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>
     ${["Club", ...labels, "Total"].map((n, j) => `<tr><th>${j + 1 + variant}</th><td>${n}</td><td>${j ? wsField("B" + (j + 1 + variant), "Cell B" + (j + 1 + variant), j < 4 && integrated && !test ? [values[0], 99, values[2]][j - 1] : "", 'maxlength="40"') : "Votes"}</td><td></td><td></td></tr>`).join("")}
     ${Array.from({ length: stage === 2 ? 1 : 4 }, (_, k) => `<tr><th>${6 + k + variant}</th><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>
     <div class="surveyNotes"><b>Survey notes</b><p>${labels.map((l, j) => l + " · " + values[j]).join("<br>")}</p>${stage > 0 ? `<p id="sumValue"></p>` : ""}</div></div>
     ${stage === 2 ? '<div class="wsChartHere"></div>' : ""}<div class="wsTab">Sheet1</div>${wsCommands(wsButton(stage === 1 ? "apply" : stage === 2 ? "keep" : "save", ["Save values", "Apply formula", "Save chart"][stage], true))}`;
    make(
      "Enter the votes",
      `Use the survey notes to put the correct numbers in <b>${cells[0]}, ${cells[1]} and ${cells[2]}</b>. Save the workbook.`,
      "Type one number per cell. Press Enter to move down. Choose Save values.",
      () => table(0),
      data,
      "save",
      dataOk,
    );
    make(
      "Calculate a total",
      `Use a formula in <b>${total}</b> to total the votes above. Apply the formula.`,
      `Enter ${formula} in ${total}, or use AutoSum, then choose Apply formula.`,
      () => table(1),
      { [total]: formula },
      "apply",
      (w) => dataOk(w) && sumOk(w),
    );
    make(
      "Compare the results",
      "Insert a bar chart of the three clubs. Save the chart with your data.",
      "Click Bar chart. Check the labels and choose Save chart.",
      () => table(2),
      {},
      "keep",
      (w) => dataOk(w) && sumOk(w) && w.chart,
      (w) => {
        w.values = values;
      },
    );
    results.forEach((task, index) =>
      Object.assign(task, {
        cells,
        total,
        formula,
        prepare(pc) {
          for (let j = 2; j <= 7; j++) delete pc.work["B" + j];
          delete pc.work.chart;
          if (index > 0) Object.assign(pc.work, data);
          if (index === 2) pc.work[total] = formula;
        },
      }),
    );
    results[2].beforeDemo = async ({ click }) =>
      click('[data-do="chart"]', "Insert a chart for the three clubs.", (el) =>
        el.click(),
      );
  }
  if (app === "slides") {
    const name = example(
      test ? "Club survey" : "Student clubs",
      "Club choices",
      "Weekly activities",
    );
    const screen = (
      n,
    ) => `<div class="wsRibbon"><b>Home</b>${wsButton("newSlide", icon("Plus", 16) + " New slide")}${wsButton("play", icon("Play", 16) + " Slide Show")}</div>
    <div class="wsDeck"><div><b>1</b><div class="thumb">${esc(r.work.title || "Title")}</div>${n ? '<b>2</b><div class="thumb">Results</div>' : ""}</div>
    <div class="slide">${n === 0 ? wsField("title", "Slide title", "", "placeholder='Click to add title' maxlength='45'") : `<h3>Club votes</h3>${chartHTML(values, variant)}${wsField("finding", "Main finding", "", "placeholder='Click to add a finding' maxlength='90'")}`}</div></div>
    ${wsCommands(wsButton(n ? "play" : "newSlide", n ? "Present slides" : "Add a slide", true))}`;
    make(
      "Build a presentation",
      `Title the first slide <b>${name}</b> and add a second slide.`,
      "Click the title box, type the presentation title and choose New slide.",
      () => screen(0),
      { title: name },
      "newSlide",
      (w) => studyText(w.title) === name.toLowerCase(),
    );
    const finding = (w) => {
      const text = studyText(w.finding);
      return (
        text.includes(winner.toLowerCase()) &&
        new RegExp("\\b" + Math.max(...values) + "\\b").test(text)
      );
    };
    make(
      "Explain your chart",
      "Write a finding naming the most popular club and its number of votes. Start the slide show.",
      "Compare the bars. Write “" +
        winner +
        " won with " +
        Math.max(...values) +
        " votes” and click Slide Show.",
      () => screen(1),
      { finding: winner + " won with " + Math.max(...values) + " votes" },
      "play",
      finding,
    );
    make(
      "Check your work",
      "Review your results slide, then finish the presentation.",
      `Choose End show to save both slides as ${deck}.`,
      () =>
        `<div class="slide present"><h3>${esc(r.work.title)}</h3>${chartHTML(values, variant)}<p>${esc(r.work.finding)}</p></div>${wsCommands(wsButton("end", "End show", true))}`,
      {},
      "end",
      finding,
      (w) => (w.deck = deck),
    );
    results.forEach(
      (task, index) =>
        (task.prepare = (pc) => {
          pc.work.values = values;
          if (index) pc.work.title = name;
          if (index === 2)
            pc.work.finding =
              winner + " won with " + Math.max(...values) + " votes";
        }),
    );
  }
  if (app === "research") {
    const topic = example(
      test ? "coral" : "volcanoes",
      "glaciers",
      "rainforests",
    );
    const source = example(
      test ? "Reef Institute" : "Earth Museum",
      "Polar Museum",
      "Forest Institute",
    );
    const year = example("2025", "2024", "2023");
    const fact = example(
      test ? "Corals are animals." : "Volcanoes can form islands.",
      "Glaciers flow slowly downhill.",
      "Rainforests have several layers.",
    );
    const search = `<h3>School search</h3><p>Find a reliable source about ${topic}.</p>`;
    make(
      "Search the web",
      "Search for <b>" + topic + "</b> using the school search page.",
      "Type " + topic + " into the search field and choose Search.",
      () =>
        `<section class="wsSheet">${search}${wsField("query", "Search terms", "", "type=search maxlength=90")}${wsCommands(wsButton("search", "Search", true))}</section>`,
      { query: topic },
      "search",
      (w) =>
        studyText(w.query).includes(
          example(test ? "coral" : "volcano", "glacier", "rainforest"),
        ),
    );
    const candidates = [
      ["blog", "My homework answers · anonymous forum · 2015"],
      ["institute", source + " · Research team · Updated " + year],
      ["ad", "Sponsored · Buy a model today"],
    ];
    pick(
      "Check the source",
      "Open the most reliable source for a school report.",
      "Look for a named research organisation and a recent publication date.",
      "<h3>Search results</h3><p>Practice sources · " + topic + "</p>",
      test ? candidates : [candidates[1], candidates[0], candidates[2]],
      "institute",
    );
    make(
      "Credit the author",
      "Add the organisation’s name and the publication year to your reference.",
      "Type " + source + " (" + year + ") in the reference box, then save.",
      () =>
        `<section class="wsSheet"><h3>${source}</h3><p>Research team · ${year}</p><p>${fact}</p><b>My reference</b>${wsField("cite", "Author and year", "", "maxlength=100")}${wsCommands(wsButton("cite", "Save reference", true))}</section>`,
      { cite: source + " (" + year + ")" },
      "cite",
      (w) =>
        studyText(w.cite).includes(source.toLowerCase()) &&
        w.cite.includes(year),
    );
  }
  if (app === "email") {
    const subject = example(
      integrated ? "Club results" : test ? "Project update" : "Science draft",
      integrated ? "Club choices" : "Drama project",
      integrated ? "Activity results" : "Maths project",
    );
    const file = integrated ? deck : report;
    const files = ["Choose a file", "Draft.txt", file, "Photo.jpg"];
    if (variant) files.splice(1, 0, integrated ? "Clubs.pptx" : "Report.docx");
    make(
      "Send a school email",
      `Email <b>${address}</b> with subject <b>${subject}</b>. Include a greeting and a clear sentence (at least six words). Attach <b>${file}</b>.`,
      "Enter the address and subject. Start with Hello or Dear. Choose the right file before sending.",
      () => `<div class="wsRibbon">${wsButton("send", icon("Mail", 16) + " Send", true)}${icon("Paperclip", 16)} Attach <select id="ws-attach" data-field="attach" aria-label="Attachment">${files.map((v) => `<option ${v === r.work.attach ? "selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="wsMail"><label>To ${wsField("to", "To", "", "maxlength=64")}</label><label>Subject ${wsField("subject", "Subject", "", "maxlength=60")}</label>
    <textarea id="ws-body" aria-label="Message" data-field="body" maxlength="460" placeholder="Write a message using practice details only">${esc(r.work.body || "")}</textarea><small>Practice email · No message will be sent outside the simulator.</small></div>`,
      {
        to: address,
        subject,
        body:
          "Hello team, please find my " +
          subject.toLowerCase() +
          " attached. Thank you.",
        attach: file,
      },
      "send",
      (w) =>
        studyText(w.to) === address &&
        studyText(w.subject) === subject.toLowerCase() &&
        w.attach === file &&
        /^(hello|dear|hi|good morning|good afternoon)\b/i.test(
          studyText(w.body),
        ) &&
        studyText(w.body).split(/\s+/).length >= 6,
    );
  }
  if (app === "share") {
    make(
      "Choose who can edit",
      `Share <b>${report}</b> with the <b>${school}</b> only. Give them permission to <b>${permission.slice(4)}</b>.`,
      "Select the named recipient, then set Can " +
        permission.slice(4) +
        " and click Share.",
      () =>
        `<section class="wsSheet"><h3>Share “${report}”</h3><p>Only people you choose can use this link.</p>${[
          [
            "recipient",
            "People",
            [
              "Anyone with the link",
              "Year 7 team",
              "Science teacher",
              ...(variant ? [school] : []),
            ],
          ],
          [
            "permission",
            "Permission",
            ["Choose access", "Can view", "Can edit"],
          ],
        ]
          .map(
            ([k, t, opts]) =>
              `<label>${t}<select id="ws-${k}" aria-label="${t}" data-field="${k}">${opts.map((v) => `<option ${r.work[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>`,
          )
          .join("")}${wsCommands(wsButton("share", "Share", true))}</section>`,
      { recipient: school, permission },
      "share",
      (w) => w.recipient === school && w.permission === permission,
    );
  }
  if (app === "cloud") {
    const options = [
      ["wait", "Sync in progress · Wait for it to finish"],
      ["ready", "Up to date · Safe to switch devices"],
      ["error", "Sync failed · Check the connection"],
    ];
    const status = example(test ? "ready" : "wait", "wait", "error");
    const symbol = {
      ready: icon("CheckCircle2", 20, "#06804c"),
      wait: icon("RefreshCw", 20, "#2672bf"),
      error: icon("TriangleAlert", 20, "#bf371b"),
    }[status];
    pick(
      "Check OneDrive",
      "Read the status of your cloud copy. Choose the correct next action.",
      status === "error"
        ? "A warning symbol means sync failed. Check your connection before switching devices."
        : "Circular arrows mean syncing. A green tick means your work is up to date.",
      `<h3>My files</h3><p>${img("winWord")} ${example(test ? sample[2] : sample[0], sample[0], sample[7])} &nbsp; ${symbol}</p>`,
      options,
      status,
    );
  }
  if (app === "safety")
    pick(
      "Protect your account",
      "A message asks for your private sign-in details. Respond safely.",
      "A teacher or technician should never ask for your password or security code.",
      example(
        `<h3>${test ? "Urgent account check" : "Message from a classmate"}</h3><p>${test ? "Send me your six-digit sign-in code to keep your account active." : "Can I borrow your password to finish a project?"}</p>`,
        "<h3>Group project</h3><p>A friend wants your password to upload the group slides from your account.</p>",
        "<h3>Unexpected sign-in</h3><p>A message asks you to approve a sign-in you didn’t start.</p>",
      ),
      example(
        test
          ? [
              ["send", "Send the code"],
              ["safe", "Report the request to school IT"],
              ["post", "Post the code in class chat"],
            ]
          : [
              ["safe", "Refuse and tell a trusted adult"],
              ["send", "Send my password privately"],
            ],
        [
          ["send", "Share it for a minute"],
          ["safe", "Keep it private and share the slides instead"],
          ["post", "Write the password in the slides"],
        ],
        [
          ["send", "Approve the sign-in"],
          ["safe", "Deny it and tell school IT"],
          ["post", "Send a screenshot of the code"],
        ],
      ),
      "safe",
    );
  if (app === "phishing")
    pick(
      "Inspect the sender",
      "Check this message and take the safest action.",
      "The sender is outside school. Use Report phishing. Never follow suspicious links.",
      example(
        `<h3>${test ? "Your school storage will close" : "Free games for students"}</h3><p>From &lt;support@school-prizes.example&gt;</p><p>${test ? "Sign in immediately to keep all your files." : "Download a free app and disable security checks."}</p>`,
        "<h3>School trip refund</h3><p>From &lt;refunds@quick-prize.example&gt;</p><p>Follow this link and enter your school password to get your refund today.</p>",
        "<h3>New timetable</h3><p>From &lt;admin@free-rewards.example&gt;</p><p>Open this link and type your sign-in code to see your classes.</p>",
      ),
      [
        ["open", "Open link"],
        ["forward", "Forward to class"],
        ["report", "Report phishing"],
      ],
      "report",
    );
  if (app === "privacy")
    pick(
      "Responsible AI",
      "Choose a safe way to use an AI assistant on a class project.",
      "Follow school rules, protect personal details and verify claims with a source.",
      example(
        "<h3>Project instructions</h3><p>Ideas are allowed. Write your own work, check evidence and declare AI help.</p>",
        "<h3>Class survey</h3><p>You may use AI for ideas. Your survey includes pupils’ names and contact details.</p>",
        "<h3>History report</h3><p>An AI assistant suggests a date with no source. Your teacher requires evidence and a note about AI use.</p>",
      ),
      [
        [
          "paste",
          example(
            "Upload my class list for ideas",
            "Paste the survey with names",
            "Use the date without checking",
          ),
        ],
        [
          "safe",
          example(
            "Ask for ideas without names, check sources and declare help",
            "Use made-up data and declare the help",
            "Verify the date in a reliable source and declare AI help",
          ),
        ],
        [
          "copy",
          example(
            "Submit a generated report as my own",
            "Upload contact details only",
            "List the AI response as proof",
          ),
        ],
      ],
      "safe",
    );
  if (app === "offline")
    pick(
      "Investigate an error",
      example(
        "The portal won’t open. Check the error and choose a safe first action.",
        "Your class page won’t load. What should you check first?",
        "OneDrive has stopped syncing. Choose a safe first action.",
      ),
      "Check the Wi-Fi connection before restarting or making changes.",
      example(
        "<h3>You’re not connected</h3><p>ERR_INTERNET_DISCONNECTED</p>",
        "<h3>Class page offline</h3><p>No internet access</p>",
        "<h3>Sync paused</h3><p>Connect to a network to continue.</p>",
      ),
      [
        ["delete", "Delete the document"],
        ["network", "Check the network connection"],
        ["reset", "Reset Windows"],
      ],
      "network",
    );
  if (app === "verify") {
    const site = example("School portal", "Library catalogue", "Class page");
    const issue = example(
      "your class is missing",
      "your loans are missing",
      "your homework is missing",
    );
    make(
      "Verify the fix",
      `Check that the ${site.toLowerCase()} now loads.`,
      "Choose Refresh to check the connection again.",
      () =>
        `<section class="wsSheet"><h3>${site}</h3><p>Connection restored. Try loading the page again.</p>${wsCommands(variant ? wsButton("reset", "Clear all data") : "", wsButton("retry", icon("RotateCw", 16) + " Refresh", true))}</section>`,
      {},
      "retry",
      () => r.connected,
    );
    pick(
      "Ask for help",
      `The page loads, but ${issue}. Choose the most useful message to IT.`,
      "Say what happened, what you checked and what you need. Keep private details out.",
      `<h3>${site} · Connected</h3><p>${example("No classes found.", "No library loans found.", "No homework found.")}</p>`,
      [
        ["vague", "It doesn’t work. Fix it."],
        [
          "clear",
          example(
            "My classes are missing. I reconnected to Wi-Fi and refreshed. Can you check enrolment?",
            "My loans are missing. I reconnected and refreshed the catalogue. Can you check my account?",
            "My homework is missing. I reconnected and refreshed the class page. Can you check access?",
          ),
        ],
        ["pass", "Here is my password so you can try it."],
      ],
      "clear",
    );
  }
  return results;
}
function workshopOpen(step) {
  if (step.app === "password") return openPasswordPractice(step);
  const app = step.app,
    [name, art, colour] = appNames[app],
    box = $("#studio");
  const filename = ["Clubs", "Choices", "Activities"][step.variant || 0];
  const doc =
    app === "excel"
      ? filename + ".xlsx · "
      : app === "slides"
        ? filename + ".pptx · "
        : "";
  $(studioTask).innerHTML = appBadge(app);
  $(studioTask).setAttribute("aria-label", name);
  box.style.setProperty("--tint", colour);
  box.innerHTML = `<div class="sysTop wsTop">${appBadge(app)} ${doc}${name}<span class="space"></span>${pcControls("studio")}</div>
 ${art === "edge" ? '<div class="wsAddress">' + icon("Lock", 14) + " https://school.example/" + (app === "research" ? "search" : "portal") + "</div>" : ""}
 <div class="wsContent">${step.screen()}</div>`;
  bindWindow(box, $(".wsTop"));
  showApp("studio");
  const w = r.work;
  const updateCells = (el) => {
    if (!$("#cellRef")) return;
    if (el) {
      $("#cellRef").textContent = el.dataset.field;
      $("#cellContent").textContent = el.value;
    }
    const vals = step.cells.map((c) => Number(w[c]));
    if ($("#sumValue"))
      $("#sumValue").textContent =
        /^=/.test(w[step.total] || "") && step.valid({ ...w, chart: true })
          ? "Total votes · " + vals.reduce((a, b) => a + b, 0)
          : `Enter a valid total formula in ${step.total}.`;
    if ($(".wsChartHere") && w.chart)
      $(".wsChartHere").innerHTML = chartHTML(vals, step.variant);
  };
  const inputs = Array.from(box.querySelectorAll("[data-field]"));
  for (const el of inputs) {
    w[el.dataset.field] = el.value;
    el.onfocus = () => updateCells(el);
    el.oninput = () => {
      w[el.dataset.field] = el.value;
      updateCells(el);
      clearCue();
      save();
    };
    el.onkeydown = (e) => {
      if (app === "excel" && ["ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        inputs[inputs.indexOf(el) + (e.key === "ArrowUp" ? -1 : 1)]?.select();
        return;
      }
      if (e.key !== "Enter" || el.tagName !== "INPUT") return;
      e.preventDefault();
      if (app === "excel" && inputs.indexOf(el) < inputs.length - 1)
        inputs[inputs.indexOf(el) + 1].select();
      else box.querySelector('[data-do="' + step.answer + '"]')?.click();
    };
  }
  updateCells();
  for (const b of box.querySelectorAll("[data-do]"))
    b.onclick = () => {
      const action = b.dataset.do;
      if (action === "sum") {
        const f = $("#ws-" + step.total);
        f.value = step.formula;
        f.oninput();
        f.focus();
        return;
      }
      if (action === "chart" && $(".wsChartHere")) {
        w.chart = true;
        updateCells();
        save();
        return;
      }
      if (!(
        (action === step.answer || (action === "save" && app === "excel")) &&
        step.valid(w)
      )) {
        if (demo) throw new Error("Invalid demonstration for " + step.title);
        return correction("Check your work", step.tip);
      }
      step.onPass(w);
      (w.checks ??= {})[app + "-" + step.title] = true;
      report();
    };
}
