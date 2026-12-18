// A checkpoint describes a goal, not a click sequence. Each alternate has
// its own starting PC so an individual task can be assessed out of order.
const multiCourses = {
  essentials: [
    "tab",
    "maximise",
    "restore",
    "resize",
    "new",
    "moveTab",
    "closeTab",
    "detach",
    "research",
    "notes",
    "pair",
    "divider",
    "transfer",
    "saveNotes",
  ],
  proficiency: [
    "lost",
    "switch",
    "cycle",
    "recover",
    "pin",
    "group",
    "compare",
    "plain",
  ],
  mastery: [
    "desktop",
    "return",
    "display",
    "three",
    "four",
    "groups",
    "history",
    "keyboard",
    "workspace",
  ],
};
function multiCourse(course) {
  return multiCourses[course].map((id) => multiStep(id));
}
const scenarios = [
  ["reef", "ocean", "forest", "river", "Library"],
  ["forest", "river", "space", "moon", "Atlas"],
  ["space", "moon", "reef", "ocean", "Classwork"],
];
function multiStep(id, v = 0) {
  const [a, b, c, d, extra] = scenarios[v],
    other = extra.toLowerCase() === "classwork" ? "plan" : extra.toLowerCase();
  const [target, , fact, , , subject] = web.pages[a],
    second = web.title(b),
    third = web.title(c);
  const alternateTopic = web.pages[c][5];
  const groupTitle = subject === alternateTopic ? "Astronomy" : subject;
  const secondGroup =
    subject === alternateTopic ? "Marine Science" : alternateTopic;
  const side = v === 1 ? "right" : "left",
    opposite = side === "left" ? "right" : "left";
  const noteName = target + " notes.docx";
  const keys = v === 1 ? "Previous tab" : "Next tab";
  const sourceTab = (key) => `#browser [data-page="${key}"] .webSelect`;
  const taskBar = (app) => `#tasks [title="${pcApps[app]}"]`;
  const tab = (key) => pc.tabs.find((t) => web.page(t) === key);
  const active = (app) => pc.active === app && !$("#" + app).hidden;
  const visible = (app) => !$("#" + app).hidden;
  const atSlot = (app, slot) =>
    visible(app) && $("#" + app).dataset.snap === slot;
  const paired = () => atSlot("browser", side) && atSlot("office", opposite);
  const hasFact = () => pc.word?.id === 80 && pc.word.text.trim() === fact;
  const named = (key, group) =>
    tab(key)?.group?.toLowerCase() === group.toLowerCase();
  const pick = (options) => options[v];
  const focusTab = sourceTab(a);
  const titleControl = v === 1 ? "office" : "browser";
  const app = titleControl === "office" ? "Word" : "Edge";
  const full = () => $("#" + titleControl).classList.contains("max");
  const pairTip = `Hover over Edge’s maximise button. Pick the ${side} half, then choose Word in Snap Assist. Or drag each title bar to its edge.`;
  const groupTip = `Right-click ${target} and choose Add tab to new group. Name it ${groupTitle}. Right-click ${second} and add it to that group.`;
  const picker = '#browser .control[title="Maximise"]';
  const actions = {
    tab: [
      "What’s a tab?",
      `Edge is an <b>app</b>. Its window holds several pages. Each page has a <b>tab</b> at the top. Switch to <b>${target}</b>.`,
      `Click the ${target} tab at the top of Edge.`,
      focusTab,
      () => web.currentPage("browser") === a && active("browser"),
    ],
    maximise: [
      "Fill the desktop",
      `Maximise the ${app} window so it fills your practice desktop.`,
      "Click the square at the top right, or double-click an empty part of the title bar.",
      `#${titleControl} [title="Maximise"]`,
      full,
    ],
    restore: [
      "Restore down",
      `Return ${app} to a smaller window. Keep the app open.`,
      "Choose the overlapping squares beside Close. The window will return to its previous size.",
      `#${titleControl} [title="Restore down"]`,
      () =>
        visible(titleControl) && !full() && !$("#" + titleControl).dataset.snap,
    ],
    resize: [
      "Make your own window size",
      `Make the ${app} window a little smaller by dragging an edge or corner.`,
      "Drag the bottom right corner towards the middle of the window, then release it.",
      `#${titleControl} [data-edge="se"]`,
      () =>
        pc.layout.resized === titleControl &&
        ($("#" + titleControl).offsetWidth < pc.layout.startW - 12 ||
          $("#" + titleControl).offsetHeight < pc.layout.startH - 12),
    ],
    new: [
      "Make room for another page",
      `Open a <b>new tab</b> in Edge. Keep ${target} open.`,
      "Click the + beside the tabs. A new tab opens in the same window.",
      "#browser .webPlus",
      () => !!tab("new") && !!tab(a),
    ],
    moveTab: [
      "Rearrange your tabs",
      `Move the <b>${target}</b> tab to the ${v === 1 ? "end" : "start"} of the row. Keep all three tabs open.`,
      "Hold the tab name, drag it along the row past the other tabs, then let go.",
      focusTab,
      () =>
        pc.tabs.length === 3 &&
        !!tab(b) &&
        !!tab(other) &&
        web.page(pc.tabs.at(v === 1 ? -1 : 0)) === a,
    ],
    closeTab: [
      "Close just one tab",
      `Close <b>${extra}</b>. Leave ${target} and ${second} open.`,
      "Choose the small × on that tab. The larger × closes the whole window.",
      `#browser [data-page="${other}"] .webClose`,
      () => !tab(other) && !!tab(a) && !!tab(b),
    ],
    detach: [
      "Turn a tab into a window",
      `Give <b>${target}</b> its own Edge window. Keep ${second} in the first one.`,
      "Drag the tab name down into the page. You can also right-click it and choose Move to new window.",
      focusTab,
      () =>
        !!tab(b) && web.currentPage("edgeOther") === a && visible("edgeOther"),
    ],
    research: [
      "Research and record",
      `You need a fact about <b>${target}</b>. Open Microsoft Edge from the taskbar to see the library article.`,
      "Click the blue and green swirl at the bottom. The school page will open.",
      taskBar("browser"),
      () => active("browser") && web.currentPage("browser") === a,
    ],
    notes: [
      "Open your notes",
      `Bring up <b>Word</b> from the taskbar. Your teacher has prepared ${noteName}. Keep Edge open.`,
      "Click the blue W on the taskbar. You can switch back to Edge later.",
      taskBar("office"),
      () => active("office") && pc.word?.id === 80 && !!tab(a),
    ],
    pair: [
      "Work side by side",
      `Snap <b>Edge on the ${side}</b> and <b>Word on the ${opposite}</b>. Both windows should fill the desktop together.`,
      pairTip,
      () =>
        $(".wmAssist [data-window=office]")
          ? ".wmAssist [data-window=office]"
          : active("browser")
            ? picker
            : taskBar("browser"),
      paired,
    ],
    divider: [
      "Give your notes more room",
      "Make <b>Word wider than Edge</b>. Keep both windows side by side.",
      `Drag the line between the windows towards the ${side} until Word has more room.`,
      "#wmDivider",
      () =>
        paired() && $("#office").offsetWidth > $("#browser").offsetWidth + 30,
    ],
    transfer: [
      "Collect a fact",
      `Copy the <b>key fact</b> from ${target} into your empty Word document.`,
      "Choose Copy fact or select the sentence and press Ctrl + C. Click the Word page, then press Ctrl + V.",
      () => (pc.text === fact ? "#observation" : "#browser .webCopy"),
      () => pc.layout.copied === fact && hasFact(),
    ],
    saveNotes: [
      "Keep your research",
      `Save the fact in <b>${noteName}</b>.`,
      "Click the small floppy disk at the top of Word, or use Ctrl + S.",
      "#saveDoc",
      () => !!pc.layout.saved && file(80)?.content?.trim() === fact,
    ],
    lost: [
      "Find a hidden window",
      `Your ${app} window is minimised. Bring it back without opening a new file.`,
      "A small line under an app on the taskbar means it’s running. Select its icon.",
      taskBar(titleControl),
      () => active(titleControl),
    ],
    switch: [
      "Switch apps",
      `Switch from ${app} to ${app === "Word" ? "Edge" : "Word"} without closing either app. Try the on-screen Alt + Tab keys.`,
      "Choose On-screen keys to try Alt + Tab, or click the other app on the taskbar.",
      taskBar(app === "Word" ? "browser" : "office"),
      () =>
        active(app === "Word" ? "browser" : "office") &&
        !!tab(a) &&
        pc.word?.id === 80,
    ],
    cycle: [
      "Switch tabs in one window",
      `Switch to <b>${target}</b> without closing any tabs. Try the on-screen ${keys === "Next tab" ? "Ctrl + Tab" : "Ctrl + Shift + Tab"}.`,
      "Use On-screen keys to move through tabs, or click the tab title.",
      focusTab,
      () => pc.tabs.length === 3 && web.currentPage("browser") === a,
    ],
    recover: [
      "Recover a closed tab",
      `You closed <b>${target}</b> by mistake. Reopen the closed tab.`,
      "Right-click a tab and choose Reopen closed tab, or use the on-screen Ctrl + Shift + T.",
      "#browser .webActions",
      () => pc.layout.reopened === a && !!tab(a),
    ],
    pin: [
      "Keep a useful page handy",
      `Pin <b>${target}</b> in Edge so it stays at the start of the tab row.`,
      "Right-click the tab and choose Pin tab. A pinned tab becomes a small icon.",
      focusTab,
      () => !!tab(a)?.pin,
    ],
    group: [
      "Group related tabs",
      `Put <b>${target}</b> and <b>${second}</b> in one tab group called <b>${groupTitle}</b>. Leave ${extra} out.`,
      groupTip,
      () => (named(a, groupTitle) ? sourceTab(b) : focusTab),
      () =>
        named(a, groupTitle) &&
        named(b, groupTitle) &&
        !!tab(other) &&
        !tab(other).group,
    ],
    compare: [
      "Compare two pages",
      `Show <b>${target}</b> and <b>${second}</b> side by side <b>inside one Edge window</b>.`,
      `Open ${target}, click the Split screen icon next to the address bar, then choose ${second}.`,
      "#browser .webSplit",
      () =>
        [web.currentPage("browser"), web.page(pc.tabs[pc.split])]
          .sort()
          .join() === [a, b].sort().join(),
    ],
    plain: [
      "Keep the document style",
      `Copy the <b>${target}</b> fact into Word as plain text. Keep the document’s formatting.`,
      "Choose Copy fact. In Word press Ctrl + Shift + V or right-click the page and choose Paste as plain text.",
      () => (pc.text === fact ? "#observation" : "#browser .webCopy"),
      () =>
        pc.layout.copied === fact &&
        hasFact() &&
        !/<(b|strong|span|font|i|em)\b/i.test(pc.word.rich),
    ],
    desktop: [
      "Another desktop",
      `Start a clean workspace for ${subject}. Create a new <b>virtual desktop</b>.`,
      "Choose Task view beside Search on the taskbar. Click New desktop.",
      '#tasks [title="Task view"]',
      () => pc.layout.desk === v + 1,
    ],
    return: [
      "Return to your work",
      `Switch to <b>Desktop ${v + 1}</b> to find your ${target} article.`,
      "Open Task view and click the numbered desktop at the bottom.",
      '#tasks [title="Task view"]',
      () => pc.layout.desk === v && visible("browser"),
    ],
    display: [
      "Two displays",
      `Move ${app} to <b>display ${v === 1 ? 1 : 2}</b>. The two numbered halves represent two monitors.`,
      `Drag the ${app} title bar across the middle, or use the on-screen Win + Shift + arrow keys.`,
      `#${titleControl} .sysTop .space`,
      () => atSlot(titleControl, v === 1 ? "left" : "right"),
    ],
    three: [
      "Arrange three windows",
      `Put ${app} on the left half. Put the other two windows in the top and bottom right corners.`,
      "Hover over maximise, pick the large left box in the three-window layout, then choose both suggested apps.",
      `#${titleControl} [title=Maximise]`,
      () =>
        atSlot(titleControl, "left") &&
        ["tr", "br"].every((s) =>
          ["win", "browser", "office"].some((k) => atSlot(k, s)),
        ),
    ],
    four: [
      "Use four corners",
      `Snap ${app} to the <b>${v === 1 ? "bottom left" : v === 2 ? "top right" : "top left"}</b> corner. Fill the other corners with the other three windows.`,
      "Choose a corner in the four-part Snap Layout, then pick a different window for each remaining space.",
      `#${titleControl} [title=Maximise]`,
      () =>
        atSlot(titleControl, pick(["tl", "bl", "tr"])) &&
        ["tl", "tr", "bl", "br"].every((s) =>
          ["win", "browser", "office", "notepad"].some((k) => atSlot(k, s)),
        ),
    ],
    groups: [
      "Separate two topics",
      `Keep the ${groupTitle} group. Create <b>${secondGroup}</b> for the <b>${third}</b> and <b>${web.title(d)}</b> tabs.`,
      "Right-click a tab to create another group. Add the matching tab to it.",
      sourceTab(c),
      () =>
        named(a, groupTitle) &&
        named(b, groupTitle) &&
        named(c, secondGroup) &&
        named(d, secondGroup),
    ],
    history: [
      "Use clipboard history",
      `Your last copy replaced a fact. Find the entry about <b>${target}</b> in clipboard history and paste it into Word.`,
      "Click the document. Use the on-screen Win + V, then choose the fact that matches the article.",
      "#observation",
      () => pc.layout.historyUsed && hasFact(),
    ],
    keyboard: [
      "Keyboard-only round",
      `Leave the mouse off the desktop. Switch to Edge with <b>Alt + Tab</b>, then reach <b>${target}</b> with <b>${keys === "Next tab" ? "Ctrl + Tab" : "Ctrl + Shift + Tab"}</b>. Use the on-screen keys below.`,
      "Use On-screen keys twice. First switch apps, then switch tabs.",
      "#multiKeys",
      () =>
        pc.layout.viaKeys.includes("Switch app") &&
        pc.layout.viaKeys.includes(keys) &&
        active("browser") &&
        web.currentPage("browser") === a,
    ],
    workspace: [
      "Set up for an assignment",
      `Choose a layout so you can read <b>${target}</b> in Edge and write in Word at once. Copy the key fact into Word, then save it.`,
      "Snap the windows side by side. Copy the fact, paste it on the Word page, then use Save.",
      () =>
        !visible("browser")
          ? taskBar("browser")
          : !visible("office")
            ? taskBar("office")
            : !pc.layout.copied
              ? "#browser .webCopy"
              : !hasFact()
                ? "#observation"
                : "#saveDoc",
      () =>
        visible("browser") &&
        visible("office") &&
        $("#office").offsetWidth + $("#browser").offsetWidth <=
          desk.clientWidth + 4 &&
        Math.min(
          $("#office").getBoundingClientRect().right,
          $("#browser").getBoundingClientRect().right,
        ) <=
          Math.max(
            $("#office").getBoundingClientRect().left,
            $("#browser").getBoundingClientRect().left,
          ) +
            4 &&
        pc.layout.copied === fact &&
        pc.layout.saved &&
        file(80)?.content?.trim() === fact,
    ],
  };
  const [title, objective, tip, focus, ok] = actions[id];
  const scene = {
    id,
    v,
    a,
    b,
    c,
    d,
    other,
    side,
    opposite,
    keys,
    titleControl,
    groupTitle,
    secondGroup,
    noteName,
    fact,
  };
  const shortcuts = {
    new: "New tab",
    closeTab: "Close tab",
    pair: side === "left" ? "Snap left" : "Snap right",
    switch: "Switch app",
    cycle: keys,
    recover: "Reopen closed tab",
    desktop: "New desktop",
    return: "Previous desktop",
    history: "Clipboard history",
    display: v === 1 ? "Move to left display" : "Move to right display",
    three: "Snap layouts",
    four: "Snap layouts",
    plain: "Paste as plain text",
  };
  return {
    kind: "skill",
    multi: id,
    source: a,
    title,
    objective,
    body: objective,
    tip,
    focus,
    where: () => r.loc,
    get keyGoal() {
      return id === "pair" && pc.active === "office"
        ? opposite === "left"
          ? "Snap left"
          : "Snap right"
        : id === "keyboard"
          ? pc.layout.viaKeys.includes("Switch app")
            ? keys
            : "Switch app"
          : shortcuts[id];
    },
    ok: () => !pc.layout.building && pc.layout.scene === id && ok(),
    setup: () => prepareMulti(scene),
    scene,
    async show(player) {
      prepareMulti(scene, true);
      await showMulti(scene, player);
    },
  };
}

