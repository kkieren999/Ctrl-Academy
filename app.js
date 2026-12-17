const $ = (s) => document.querySelector(s),
  win = $("#win"),
  menu = $("#menu"),
  desk = $("#desktop"),
  dialog = $("dialog");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (name, size = 18, color = "currentColor") =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="${color}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const asset = (n) => "assets/" + n + ".png";
const img = (n) => `<img src="${asset(n)}" alt="">`;
document
  .querySelectorAll("[data-icon]")
  .forEach((el) =>
    el.insertAdjacentHTML(
      "afterbegin",
      icon(el.dataset.icon, el.className === "logo" ? 23 : 18),
    ),
  );
const places = {
  home: ["Home", "House", "#ef6656"],
  cloud: ["OneDrive", "Cloud", "#167ae0"],
  desktop: ["Desktop", "Monitor", "#067dcc"],
  down: ["Downloads", "Download", "#009976"],
  docs: ["Documents", "FileText", "#3384db"],
  pics: ["Pictures", "Image", "#167ddf"],
  music: ["Music", "Music", "#dc4756"],
  videos: ["Videos", "Film", "#af50c5"],
  pc: ["This PC", "Laptop", "#4488aa"],
  bin: ["Recycle Bin", "Trash2", "#489ea9"],
};
const roots = ["desktop", "down", "docs", "pics", "music", "videos"];
const sample = [
  "Volcanoes.docx",
  "Fractions.pdf",
  "Book Review.docx",
  "Solar System.pptx",
  "Times Tables.xlsx",
  "Story Ideas.txt",
  "Rainforest.jpg",
  "Algebra.docx",
  "Poetry.pdf",
];
const subjects = ["Science", "Maths", "English"];
const types = {
  docx: ["Word Document", "winWord"],
  pptx: ["PowerPoint Presentation", "powerpoint"],
  xlsx: ["Excel Worksheet", "excel"],
  pdf: ["PDF Document", "FileText", "#e43939"],
  txt: ["Text Document", "FileText", "#338aca"],
  jpg: ["JPG File", "Image", "#278bd5"],
};
const keys = (s) =>
  '<div class="keys">' +
  s
    .split("+")
    .map((k) => "<kbd>" + k + "</kbd>")
    .join(" + ") +
  "</div>";
let state = { m: 0, runs: [], earned: [] };
try {
  state = JSON.parse(localStorage.ctrlAcademy1) || state;
} catch {}
const save = () => {
  try {
    localStorage.ctrlAcademy1 = JSON.stringify(state);
  } catch {}
};
let r,
  sel = [],
  clip,
  undo = [],
  redo = [],
  back = [],
  forward = [],
  query = "",
  sort = -1,
  reverse = false,
  grid = false;
const file = (id) => r.files.find((f) => f.id === id),
  name = (id) => places[id]?.[0] || file(id)?.name || "",
  parent = (id) => file(id)?.p || "pc";
const folder = (p, n) =>
  r.files.find(
    (f) => f.dir && f.p === p && f.name.toLowerCase() === n.toLowerCase(),
  )?.id;
