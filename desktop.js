// No file, search, volume or network action here touches the host PC.
function startLab(reset = false) {
  if (reset || !state.lab)
    state.lab = {
      files: sample.map((name, id) => ({ name, id, p: "down" })),
      next: 100,
      step: 0,
      loc: "home",
    };
  start(state.m, false, true);
}
function labLesson() {
  $("footer .reset").textContent = "Reset lab";
  $("#lesson").innerHTML =
    `<div id="hero">${byteArt}<div><label>Bonus practice</label><h1>Open lab</h1></div></div>
  <h2>Try it yourself</h2><p>Explore a separate PC. Your lab files stay here when you return.</p>
  <div class="tip">File detective<p>Sort Downloads by Date modified. Copy the most recent Word document to Documents and rename the copy <b>Research.docx</b>.</p>
  <button onclick="checkLab()">Check my files</button></div>`;
  $("#feedback").textContent = "";
  $("footer button").hidden = true;
  $("footer .primary").innerHTML = "Mission map " + icon("Map");
  save();
}
function checkLab() {
  const f = r.files.find(
    (x) => x.name.toLowerCase() === "research.docx" && x.p === "docs",
  );
  const pass = f?.source === 0 && moved(0, "down");
  $("#feedback").textContent = pass
    ? "Great detective work! Volcanoes was the newest Word document."
    : !moved(0, "down")
      ? "Keep the original in Downloads."
      : !f
        ? "Look for the latest .docx file, then copy and rename it in Documents."
        : "Check the modification dates. Copy the most recent Word document.";
  if (pass) success("Case solved!");
  else {
    tone(false);
    animateIn($("#feedback"), "shake");
  }
}
function newText() {
  if (!lab || !writable(r.loc)) return warn("Open a writable folder first.");
  const id = r.next++;
  r.files.unshift({ id, p: r.loc, name: "New Text Document.txt", content: "" });
  sel = [id];
  query = "";
  render();
  rename(true);
}
function properties(id) {
  const f = file(id);
  if (!f) return warn("Select a file first.");
  const data = info(f);
  modal(
    name(id) + " Properties",
    `<div class="prop">${glyph(id)}<b>${esc(name(id))}</b></div><dl>${[
      ["Type", data[2]],
      ["Location", paths(f.p).map(name).join(" › ")],
      ["Size", data[3] || "—"],
      ["Modified", data[1]],
      [
        "Status",
        f.p === "cloud" ? "Synced to school OneDrive" : "On this practice PC",
      ],
    ]
      .map(([k, v]) => "<dt>" + k + "</dt><dd>" + esc(v) + "</dd>")
      .join(
        "",
      )}</dl><button class="primary" onclick="dialog.close()">OK</button>`,
  );
}
function preview(id) {
  const f = file(id);
  if (!f.name.endsWith(".txt")) return properties(id);
  modal(
    "Notepad · " + f.name,
    `<textarea aria-label="Practice text" maxlength="1800" placeholder="Try typing a sentence here.">${esc(f.content || "")}</textarea><button class="primary" onclick="saveText(${id})">Save</button>`,
  );
  const text = $("dialog textarea");
  text.focus();
  text.onkeydown = (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === "s") {
      e.preventDefault();
      saveText(id);
    }
  };
}
function saveText(id) {
  record();
  file(id).content = $("dialog textarea").value;
  save();
  dialog.close();
  success("Saved in " + name(r.loc));
}
function closePanels() {
  $("#flyout").hidden = true;
  menu.hidden = true;
  $("#success").hidden = true;
}
function syncDesktop() {
  const visible = !$("#office").hidden;
  const task = (title) => $('#tasks [title="' + title + '"]');
  task("File Explorer").classList.toggle("running", !win.hidden);
  task("File Explorer").classList.toggle(
    "minimised",
    (win.hidden && win.dataset.closed !== "yes") || visible,
  );
  task("Word documents").classList.toggle("running", visible && phase() < 5);
  task("Microsoft Edge").classList.toggle("running", visible && phase() >= 5);
  if (!win.hidden) win.dataset.closed = "no";
  $("#icons")
    .querySelectorAll(".virtual")
    .forEach((el) => el.remove());
  for (const f of r.files.filter((f) => f.p === "desktop")) {
    const b = document.createElement("button");
    b.className = "virtual";
    b.innerHTML = glyph(f.id) + esc(f.name);
    b.title = f.name;
    b.ondblclick = () =>
      f.dir ? go(f.id) : lab ? preview(f.id) : properties(f.id);
    b.onkeydown = (e) => {
      if (e.key === "Enter") b.ondblclick();
    };
    if (f.dir) b.dataset.id = f.id;
    $("#icons").append(b);
  }
}
function closeExplorer() {
  if (current()?.kind === "boot")
    return correction("Keep Explorer running", current().tip);
  win.hidden = true;
  win.dataset.closed = "yes";
  menu.hidden = true;
  tabs = [{}];
  activeTab = 0;
  back = [];
  forward = [];
  sel = [];
  query = "";
  cursor = null;
  render();
  chime("down");
}
function resetWindows() {
  for (const el of [win, $("#office")]) {
    el.classList.remove("max");
    el.removeAttribute("style");
    delete el.dataset.snap;
  }
  win.dataset.closed =
    current()?.kind === "boot" && r.step === 0 ? "yes" : "no";
}
function resizeWindow(el) {
  if (el.dataset.snap) {
    el.removeAttribute("style");
    delete el.dataset.snap;
  }
  el.classList.toggle("max");
  chime("tap");
}
function bindWindow(el, handle) {
  handle.ondblclick = (e) => {
    if (!e.target.closest("button")) resizeWindow(el);
  };
  handle.onpointerdown = (e) => {
    if (
      e.target.closest("button") ||
      el.classList.contains("max") ||
      e.button !== 0
    )
      return;
    let x = e.clientX - el.offsetLeft,
      y = e.clientY - el.offsetTop;
    handle.setPointerCapture(e.pointerId);
    handle.onpointermove = (a) => {
      el.style.left =
        Math.max(
          0,
          Math.min(a.clientX - x, desk.clientWidth - el.offsetWidth),
        ) + "px";
      el.style.top =
        Math.max(
          0,
          Math.min(a.clientY - y, desk.clientHeight - el.offsetHeight - 50),
        ) + "px";
    };
    handle.onlostpointercapture = () => (handle.onpointermove = null);
    handle.onpointerup = (a) => {
      const rect = desk.getBoundingClientRect();
      if (a.clientY - rect.top < 6) resizeWindow(el);
      else if (
        desk.clientWidth >= 880 &&
        (a.clientX - rect.left < 8 || rect.right - a.clientX < 8)
      ) {
        Object.assign(el.style, {
          left: a.clientX - rect.left < 8 ? "0" : "50%",
          top: "0",
          width: "50%",
          height: "calc(100% - 50px)",
        });
        el.dataset.snap = "1";
        chime("tap");
      }
    };
  };
}
function wordApp() {
  closePanels();
  if (phase() === 1) return openTemplate();
  if ([2, 3, 4].includes(phase())) return drawAssignment();
  const words = r.files.filter(
    (f) => f.name.endsWith(".docx") && f.p !== "bin",
  );
  modal(
    "Word · Recent",
    words
      .map((f) =>
        button(
          "dialog.close();go(" + f.id + ")",
          img("winWord") + esc(f.name) + " · " + esc(name(f.p)),
          "Open",
          false,
          "choice",
        ),
      )
      .join("") || "No recent documents.",
  );
}
function hideOffice() {
  windowMotion($("#office"), true);
  $("#office").hidden = true;
  win.inert = false;
  syncDesktop();
}
function officeControls() {
  return (
    '<div class="space"></div>' +
    ["Minus", "Square", "X"]
      .map((ic, i) =>
        button(
          i === 1 ? "resizeWindow($('#office'))" : "hideOffice()",
          icon(ic, 14),
          ["Minimise", "Maximise", "Close"][i],
          false,
          "control " + (i === 2 ? "exit" : ""),
        ),
      )
      .join("")
  );
}
function startMenu() {
  menu.hidden = true;
  const f = $("#flyout");
  if (!f.hidden && f.className === "startPanel") return closePanels();
  f.hidden = false;
  f.className = "startPanel";
  const apps = [
    ["File Explorer", "explorer", "if(win.hidden)toggleWin();else go('home')"],
    ["Microsoft Edge", "edge", "portal()"],
    ["Word", "winWord", "wordApp()"],
    ["This PC", "thispc", "go('pc')"],
    ["Downloads", "down", "go('down')"],
    ["Documents", "docs", "go('docs')"],
    ["OneDrive", "onedrive", "go('cloud')"],
    ["Pictures", "pics", "go('pics')"],
    ["Recycle Bin", "bin", "go('bin')"],
  ];
  f.innerHTML = `<div class="searchBox">${icon("Search")}<input type="search" aria-label="Search this PC" placeholder="Search for apps and files"></div><div class="matches"></div><div class="account">${esc(state.avatar || "🦊")} &nbsp; ${esc(state.agent || "Student")}<span class="space"></span>School PC</div>`;
  const input = $("#flyout input");
  function results() {
    const term = input.value.trim().toLowerCase();
    const links = apps
      .filter(([n]) => n.toLowerCase().includes(term))
      .map(([n, p, fn]) => button("closePanels();" + fn, img(p) + n, n));
    const files = r.files
      .filter((v) => v.p !== "bin" && v.name.toLowerCase().includes(term))
      .slice(0, 6)
      .map((v) =>
        button(
          "closePanels();locate(" + v.id + ")",
          glyph(v.id) + esc(v.name),
          "Show in folder",
        ),
      )
      .join("");
    $(".matches").innerHTML =
      "<b>" +
      (term ? "Apps" : "Pinned") +
      '</b><div class="pinned">' +
      links.join("") +
      "</div><b>" +
      (term ? "Files" : "Recommended") +
      '</b><div class="recent">' +
      (files || "No matching files.") +
      "</div>";
  }
  input.oninput = results;
  results();
  input.focus();
  input.onkeydown = (e) => {
    if (e.key === "Enter") $(".matches button")?.click();
  };
  chime("tap");
}
function locate(id) {
  go(parent(id));
  if (r.loc === parent(id)) {
    choose(id, {});
    $(at(id))?.scrollIntoView({ block: "nearest" });
  }
}
function quickSettings(refresh = false) {
  const f = $("#flyout");
  if (!f.hidden && f.className === "quick" && refresh !== true)
    return closePanels();
  f.hidden = false;
  f.className = "quick";
  f.innerHTML = `<b>Quick settings</b><div class="rowflex">${icon("Wifi")} School Wi-Fi · Connected</div><label for="volume">Simulation volume</label><div class="rowflex">${icon("Volume2")}<input id="volume" type="range" value="${state.volume ?? 70}"></div><button onclick="toggleSound();quickSettings(true)">${state.muted ? "Enable" : "Mute"} sound</button>`;
  $("#volume").oninput = (e) => {
    state.volume = Number(e.target.value);
    save();
  };
  $("#volume").onchange = () => chime("step");
}
function initDesktop() {
  const f = $("#flyout");
  new ResizeObserver(fitWindows).observe(desk);
  document.addEventListener("pointerdown", (e) => {
    if (
      !f.hidden &&
      !f.contains(e.target) &&
      !e.target.closest("#tasks [title=Start],#tasks [title=Search],#tray")
    )
      f.hidden = true;
  });
  $("#tray").role = "button";
  $("#tray").tabIndex = 0;
  $("#tray").title = "Quick settings";
  $("#tray").onclick = quickSettings;
  $("#tray").onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      quickSettings();
    }
  };
  desk.addEventListener("contextmenu", (e) => {
    if (e.target.closest("#win,#office,#taskbar,#menu,#flyout,input")) return;
    e.preventDefault();
    const btn = e.target.closest("#icons button");
    if (btn)
      return popup(e.clientX, e.clientY, [
        [
          "openDesktopIcon(" + [...$("#icons").children].indexOf(btn) + ")",
          "FolderOpen",
          "Open",
        ],
      ]);
    popup(e.clientX, e.clientY, [
      ["go('desktop')", "Monitor", "Open Desktop"],
      ["syncDesktop()", "RotateCw", "Refresh"],
      ["pasteInto('desktop')", "ClipboardPaste", "Paste", "", !clip],
      ["shop()", "Image", "Personalise"],
    ]);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !demo && !dialog.open) f.hidden = true;
  });
}
function openDesktopIcon(i) {
  $("#icons").children[i]?.ondblclick();
}
function toggleCoach() {
  const expanded = document.body.classList.toggle("details");
  $("#expandCoach").innerHTML = icon(
    expanded ? "PanelRightClose" : "PanelRightOpen",
  );
  resetWindows();
  animateIn($("aside"));
}
// Animate a non-interactive frame instead of scaling live click targets.
function windowMotion(el, closing = false) {
  if (!motion() || demo || el.hidden) return;
  const frame = document.createElement("div");
  frame.className = "windowMotion";
  Object.assign(frame.style, {
    top: el.offsetTop + "px",
    left: el.offsetLeft + "px",
    width: el.offsetWidth + "px",
    height: el.offsetHeight + "px",
  });
  desk.append(frame);
  const dx = desk.clientWidth / 2 - el.offsetLeft - el.offsetWidth / 2;
  const dy = desk.clientHeight - el.offsetTop - el.offsetHeight / 2 - 32;
  const frames = [
    { transform: "none", opacity: 0.7 },
    {
      transform: "translate(" + dx + "px," + dy + "px) scale(.05)",
      opacity: 0.05,
    },
  ];
  frame.animate(closing ? frames : frames.reverse(), {
    duration: 185,
    easing: "ease-in-out",
  }).onfinish = () => frame.remove();
}
function fitWindows() {
  if ($("main").hidden) return;
  for (const el of [win, $("#office")]) {
    if (el.hidden || el.classList.contains("max")) continue;
    const x = Math.max(0, desk.clientWidth - el.offsetWidth),
      y = Math.max(0, desk.clientHeight - 50 - el.offsetHeight);
    if (el.offsetLeft > x) el.style.left = x + "px";
    if (el.offsetTop > y) el.style.top = y + "px";
  }
}