// Leave a changed layout visible long enough to learn from it before
// a different exercise replaces the desktop. Recheck if the student edits it.
function showWorkspaceResult(step) {
  const captions = {
    new: "The new tab is in the same window.",
    detach: "You now have two separate Edge windows.",
    display: "The app is on the other display.",
    desktop: "A new desktop gives you a clean workspace.",
    return: "Your windows are still here.",
    pin: "A pinned page uses a small icon at the start.",
    group: "Your related tabs share a group.",
    groups: "Each topic has its own group.",
    compare: "Two pages, one Edge window.",
    three: "Three windows share the screen.",
    four: "Each window has its own corner.",
    recover: "Your closed tab is back.",
    history: "You pasted an earlier copy.",
    keyboard: "You switched both apps and tabs.",
  };
  const label = captions[step.multi];
  if (!label) return false;
  if (step.showing) return true;
  step.showing = true;
  $("#feedback").textContent = "✓ " + label;
  setTimeout(() => {
    step.showing = false;
    if (!activity || current() !== step || demo) return;
    if (step.ok()) advance();
    else $("#feedback").textContent = "";
  }, 1100);
  return true;
}
function multiFeedback(step, action) {
  const { id, a, b, c, d, other, side, groupTitle, secondGroup } = step.scene;
  const has = (key) => pc.tabs.some((tab) => web.page(tab) === key);
  const messages = {
    selected: ["tab", "cycle"].includes(id)
      ? "That’s another page. Look for the " + web.title(a) + " tab."
      : "",
    closed:
      id === "closeTab"
        ? "You still need that page. Reopen the closed tab, then close " +
          web.title(other) +
          "."
        : "That tab is closed. Reopen it from the tab menu or reset just this task.",
    reorder:
      id === "moveTab"
        ? "Keep holding the tab until it reaches the end named in the task."
        : id === "detach"
          ? "That moved the tab along the row. Drag it down into the page to make a window."
          : id === "pin"
            ? "Check which tab is now pinned. You can right-click to unpin it."
            : "",
    detach:
      id === "moveTab"
        ? "You made a new window. Drag back to the tab row or reset this task."
        : id === "detach"
          ? "Check which tab is in the new window. Reset this task to try again."
          : "",
    snap:
      id === "pair" &&
      ($("#browser").dataset.snap === step.scene.opposite ||
        $("#office").dataset.snap === side)
        ? "Swap the sides. Edge belongs on the " + side + "."
        : "",
    split:
      id === "compare"
        ? "Choose the two pages named in the task. Click Split screen again to start over."
        : "",
  };
  if (action === "grouped" && ["group", "groups"].includes(id)) {
    const label = id === "group" ? groupTitle : secondGroup;
    const wanted = id === "group" ? [a, b] : [c, d];
    const done = wanted.filter((key) =>
      pc.tabs.some(
        (t) =>
          web.page(t) === key && t.group?.toLowerCase() === label.toLowerCase(),
      ),
    );
    if (done.length === 1 && wanted.every(has)) {
      $("#feedback").textContent =
        "Now add " +
        web.title(wanted.find((key) => !done.includes(key))) +
        " to the same group.";
      return;
    }
    messages.grouped =
      "Check the group name and the two tabs. You can remove a tab from the group and try again.";
  }
  if (messages[action]) multiMessage(messages[action]);
}
function multiMessage(msg) {
  if (demo) return;
  $("#feedback").textContent = msg;
  tone(false);
  animateIn($("#feedback"), "shake");
}
function multiControls(s) {
  const keys = s.keyGoal;
  $("#lesson").insertAdjacentHTML(
    "beforeend",
    `<div class="multiTools">
 ${keys ? `<button id="multiKeys">${icon("Keyboard", 16)} On-screen keys</button>` : ""}
 <button id="multiRetry">${icon("RotateCcw", 15)} Reset task</button></div>
 ${keys ? '<small class="multiWarning">Use on-screen keys for shortcuts that could switch real apps or tabs.</small>' : ""}`,
  );
  $("#multiRetry").onclick = () => {
    clearCue();
    dismissPC(false);
    delete r.work.resume;
    s.setup();
    render();
    $("#feedback").textContent = "Task reset. Your other work is safe.";
  };
  if (keys)
    $("#multiKeys").onclick = () => {
      const index = practiceOptions().findIndex(
        ([action]) => action === s.keyGoal,
      );
      if (index < 0)
        return multiMessage(
          s.multi === "plain"
            ? "Click inside Word first."
            : "Bring the task window to the front first.",
        );
      practiceKeys(index);
    };
}
function prepareMulti(info, watch = false) {
  const {
    id,
    v,
    a,
    b,
    c,
    d,
    other,
    side,
    opposite,
    titleControl,
    groupTitle,
    noteName,
    fact,
  } = info;
  const resume =
    !watch && r.work.resume?.id === id && r.work.resume.v === v
      ? r.work.resume
      : null;
  const match = (...ids) => ids.includes(id);
  const carry =
    !watch &&
    !r.review?.total &&
    {
      restore: "maximise",
      resize: "restore",
      notes: "research",
      pair: "notes",
      divider: "pair",
      transfer: "divider",
      saveNotes: "transfer",
    }[id] === pc.layout.scene &&
    pc.layout.scene;
  if (!carry) {
    resetPC();
    resetWindows();
    win.hidden = true;
    win.dataset.closed = "yes";
    pc.stack = [];
    pc.active = null;
  }
  const l = pc.layout;
  l.building = true;
  l.scene = id;
  l.saved = false;
  if (match("notes", "research")) {
    if (!file(80)) r.files.push({ id: 80, p: "docs", content: "" });
    file(80).name = noteName;
  }
  const onEdge = (pages, index = 0) => {
    pc.tabs = pages.map(web.make);
    pc.index = index;
    renderEdge();
    showApp("browser");
  };
  const notes = () => {
    let f = file(80);
    if (!f) {
      f = { id: 80, name: noteName, p: "docs" };
      r.files.push(f);
    }
    Object.assign(f, { name: noteName, content: "", rich: "" });
    openWord(80, true);
  };
  const pair = () => {
    onEdge([a]);
    notes();
    l.ratio =
      id === "transfer" || id === "saveNotes"
        ? side === "left"
          ? 0.42
          : 0.58
        : 0.5;
    wm.place("browser", side);
    wm.place("office", opposite);
  };
  if (!carry) {
    if (match("tab", "cycle", "keyboard"))
      onEdge(v === 1 ? [a, b, other] : [b, a, other], v === 1 ? 1 : 0);
    if (match("maximise", "restore", "resize")) {
      if (titleControl === "office") notes();
      else onEdge([a, b]);
      if (id === "restore") wm.place(titleControl, "max");
    }
    if (id === "new") onEdge([a]);
    if (match("moveTab", "pin", "group", "compare"))
      onEdge(
        v === 1 ? [a, other, b] : [other, b, a],
        id === "compare" ? (v === 1 ? 0 : 2) : 1,
      );
    if (id === "closeTab") onEdge([a, other, b], 1);
    if (id === "detach") onEdge([a, b]);
    if (
      match(
        "notes",
        "pair",
        "workspace",
        "switch",
        "lost",
        "display",
        "three",
        "four",
      )
    ) {
      if (match("three", "four")) {
        win.hidden = false;
        win.dataset.closed = "no";
        raiseApp("win");
      }
      if (id === "four") {
        if (!file(81))
          r.files.push({
            id: 81,
            name: "Checklist.txt",
            p: "docs",
            content: "Research\nFirst draft\nReview",
          });
        openNote(81);
      }
      onEdge([a]);
      if (id !== "notes") {
        notes();
        raiseApp(titleControl);
        if (id === "lost") minimiseApp(titleControl);
        if (id === "display") {
          l.dual = true;
          wm.place(titleControl, v === 1 ? "right" : "left");
          minimiseApp(titleControl === "office" ? "browser" : "office");
        }
      }
    }
    if (match("divider", "transfer", "saveNotes", "plain", "history")) pair();
    if (id === "recover") {
      onEdge([b, other]);
      pc.closedTabs.push({ tab: web.make(a), index: 1 });
    }
    if (id === "groups") {
      onEdge([a, b, c, d], 2);
      pc.tabs.slice(0, 2).forEach((t) => (t.group = groupTitle));
      renderEdge();
    }
    if (id === "history") {
      l.clips = [web.pages[b][2], fact, web.pages[c][2]];
      if (v === 1) l.clips.reverse();
      if (v === 2) l.clips.push(l.clips.splice(1, 1)[0]);
      pc.text = l.clips[0];
      pc.ribbonCopy = true;
    }
    if (id === "keyboard") notes();
    if (match("desktop", "return")) {
      onEdge([a]);
      l.desks = Array.from({ length: v + 1 }, () => ({}));
      l.desk = v;
      if (id === "return") {
        l.desks[v].browser = true;
        l.desks.push({});
        l.desk++;
        minimiseApp("browser");
      }
    }
    if (match("transfer", "plain", "workspace", "history", "saveNotes")) {
      const value = id === "saveNotes" ? fact : resume?.text || "";
      if (value) {
        $("#observation").textContent = value;
        wordChanged();
      }
      if (resume?.copied) {
        pc.text = l.copied = fact;
        pc.ribbonCopy = true;
      }
      if (id === "workspace" && resume?.paired) {
        wm.place("browser", side);
        wm.place("office", opposite);
      }
    }
  }
  if (id === "resize") {
    const el = $("#" + titleControl);
    l.startW = el.offsetWidth;
    l.startH = el.offsetHeight;
  }
  if (id === "pair") raiseApp("browser");
  if (id === "divider" && (!$("#wmDivider") || Math.abs(l.ratio - 0.5) > 0.01))
    pair();
  if (match("group", "groups", "compare", "moveTab", "cycle"))
    wm.place("browser", "max");

  if (match("group", "groups") && resume?.groups) {
    for (const t of pc.tabs)
      t.group = String(resume.groups[web.page(t)] || "").slice(0, 22);
    renderEdge();
  }
  if (match("three", "four", "pair") && Array.isArray(resume?.slots)) {
    for (const [app, slot] of resume.slots.filter(Array.isArray))
      if (
        ["win", "browser", "office", "notepad"].includes(app) &&
        ["left", "right", "tl", "tr", "bl", "br"].includes(slot)
      )
        wm.place(app, slot);
  }
  if (id === "keyboard" && resume?.switched) {
    l.viaKeys = ["Switch app"];
    showApp("browser");
  }
  l.building = false;
  updateTasks();
}
function rememberMulti() {
  const s = current();
  if (
    !s?.multi ||
    demo ||
    pc?.layout?.building ||
    s.multi !== pc?.layout?.scene
  )
    return;
  const id = s.multi,
    slots = appWindows()
      .filter((el) => el.dataset.snap && !el.hidden)
      .map((el) => [el.id, el.dataset.snap]);
  r.work.resume = {
    id,
    v: r.variant || 0,
    copied: !!pc.layout.copied,
    paired: slots.length === 2,
    switched: pc.layout.viaKeys.includes("Switch app"),
    slots,
    groups: Object.fromEntries(
      pc.tabs.map((t) => [web.page(t), t.group || ""]),
    ),
    text: pc.word?.id === 80 ? pc.word.text : "",
  };
}