const moved = (i, p) => !!p && file(i)?.p === p;
const courses = [
  [
    "Folder basics",
    [
      [
        "Create a folder",
        "Your Downloads folder is getting messy! Create a new folder called <b>Science</b> inside <b>Downloads</b>.",
        "Ctrl+Shift+N",
        "Click New, then Folder. Type Science and press Enter. Folders keep related files together.",
        () => !!folder("down", "Science"),
      ],
      [
        "Move a file",
        "Move <b>Volcanoes.docx</b> into your new <b>Science</b> folder. Moving keeps one copy in the right place.",
        "Ctrl+X",
        "Drag the file onto Science, or cut it, open Science and paste with Ctrl + V.",
        () => moved(0, folder("down", "Science")),
      ],
      [
        "Give it a clear name",
        "Open <b>Science</b> and rename <b>Volcanoes.docx</b> to <b>Volcano Report.docx</b> so you can spot your report later.",
        "F2",
        "Select the document and press F2. Type Volcano Report, keep .docx and press Enter.",
        () =>
          moved(0, folder("down", "Science")) &&
          name(0) === "Volcano Report.docx",
      ],
      [
        "Group related files",
        "Move <b>Solar System.pptx</b> from Downloads into the same <b>Science</b> folder.",
        "Ctrl+V",
        "Click Downloads. Select Solar System.pptx and press Ctrl + X. Double-click Science and press Ctrl + V.",
        () => moved(3, folder("down", "Science")) && courses[0][1][2][4](),
      ],
    ],
  ],
  [
    "Keyboard skills",
    [
      [
        "Select two files",
        "Click <b>Fractions.pdf</b>. Hold <b>Ctrl</b> and click <b>Algebra.docx</b> to select both files together.",
        "Ctrl+Click",
        "Click the first file normally. Keep Ctrl held down while you click the second.",
        () => pair(sel) && r.multi,
      ],
      [
        "Cut the pair",
        "With both files selected, press <b>Ctrl + X</b>. Cut prepares files to move. They stay here until you paste.",
        "Ctrl+X",
        "Select Fractions.pdf and Algebra.docx together again if needed, then hold Ctrl and tap X.",
        () => clip?.key && clip.cut && pair(clip.ids),
      ],
      [
        "Paste into Maths",
        "Open the <b>Maths</b> folder in Downloads. Press <b>Ctrl + V</b> to move the two files here.",
        "Ctrl+V",
        "If the clipboard is empty, return to Downloads, select both files and press Ctrl + X. Double-click Maths and press Ctrl + V.",
        () =>
          r.pasted && [1, 7].every((i) => moved(i, folder("down", "Maths"))),
      ],
      [
        "Make a copy",
        "Select <b>Fractions.pdf</b> in Maths and press <b>Ctrl + C</b>. Click <b>Documents</b>, then press <b>Ctrl + V</b>. Keep the original in Maths.",
        "Ctrl+C",
        "Copy leaves the original in place. Use the keyboard to copy and paste into Documents.",
        () =>
          r.copied &&
          moved(1, folder("down", "Maths")) &&
          r.files.some((f) => f.source === 1 && f.p === "docs"),
      ],
    ],
  ],
  [
    "Downloads rescue",
    [
      [
        "Download a worksheet",
        "Open <b>Microsoft Edge</b> on the taskbar and download <b>Cells.pdf</b> from the school portal. Find it in Downloads.",
        "",
        "Look for the blue and green swirl at the bottom of your desktop. Downloaded files normally arrive in Downloads.",
        () => moved(9, "down") && r.loc === "down",
      ],
      [
        "Build your system",
        "Inside <b>Documents</b>, create three subject folders called <b>Science</b>, <b>Maths</b> and <b>English</b>.",
        "Ctrl+Shift+N",
        "Choose Documents in the sidebar. Make each folder separately, pressing Enter after each name.",
        () => subjects.every((s) => folder("docs", s)),
      ],
      [
        "Clear Downloads",
        "Move all ten files into the correct subject folders in <b>Documents</b>. Check each filename for clues.",
        "Ctrl+Click",
        "Science includes Rainforest.jpg and Cells.pdf. Maths includes Times Tables.xlsx. Put the writing, review and poetry files in English.",
        () => sorted() === 10 && !r.files.some((f) => f.p === "down"),
      ],
    ],
  ],
];
const pair = (a) => a.length === 2 && a.includes(1) && a.includes(7);
const sorted = () =>
  Array.from({ length: 10 }, (_, i) =>
    moved(i, folder("docs", subjects[i % 3])),
  ).filter(Boolean).length;