async function showMulti(info, { click, aim, drag, show, wait }) {
  const {
    id,
    v,
    a,
    b,
    c,
    d,
    other,
    side,
    opposite,
    keys,
    titleControl,
    groupTitle,
    secondGroup,
    fact,
  } = info;
  const tap = (sel, label) => click(sel, label, (el) => el.click());
  const tab = (k) => `#browser [data-page="${k}"] .webSelect`;
  const task = (k) => `#tasks [title="${pcApps[k]}"]`;
  async function shortcut(name) {
    const command = wm.commands().find(([s]) => s === name);
    await show(
      "Use the on-screen shortcut for " + name.toLowerCase() + ".",
      command[1],
      1500,
    );
    wm.invoke(command);
    await wait(460);
  }
  async function context(k, label) {
    await click(
      tab(k),
      "Right-click the " + web.title(k) + " tab.",
      (el) => {
        const box = el.getBoundingClientRect();
        el.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: box.left,
            clientY: box.bottom,
          }),
        );
      },
      "",
      "Right-click",
    );
    await tap(`#menu [title="${label}"]`, "Choose " + label + ".");
  }
  const position = async (app, slot, layout, others) => {
    const hover = await aim(
      `#${app} [title=Maximise]`,
      "Rest the pointer on the maximise button.",
    );
    wm.layoutsFor(app);
    await wait(660);
    hover.classList.remove("beacon");
    await tap(
      `[data-layout="${layout}"][data-slot="${slot}"]`,
      "Choose the highlighted part of the layout.",
    );
    for (const target of others)
      await tap(
        `#wmPopup [data-window="${target}"]`,
        "Fill the space with " + wm.appTitle(target) + ".",
      );
  };
  const transfer = async () => {
    await tap("#browser .webCopy", "Copy only the key fact.");
    await click("#observation", "Click the page in Word.", () => {});
    await show(
      id === "plain"
        ? "Paste without the original formatting."
        : "Paste the copied sentence.",
      id === "plain" ? ["Ctrl", "Shift", "V"] : ["Ctrl", "V"],
      1250,
    );
    web.paste();
  };
  switch (id) {
    case "tab":
      return tap(tab(a), "Select the tab by its title.");
    case "maximise":
      return tap(
        `#${titleControl} [title=Maximise]`,
        "The square fills the desktop.",
      );
    case "restore":
      return tap(
        `#${titleControl} [title="Restore down"]`,
        "The overlapping squares restore the window.",
      );
    case "resize":
      return drag(
        `#${titleControl} [data-edge=se]`,
        (el) => {
          const r = el.getBoundingClientRect();
          return [r.x - 86, r.y - 52];
        },
        "Drag the corner inwards to shrink the window.",
      );
    case "new":
      return tap("#browser .webPlus", "Add a tab in this window.");
    case "moveTab":
      return drag(
        tab(a),
        () => {
          const r = $("#browser .edgeStrip").getBoundingClientRect();
          return [v === 1 ? r.right - 4 : r.left + 3, r.y + 14];
        },
        "Drag the tab along the row and let go.",
      );
    case "closeTab":
      return tap(
        `#browser [data-page="${other}"] .webClose`,
        "Close the tab with its own ×.",
      );
    case "detach":
      return drag(
        tab(a),
        (el, d) => [d.left + d.width * 0.6, d.top + 185],
        "Drag down, away from the tab row. Release to make a new window.",
      );
    case "research":
      return tap(task("browser"), "Open Edge from the taskbar.");
    case "notes":
      return tap(task("office"), "Click the Word icon to open your notes.");
    case "pair":
      return position("browser", side, 0, ["office"]);
    case "divider":
      return drag(
        "#wmDivider",
        (el, d) => [
          d.left + d.width * (side === "left" ? 0.39 : 0.61),
          d.top + d.height * 0.45,
        ],
        "Drag the divider towards Edge.",
      );
    case "plain":
    case "transfer":
      return transfer();
    case "saveNotes":
      return tap("#saveDoc", "Save your work in the open document.");
    case "lost":
      return tap(task(titleControl), "Click the app with a line underneath.");
    case "switch":
      return shortcut("Switch app");
    case "cycle":
      return shortcut(keys);
    case "recover":
      return shortcut("Reopen closed tab");
    case "pin":
      return context(a, "Pin tab");
    case "group":
    case "groups": {
      const label = id === "group" ? groupTitle : secondGroup;
      await context(id === "group" ? a : c, "Add tab to new group");
      await click(
        "#groupName",
        "Type the group name.",
        (el) => (el.value = label),
      );
      await show("Name the group " + label + ".", [label], 850);
      await tap("#createGroup", "Create the group.");
      return context(id === "group" ? b : d, "Add to " + label);
    }
    case "compare":
      await tap("#browser .webSplit", "Split the current tab.");
      return tap(
        `#menu [title="${web.title(b)}"]`,
        "Choose the page to compare.",
      );
    case "desktop":
    case "return":
      await tap('#tasks [title="Task view"]', "Open Task view.");
      return tap(
        id === "desktop" ? "#wmNewDesk" : `#wmPopup [data-desktop="${v}"]`,
        id === "desktop"
          ? "Add a clean desktop."
          : "Return to the desktop with Edge.",
      );
    case "display":
      return shortcut(
        v === 1 ? "Move to left display" : "Move to right display",
      );
    case "three":
    case "four":
      return position(
        titleControl,
        id === "three" ? "left" : ["tl", "bl", "tr"][v],
        id === "three" ? 2 : 3,
        [
          titleControl === "office" ? "browser" : "office",
          "win",
          ...(id === "four" ? ["notepad"] : []),
        ],
      );
    case "history":
      await click("#observation", "Click where the text should go.", () => {});
      await shortcut("Clipboard history");
      return tap(
        `#wmPopup [data-clip="${pc.layout.clips.indexOf(fact)}"]`,
        "Choose the correct earlier copy.",
      );
    case "keyboard":
      await shortcut("Switch app");
      return shortcut(keys);
    case "workspace":
      if (pc.active !== "browser")
        await tap(task("browser"), "Bring Edge forward.");
      await position("browser", side, 0, ["office"]);
      await transfer();
      return tap("#saveDoc", "Save the fact before finishing.");
  }
}