function start(m, reset = false) {
  state.m = m;
  if (reset || !state.runs[m]) {
    let files = sample.map((name, id) => ({ name, id, p: "down" }));
    if (m === 1) files.unshift({ name: "Maths", id: 10, p: "down", dir: true });
    state.runs[m] = { files, loc: "down", next: 11, step: 0 };
  }
  r = state.runs[m];
  sel = [];
  clip = null;
  undo = [];
  redo = [];
  back = [];
  forward = [];
  query = "";
  sort = -1;
  if (m === 1 && r.step === 2 && !r.pasted)
    clip = { ids: [1, 7], cut: true, key: true };
  dialog.close();
  win.hidden = false;
  lesson();
  render();
}
function lesson() {
  const [title, steps] = courses[state.m],
    s = steps[r.step];
  $("#score").innerHTML = icon("Zap") + state.earned.length * 50 + " XP";
  $("#lesson").innerHTML =
    `<div id="hero"><img src="assets/bot.svg" alt=""><div><label>Mission ${state.m + 1} of 3</label><h1>${title}</h1></div></div><div class="between">Step ${Math.min(r.step + 1, steps.length)} of ${steps.length}<span class="points">${icon("Zap", 15)} +50 XP</span></div><div id="progress">${steps.map((_, i) => '<i class="' + (i <= r.step ? "on" : "") + '"></i>').join("")}</div><h2>${s?.[0] || "Mission complete!"}</h2><p>${s?.[1] || "You finished every step. Try another mission or keep practising here."}</p>${s?.[2] ? '<div class="tip">' + icon("Keyboard", 21) + " Keyboard shortcut" + keys(s[2]) + "</div>" : ""}`;
  $("#feedback").textContent = "";
  $("footer button").hidden = !s;
  $("footer .primary").innerHTML =
    (s ? "Check step" : "Missions") + icon("ArrowRight");
  save();
}
function hint() {
  $("#feedback").textContent = courses[state.m][1][r.step][3];
  const item = (i) => '.files [data-id="' + i + '"]';
  const down = "nav [data-id=down]",
    docs = "nav [data-id=docs]";
  const targets = [
    [
      r.loc === "down" ? "[title=New]" : down,
      r.loc === "down" ? item(0) : down,
      r.loc === folder("down", "Science")
        ? item(0)
        : r.loc === "down"
          ? item(folder("down", "Science"))
          : down,
      r.loc === "down" ? item(3) : down,
    ],
    [
      item(1) + "," + item(7),
      item(1) + "," + item(7),
      item(10),
      clip && !clip.cut ? docs : item(1),
    ],
    [
      '#tasks [title="Microsoft Edge"]',
      r.loc === "docs" ? "[title=New]" : docs,
      r.loc === "down" ? docs : down,
    ],
  ];
  document.querySelectorAll(targets[state.m][r.step]).forEach((el) => {
    el.classList.add("glow");
    setTimeout(() => el.classList.remove("glow"), 5000);
  });
}
function check() {
  const m = state.m,
    s = courses[m][1][r.step];
  if (!s) return missions();
  if (!s[4]()) {
    let msg = s[3];
    if (
      m === 0 &&
      r.step === 0 &&
      r.files.some((f) => f.dir && /^science$/i.test(f.name))
    )
      msg = "Right name! Move Science into Downloads.";
    if (
      !m &&
      [1, 3].includes(r.step) &&
      r.files.some((f) => f.source === (r.step === 1 ? 0 : 3))
    )
      msg = "You made a copy. Move the original using Cut and Paste instead.";
    if (m === 2 && r.step === 2)
      msg =
        sorted() +
        " of 10 originals in the right place. " +
        (sorted() === 10 ? "Clear extra items from Downloads." : s[3]);
    $("#feedback").textContent = msg;
    return;
  }
  const id = m + "-" + r.step++,
    fresh = !state.earned.includes(id);
  if (fresh) state.earned.push(id);
  lesson();
  if (r.step === courses[m][1].length)
    modal(
      "Mission complete!",
      `<img src="assets/bot.svg" alt=""><p>You finished ${courses[m][0]}! You’ve earned ${state.earned.length * 50} XP in total.</p><button class="primary" onclick="${m < 2 ? "start(" + (m + 1) + ")" : "missions()"}">${m < 2 ? "Next mission" : "View missions"}</button>`,
    );
  else
    $("#feedback").textContent = fresh
      ? "Great work! +50 XP"
      : "Correct! Keep going.";
}
function modal(title, html) {
  menu.hidden = true;
  dialog.innerHTML =
    '<button class="close" aria-label="Close" onclick="dialog.close()">' +
    icon("X") +
    "</button><h2>" +
    esc(title) +
    "</h2>" +
    html;
  dialog.showModal();
}
function missions() {
  modal(
    "Missions",
    courses
      .map(
        ([t, steps], i) =>
          `<button class="choice" onclick="start(${i})">${icon(state.runs[i]?.step === steps.length ? "CheckCircle2" : "Flag", 20, "#6642ec")}${i + 1}. ${t}<span class="space"></span>${state.runs[i]?.step || 0}/${steps.length}</button>`,
      )
      .join(""),
  );
}
function help() {
  modal(
    "Using Ctrl Academy",
    "<p>Use a mouse and keyboard. Double-click to open, right-click for actions, or drag files onto folders. Press Check step to earn 50 XP once per step. Try Show hint if you get stuck.</p><br><p>All files are pretend. Your progress stays in this browser. Some browser shortcuts may be reserved. Use New → Folder if Ctrl + Shift + N opens a browser window.</p>",
  );
}
function shortcuts() {
  modal(
    "Keyboard shortcuts",
    Object.entries({
      "New folder": "Ctrl+Shift+N",
      Rename: "F2",
      Copy: "Ctrl+C",
      Cut: "Ctrl+X",
      Paste: "Ctrl+V",
      "Select all": "Ctrl+A",
      "Select several": "Ctrl+Click",
      "Select range": "Shift+Click",
      Undo: "Ctrl+Z",
      Redo: "Ctrl+Y",
      Delete: "Delete",
      Open: "Enter",
    })
      .map(([a, k]) => '<div class="between">' + a + keys(k) + "</div>")
      .join(""),
  );
}
function restart() {
  modal(
    "Restart mission?",
    '<p>This resets this mission’s files and steps. You keep your XP.</p><button class="primary" onclick="start(state.m,true)">Restart mission</button>',
  );
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    help();
  }
}
const button = (fn, html, title = "", disabled = false, cls = "") =>
  `<button onclick="${fn}" title="${title}" ${disabled ? "disabled" : ""} class="${cls}">${html}</button>`;
const paths = (id) => {
  let a = [id];
  while (file(a[0])) a.unshift(parent(a[0]));
  return a;
};
const idOf = (el) =>
  /^\d+$/.test(el.dataset.id) ? +el.dataset.id : el.dataset.id;
function go(id, history = true) {
  win.hidden = false;
  menu.hidden = true;
  if (typeof id === "number" && !file(id)?.dir)
    return modal(
      name(id),
      "<p>School resource • " +
        type(file(id))[0] +
        "</p><br><p>This is a practice file. Close this preview to organise it in File Explorer.</p>",
    );
  if (history && r.loc !== id) {
    back.push(r.loc);
    forward = [];
  }
  r.loc = id;
  query = "";
  sel = [];
  render();
}
function travel(a, b) {
  while (a.length) {
    let id = a.pop();
    if (name(id)) {
      b.push(r.loc);
      go(id, false);
      break;
    }
  }
}
function type(f) {
  return f.dir
    ? ["File folder", "folder"]
    : types[f.name.split(".").pop()] || ["File", "FileText", "#777"];
}
function glyph(id) {
  if (places[id]) return icon(places[id][1], 17, places[id][2]);
  const [, i, c] = type(file(id));
  return c ? icon(i, 20, c) : img(i);
}
function render() {
  if (!name(r.loc)) r.loc = "down";
  save();
  menu.hidden = true;
  const loc = r.loc,
    l = esc(name(loc));
  const tool = (fn, i, t, d = false, c) => button(fn, icon(i, 17, c), t, d);
  win.innerHTML = `<div class="caption"><div class="tab">${glyph(loc)}<span>${l}</span><div class="space"></div>${tool("toggleWin()", "X", "Close")}</div>${tool("go('home')", "Plus", "Open Home")}<div class="space"></div>${["Minus", "Square", "X"].map((i, j) => button(j === 1 ? "maximize()" : "toggleWin()", icon(i, 14), ["Minimise", "Maximise", "Close"][j], false, "control " + (j === 2 ? "exit" : ""))).join("")}</div>
 <div class="address">${tool("travel(back,forward)", "ArrowLeft", "Back", !back.length)}${tool("travel(forward,back)", "ArrowRight", "Forward", !forward.length)}${tool("go(" + JSON.stringify(parent(loc)).replaceAll('"', "'") + ")", "ArrowUp", "Up", loc === "pc")}${tool("render()", "RotateCw", "Refresh")}
 <div class="crumb">${icon("Laptop", 18)}${paths(loc)
   .map(
     (i) =>
       icon("ChevronRight", 13) +
       button(
         "go(" + (typeof i === "number" ? i : "'" + i + "'") + ")",
         esc(name(i)),
       ),
   )
   .join(
     "",
   )}</div><div class="search"><input type="search" placeholder="Search ${l}" value="${esc(query)}" oninput="query=this.value;sel=[];rows()">${icon("Search", 16)}</div></div>
 <div class="toolbar">${button("newMenu(this)", icon("CirclePlus", 18, "#0874c9") + " New " + icon("ChevronDown", 12), "New")}<i></i>${tool("copy(true)", "Scissors", "Cut", !sel.length, "#268bc2")}${tool("copy(false)", "Copy", "Copy", !sel.length, "#2876ba")}${tool("paste()", "ClipboardPaste", "Paste", !clip)}${tool("rename()", "TextCursorInput", "Rename", sel.length !== 1, "#215dab")}${tool("removeFiles()", "Trash2", "Delete", !sel.length)}<i></i>${button("sortMenu(this)", icon("ArrowDownWideNarrow", 16, "#0774b7") + " Sort " + icon("ChevronDown", 12))}${button("grid=!grid;rows()", icon("List", 17) + " View " + icon("ChevronDown", 12))}<i></i>${tool("more(this)", "Ellipsis", "More")}</div>
 <div class="body"><nav>${Object.keys(places)
   .map(
     (id) =>
       (["desktop", "pc"].includes(id) ? "<hr>" : "") +
       `<button data-id="${id}" class="${loc === id ? "active" : ""}" onclick="go('${id}')">${glyph(id)}${name(id)}${roots.includes(id) ? icon("Pin", 13) : ""}</button>`,
   )
   .join("")}</nav><div class="files"></div></div><div class="status"></div>`;
  rows();
  $(".caption").ondblclick = maximize;
  $(".caption").onpointerdown = (e) => {
    if (e.target.closest("button") || win.classList.contains("max")) return;
    let x = e.clientX - win.offsetLeft,
      y = e.clientY - win.offsetTop;
    document.onpointermove = (a) => {
      win.style.left =
        Math.max(
          0,
          Math.min(a.clientX - x, desk.clientWidth - win.offsetWidth),
        ) + "px";
      win.style.top =
        Math.max(
          0,
          Math.min(a.clientY - y, desk.clientHeight - win.offsetHeight - 50),
        ) + "px";
    };
    document.onpointerup = () => (document.onpointermove = null);
  };
}
function info(f) {
  return [
    f.name,
    new Date(2026, 2, 18 - (f.id % 14)).toLocaleDateString("en-GB") + "  09:15",
    type(f)[0],
    f.dir ? "" : 34 + f.id * 53 + " KB",
  ];
}
function visible() {
  let items = ["home", "pc"].includes(r.loc)
    ? roots.map((id) => ({ id, name: name(id), dir: true }))
    : r.files.filter((f) => f.p === r.loc);
  items = items.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase()),
  );
  if (sort >= 0)
    items.sort(
      (a, b) =>
        (reverse ? -1 : 1) *
        info(a)[sort].localeCompare(info(b)[sort], undefined, {
          numeric: true,
        }),
    );
  return items.sort((a, b) => Number(!!b.dir) - Number(!!a.dir));
}
function order(i) {
  reverse = sort === i && !reverse;
  sort = i;
  render();
}
function rows() {
  const list = visible(),
    box = $(".files");
  box.classList.toggle("grid", grid);
  box.innerHTML =
    '<div class="line head">' +
    ["Name", "Date modified", "Type", "Size"]
      .map(
        (n, i) =>
          '<div onclick="order(' +
          i +
          ')">' +
          n +
          (sort === i ? (reverse ? " ↓" : " ↑") : "") +
          "</div>",
      )
      .join("") +
    "</div>" +
    list
      .map((f) => {
        const [n, ...details] = info(f);
        return `<div class="line ${sel.includes(f.id) ? "sel" : ""} ${clip?.cut && clip.ids.includes(f.id) ? "cut" : ""}" data-id="${f.id}" draggable="${!!file(f.id)}"><div>${glyph(f.id)}<span title="${esc(n)}">${esc(n)}</span></div>${details.map((a) => "<div>" + a + "</div>").join("")}</div>`;
      })
      .join("") +
    (list.length
      ? ""
      : '<div class="empty">' +
        (query ? "No matching items" : "This folder is empty.") +
        "</div>");
  $(".status").innerHTML =
    list.length +
    " items " +
    (sel.length ? " &nbsp; | &nbsp; " + sel.length + " selected" : "") +
    '<div class="space"></div>' +
    button("grid=false;rows()", icon("List", 16), "Details") +
    button("grid=true;rows()", icon("LayoutGrid", 16), "Icons");
}
function maximize() {
  win.style.left = win.style.top = "";
  win.classList.toggle("max");
}
function toggleWin() {
  win.hidden = !win.hidden;
  menu.hidden = true;
}
function choose(id, e) {
  if (!file(id)) return;
  if (e.ctrlKey || e.metaKey) {
    sel = sel.includes(id) ? sel.filter((i) => i !== id) : [...sel, id];
    if (pair(sel)) r.multi = true;
  } else if (e.shiftKey && sel.length) {
    let ids = visible().map((f) => f.id),
      a = ids.indexOf(sel[0]),
      b = ids.indexOf(id);
    sel = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
  } else sel = [id];
  // Preserve row nodes so the second click opens the item.
  document
    .querySelectorAll(".files [data-id]")
    .forEach((el) => el.classList.toggle("sel", sel.includes(idOf(el))));
  $(".status").firstChild.textContent =
    visible().length + " items   |   " + sel.length + " selected";
  document.querySelectorAll(".toolbar button").forEach((b) => {
    if (["Cut", "Copy", "Delete", "Rename"].includes(b.title))
      b.disabled = b.title === "Rename" ? sel.length !== 1 : !sel.length;
  });
}
win.addEventListener("click", (e) => {
  let row = e.target.closest(".files [data-id]");
  if (row && !e.target.closest("input")) choose(idOf(row), e);
  else if (e.target.matches(".files")) {
    sel = [];
    render();
  }
});
win.ondblclick = (e) => {
  let el = e.target.closest(".files [data-id]");
  if (el && !e.target.closest("input")) go(idOf(el));
};
function popup(x, y, items) {
  menu.innerHTML = items
    .map(([fn, i, t, k, d]) =>
      button(fn, icon(i, 16) + t + "<small>" + (k || "") + "</small>", t, d),
    )
    .join("");
  menu.hidden = false;
  let rect = desk.getBoundingClientRect();
  menu.style.left =
    Math.max(0, Math.min(x - rect.left, desk.clientWidth - menu.offsetWidth)) +
    "px";
  menu.style.top =
    Math.max(0, Math.min(y - rect.top, desk.clientHeight - menu.offsetHeight)) +
    "px";
}
function anchor(el, items) {
  let b = el.getBoundingClientRect();
  popup(b.left, b.bottom, items);
}
const newItem = ["createFolder()", "FolderPlus", "Folder", "Ctrl+Shift+N"];
function newMenu(el) {
  anchor(el, [newItem]);
}
function more(el) {
  anchor(el, [
    ["historyChange(undo,redo)", "Undo2", "Undo", "Ctrl+Z", !undo.length],
    ["historyChange(redo,undo)", "RotateCw", "Redo", "Ctrl+Y", !redo.length],
    ["allFiles()", "List", "Select all", "Ctrl+A"],
  ]);
}
function sortMenu(el) {
  anchor(
    el,
    ["Name", "Date modified", "Type", "Size"].map((n, i) => [
      "order(" + i + ")",
      "ArrowDownWideNarrow",
      n,
    ]),
  );
}
document.addEventListener("pointerdown", (e) => {
  if (!menu.contains(e.target)) menu.hidden = true;
});
menu.onclick = () => (menu.hidden = true);
win.oncontextmenu = (e) => {
  if (e.target.closest("input")) return;
  e.preventDefault();
  let el = e.target.closest(".files [data-id]");
  if (el && file(idOf(el))) {
    if (!sel.includes(idOf(el))) choose(idOf(el), {});
    popup(e.clientX, e.clientY, [
      ["go(sel[0])", "FolderPlus", "Open", "Enter"],
      ["copy(true)", "Scissors", "Cut", "Ctrl+X"],
      ["copy(false)", "Copy", "Copy", "Ctrl+C"],
      ["rename()", "TextCursorInput", "Rename", "F2", sel.length !== 1],
      ["removeFiles()", "Trash2", "Delete", "Del"],
      ...(r.loc === "bin" ? [["restore()", "Undo2", "Restore"]] : []),
    ]);
  } else
    popup(e.clientX, e.clientY, [
      [newItem[0], newItem[1], "New folder", newItem[3]],
      ["paste()", "ClipboardPaste", "Paste", "Ctrl+V", !clip],
      ["historyChange(undo,redo)", "Undo2", "Undo", "Ctrl+Z", !undo.length],
    ]);
};
function snapshot() {
  return structuredClone(r.files);
}
function record() {
  undo.push(snapshot());
  if (undo.length > 50) undo.shift();
  redo = [];
}
function historyChange(a, b) {
  if (!a.length) return;
  b.push(snapshot());
  r.files = a.pop();
  sel = [];
  clip = null;
  render();
}
function warn(msg) {
  $("#feedback").textContent = msg;
  menu.hidden = true;
}
function writable(p) {
  return !["home", "pc", "bin"].includes(p);
}
function createFolder() {
  if (!writable(r.loc))
    return warn("Open a location such as Downloads or Documents first.");
  query = "";
  let id = r.next++,
    n = "New folder";
  while (folder(r.loc, n)) n += " (2)";
  r.files.unshift({ id, p: r.loc, name: n, dir: true });
  sel = [id];
  render();
  rename(true);
}
function rename(fresh = false) {
  if (sel.length !== 1) return;
  const f = file(sel[0]),
    span = $('.files [data-id="' + f.id + '"] span');
  if (!span) return;
  const input = document.createElement("input");
  span.replaceWith(input);
  input.value = f.name;
  input.focus();
  input.setSelectionRange(
    0,
    !f.dir && f.name.includes(".") ? f.name.lastIndexOf(".") : f.name.length,
  );
  let done = false;
  function finish(cancel) {
    if (done) return;
    done = true;
    let n = input.value.trim();
    if (fresh) r.files.shift();
    if (!cancel) {
      if (!n || /[\\/:*?"<>|]/.test(n) || n.endsWith("."))
        warn("Choose a valid Windows filename.");
      else if (
        r.files.some(
          (a) =>
            a.id !== f.id &&
            a.p === f.p &&
            a.name.toLowerCase() === n.toLowerCase(),
        )
      )
        warn("That name is already taken in this folder.");
      else {
        record();
        if (fresh) r.files.unshift(f);
        if (!f.dir && !n.includes(".") && f.name.includes("."))
          n += f.name.slice(f.name.lastIndexOf("."));
        f.name = n;
      }
    }
    sel = [];
    render();
  }
  input.onblur = () => finish(false);
  input.onkeydown = (e) => {
    e.stopPropagation();
    if (["Enter", "Escape"].includes(e.key)) {
      e.preventDefault();
      finish(e.key === "Escape");
    }
  };
}
function copy(cut, key = false) {
  if (!sel.length) return;
  warn(
    (cut ? "Ready to move " : "Copied ") +
      sel.length +
      " item(s). Open the destination folder and paste.",
  );
  clip = { cut, ids: [...sel], key };
  render();
}
function paste(key = false) {
  if (clip) transfer(clip.ids, r.loc, clip.cut, key && clip.key);
}
function transfer(ids, p, cut, key = false) {
  if (!writable(p) && p !== "bin") return warn("Choose a folder first.");
  if (ids.some((i) => paths(p).includes(i)))
    return warn("A folder cannot go inside itself.");
  if (cut && ids.every((i) => parent(i) === p))
    return warn("These items are already here.");
  const orig = snapshot();
  if (!cut && orig.length > 500)
    return warn("Practice storage full. Restart this mission.");
  record();
  function duplicate(f, p, n) {
    const id = r.next++;
    r.files.push({ ...f, p, id, name: n, source: f.source ?? f.id });
    orig.filter((a) => a.p === f.id).forEach((a) => duplicate(a, id, a.name));
  }
  for (let i of ids) {
    let f = file(i),
      n = f.name;
    if (cut && f.p === p) continue;
    if (p !== "bin")
      while (
        r.files.some(
          (a) => a.p === p && a.name.toLowerCase() === n.toLowerCase(),
        )
      )
        n = "Copy of " + n;
    if (cut) {
      f.prev = f.p;
      f.p = p;
      f.name = n;
    } else duplicate(f, p, n);
  }
  if (key && cut && pair(ids) && p === folder("down", "Maths")) r.pasted = true;
  if (key && !cut && ids.includes(1) && p === "docs") r.copied = true;
  if (cut) clip = null;
  sel = [];
  render();
}
function removeFiles() {
  if (sel.length && r.loc !== "bin") transfer(sel, "bin", true);
}
function restore() {
  for (let id of [...sel]) transfer([id], file(id).prev || "down", true);
}
function allFiles() {
  sel = visible()
    .map((f) => f.id)
    .filter(file);
  render();
}
win.ondragstart = (e) => {
  let el = e.target.closest(".files [data-id]");
  if (!el || !file(idOf(el))) return e.preventDefault();
  if (!sel.includes(idOf(el))) choose(idOf(el), {});
  e.dataTransfer.setData("text/plain", "virtual");
};
function target(e) {
  let el = e.target.closest("[data-id]");
  if (el && (places[idOf(el)] || file(idOf(el))?.dir)) return el;
}
win.ondragover = (e) => {
  let el = target(e);
  if (el) {
    e.preventDefault();
    el.classList.add("over");
  }
};
win.ondragleave = (e) => e.target.closest(".over")?.classList.remove("over");
win.ondrop = (e) => {
  e.preventDefault();
  let el = target(e);
  el?.classList.remove("over");
  if (el && sel.length && e.dataTransfer.getData("text/plain") === "virtual")
    transfer(sel, idOf(el), !e.ctrlKey);
};
document.onkeydown = (e) => {
  if (
    dialog.open ||
    win.hidden ||
    e.target.matches("input") ||
    (e.key === "Enter" && e.target.closest("button"))
  )
    return;
  let k = e.key.toLowerCase();
  let fn =
    e.ctrlKey || e.metaKey
      ? {
          a: allFiles,
          x: () => copy(true, true),
          c: () => copy(false, true),
          v: () => paste(true),
          z: () => historyChange(undo, redo),
          y: () => historyChange(redo, undo),
          n: e.shiftKey && createFolder,
        }[k]
      : {
          delete: removeFiles,
          f2: () => rename(),
          escape: () => {
            sel = [];
            render();
          },
          enter: sel.length === 1 ? () => go(sel[0]) : null,
          arrowleft: e.altKey && (() => travel(back, forward)),
        }[k];
  if (typeof fn === "function") {
    e.preventDefault();
    if (!e.repeat) fn();
  }
};
function portal() {
  modal(
    "School portal",
    '<p>Science · Lesson resources</p><button class="choice" onclick="downloadFile()">' +
      icon("Download") +
      ' Cells.pdf <span class="space"></span>' +
      (file(9) ? "Show in folder" : "Download") +
      "</button>",
  );
}
function downloadFile() {
  if (!file(9)) {
    record();
    r.files.unshift({ id: 9, p: "down", name: "Cells.pdf" });
  }
  dialog.close();
  go(parent(9));
}
$("#icons").innerHTML = [
  ["thispc", "This PC", "go('pc')"],
  ["bin", "Recycle Bin", "go('bin')"],
  ["edge", "Microsoft Edge", "portal()"],
]
  .map(
    ([i, n, a]) =>
      `<button ondblclick="${a}" onkeydown="if(event.key==='Enter')${a}">${img(i)}${n}</button>`,
  )
  .join("");
$("#tasks").innerHTML =
  button("startMenu(this)", "<i></i>", "Start") +
  button(
    "win.hidden=false;$('.search input').focus()",
    icon("Search", 24),
    "Search",
  ) +
  button("toggleWin()", img("explorer"), "File Explorer", false, "running") +
  button("portal()", img("edge"), "Microsoft Edge") +
  button("go('docs')", img("winWord"), "Word documents");
function startMenu(el) {
  anchor(el, [
    ["go('down')", "Download", "Downloads"],
    ["go('docs')", "FileText", "Documents"],
    ["portal()", "Cloud", "School portal"],
  ]);
}
function clock() {
  let d = new Date();
  $("#tray").innerHTML =
    ["ChevronUp", "Wifi", "Volume2", "BatteryFull"]
      .map((i) => icon(i, 17))
      .join("") +
    "<div>" +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) +
    "<br>" +
    d.toLocaleDateString("en-GB") +
    "</div>";
}
clock();
setInterval(clock, 30000);
start(state.m);
