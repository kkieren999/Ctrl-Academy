// Rehearse on a separate file tree using the same Explorer controls as the learner.
const pointer = $("#pointer");
const speedFactor = 1;
const keyRows = [
  "1 2 3 4 5 6 7 8 9 0",
  "Q W E R T Y U I O P",
  "A S D F G H J K L",
  "Shift Z X C V B N M",
  "Ctrl Space Enter Delete",
];
$("#keyboard").innerHTML = keyRows
  .map(
    (row) =>
      "<div>" +
      row
        .split(" ")
        .map((k) => "<span>" + k + "</span>")
        .join("") +
      "</div>",
  )
  .join("");
const keyboardKeys = document.querySelectorAll("#keyboard span");
function togglePause() {
  if (!demo) return;
  demo.paused = !demo.paused;
  $("#pauseDemo").textContent = demo.paused ? "Resume" : "Pause";
}
function stopDemo() {
  if (demo) demo.cancel.abort();
}
function practiceCopy() {
  const saved = {
    r,
    sel,
    clip,
    undo,
    redo,
    back,
    forward,
    query,
    sort,
    reverse,
    grid,
    hidden: win.hidden,
    closed: win.dataset.closed,
    pc,
    cursor,
    rangeStart,
    tabs,
    activeTab,
    windows: [...appWindows().slice(1), $("#pcLayer")].map((node) => {
      const original = node.cloneNode(false);
      original.hidden = true;
      node.replaceWith(original);
      return [node, original];
    }),
    inert: [...desk.children].filter((el) => el.inert),
    explorerStyle: win.style.cssText,
    explorerClass: win.className,
    snap: win.dataset.snap,
    scroll: $(".files").scrollTop,
  };
  r = structuredClone(r);
  tabs = [{}];
  activeTab = 0;
  cursor = rangeStart = null;
  resetPC();
  sel = [];
  clip = null;
  undo = [];
  redo = [];
  back = [];
  forward = [];
  query = "";
  sort = -1;
  reverse = false;
  grid = false;
  return () => {
    dialog.close();
    ({ r, sel, clip, undo, redo, back, forward, query, sort, reverse, grid } =
      saved);
    dismissPC(false);
    saved.windows.forEach(([node, temporary]) => temporary.replaceWith(node));
    for (const el of saved.inert) el.inert = true;
    ({ pc, cursor, rangeStart, tabs, activeTab } = saved);
    win.style.cssText = saved.explorerStyle;
    win.className = saved.explorerClass;
    if (saved.snap) win.dataset.snap = saved.snap;
    else delete win.dataset.snap;
    win.hidden = saved.hidden;
    win.dataset.closed = saved.closed;
    render();
    $(".files").scrollTop = saved.scroll;
  };
}
async function guide() {
  if (demo) return;
  closePanels();
  const step = current();
  if (!step) return missions();
  clearCue();
  const session = { cancel: new AbortController(), paused: false };
  demo = session;
  const restoreSession = practiceCopy();
  document.body.classList.add("watching");
  desk.inert = $("header").inert = dialog.inert = true;
  $("#playback").hidden = false;
  $("#demoTitle").textContent = step.title;
  $("#pauseDemo").textContent = "Pause";
  $("aside").scrollTop = 0;
  pointer.classList.remove("pressing");
  pointer.querySelector("span").textContent = "";
  pointer.hidden = false;
  pointer.style.left = desk.getBoundingClientRect().width * 0.65 + "px";
  pointer.style.top = desk.getBoundingClientRect().top + 160 + "px";
  let feedback = "Your turn! Try the same action.";
  try {
    render();
    const player = demoPlayer(session);
    await player.run(step);
    if (!step.ok()) throw Error("Demonstration missed goal: " + step.title);
    await player.show("That’s it! Now it’s your turn.", [], 1000);
  } catch (err) {
    if (!session.cancel.signal.aborted) {
      console.error(err);
      feedback = "Try this step yourself. " + step.tip;
    }
  } finally {
    restoreSession();
    document.body.classList.remove("watching");
    desk.inert = $("header").inert = dialog.inert = false;
    $("#playback").hidden = pointer.hidden = true;
    demo = null;
    $("#feedback").textContent = feedback;
    point(step);
  }
}

function demoPlayer(session) {
  const signal = session.cancel.signal;
  const reduced = !motion();
  const wait = async (ms) => {
    let remaining = ms * speedFactor * (state.demoSpeed || 1);
    do {
      signal.throwIfAborted();
      const slice = Math.min(remaining, 40);
      await new Promise((resolve) => setTimeout(resolve, slice));
      if (!session.paused) remaining -= slice;
    } while (remaining > 0 || session.paused);
    signal.throwIfAborted();
  };
  function caption(text, keys = []) {
    $("#instruction").textContent = text;
    keyboardKeys.forEach((el) =>
      el.classList.toggle("lit", keys.includes(el.textContent)),
    );
    $("#keycaps").innerHTML = keys
      .map((k) => "<kbd>" + esc(k) + "</kbd>")
      .join("<b>+</b>");
  }
  async function show(text, keys = [], ms = 850) {
    caption(text, keys);
    await wait(ms);
  }
  async function aim(selector, text, keys = [], drag = false) {
    const el = $(selector);
    if (!el) throw Error("Missing control " + selector);
    caption(text, keys);
    pointer.querySelector("span").textContent = drag ? "Dragging" : "";
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    const box = el.getBoundingClientRect();
    const x = box.x + Math.min(box.width / 2, 75),
      y = box.y + box.height / 2;
    let x0 = parseFloat(pointer.style.left),
      y0 = parseFloat(pointer.style.top);
    const frames = reduced || speedFactor < 0.1 ? 1 : drag ? 38 : 23;
    for (let i = 1; i <= frames; i++) {
      const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / frames);
      pointer.style.left = x0 + (x - x0) * t + "px";
      pointer.style.top = y0 + (y - y0) * t + "px";
      await wait(16);
    }
    el.classList.add("beacon");
    await wait(340);
    return el;
  }
  async function click(selector, text, action, modifier = "", label = "Click") {
    const el = await aim(
      selector,
      text,
      modifier ? [modifier, label] : [label],
    );
    pointer.querySelector("span").textContent = label;
    pointer.classList.add("pressing");
    await wait(240);
    pointer.classList.remove("pressing");
    el.classList.remove("beacon");
    action(el);
    await wait(490);
    pointer.querySelector("span").textContent = "";
  }
  async function navigate(id) {
    if (r.loc === id) return;
    for (const part of paths(id)) {
      if (r.loc === part) continue;
      const nested = !!file(part);
      await click(
        nested ? at(part) : side(part),
        "Open " + name(part) + ".",
        () => go(part),
        "",
        nested ? "Double-click" : "Click",
      );
    }
  }
  async function mark(ids, range = false) {
    const list = range ? [ids[0], ids.at(-1)] : ids;
    for (let i = 0; i < list.length; i++) {
      const id = list[i],
        mod = i ? (range ? "Shift" : "Ctrl") : "";
      await click(
        at(id),
        (mod ? "Hold " + mod + " and click " : "Select ") + name(id) + ".",
        () =>
          choose(id, { shiftKey: mod === "Shift", ctrlKey: mod === "Ctrl" }),
        mod,
      );
    }
  }
  async function typeText(value, search = false) {
    const field = $(search ? ".search input" : ".files input");
    await aim(search ? ".search input" : ".files input", "Type the name here.");
    field.classList.remove("beacon");
    const suffix = search ? "" : field.value.slice(field.selectionEnd);
    const text =
      "Type “" + value + "”" + (suffix ? " and keep " + suffix : "") + ".";
    for (let i = 1; i <= value.length; i++) {
      const k = value[i - 1];
      caption(
        text,
        k === " "
          ? ["Space"]
          : /[A-Z]/.test(k)
            ? ["Shift", k]
            : [k.toUpperCase()],
      );
      field.value = value.slice(0, i) + suffix;
      field.setSelectionRange(i, i);
      if (search) {
        query = field.value;
        rows();
      }
      await wait(165);
    }
    if (search) return;
    await show("Press Enter to finish.", ["Enter"]);
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await wait(450);
  }
  async function context(id, command) {
    await click(
      at(id),
      "Right-click " + name(id) + ".",
      (el) => {
        el.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            clientX: parseFloat(pointer.style.left),
            clientY: parseFloat(pointer.style.top),
          }),
        );
      },
      "",
      "Right-click",
    );
    await click(
      '#menu [title="' + command + '"]',
      "Choose " + command + ".",
      (el) => el.click(),
    );
    menu.hidden = true;
  }
  async function transport(ids, dest, toolbar = false) {
    await navigate(parent(ids[0]));
    await mark(ids);
    if (toolbar)
      await click('[title="Copy"]', "Choose Copy to keep the originals.", () =>
        copy(false),
      );
    else {
      await show("Cut the selected files.", ["Ctrl", "X"], 1000);
      copy(true, true);
    }
    await navigate(dest);
    if (toolbar)
      await click('[title="Paste"]', "Paste into " + name(dest) + ".", () =>
        paste(),
      );
    else {
      await show("Paste into " + name(dest) + ".", ["Ctrl", "V"], 1000);
      paste(true);
    }
    await wait(650);
  }
  async function demoAssignment(i) {
    drawAssignment();
    const tap = (selector, text) => click(selector, text, (el) => el.click());
    async function fill(field, value, suffix = "") {
      await click(field, "Click where you want to type.", () => {});
      const input = $(field);
      let typed = "";
      for (const ch of value) {
        typed += ch;
        if (input.matches("input")) {
          input.value = typed + suffix;
          input.setSelectionRange(typed.length, typed.length);
        } else input.textContent = typed;
        input.dispatchEvent(new Event("input"));
        await show(
          "Type " + value + (suffix ? " and keep the extension." : "."),
          ch === " "
            ? ["Space"]
            : /[A-Z]/.test(ch)
              ? ["Shift", ch]
              : [ch.toUpperCase()],
          150,
        );
      }
    }
    switch (i) {
      case 0:
        await click(
          "#tasks [title='Microsoft Edge']",
          "Open the school portal.",
          portal,
        );
        await tap("#getTemplate", "Download the editable Word template.");
        await aim(
          '[data-show="90"]',
          "Show in folder will take you to Downloads.",
        );
        break;
      case 1:
        portal();
        downloadPanel();
        await tap(
          '[data-show="90"]',
          "Click Show in folder to find the template.",
        );
        await click(
          at(90),
          "Open Field Notes.docx.",
          () => go(90),
          "",
          "Double-click",
        );
        break;
      case 2:
        await tap("#wordFile", "Open Word’s File menu.");
        await tap("#saveAs", "Save As keeps the original blank.");
        await tap("#browseSave", "Browse your school folders.");
        await tap("#pick-cloud", "Choose OneDrive – School.");
        await fill("#saveName", "Reef Report", ".docx");
        await tap("#confirmSave", "Save your own copy.");
        break;
      case 3:
        await fill("#observation", "Coral");
        await tap("#saveDoc", "Save your changes to Reef Report.");
        break;
      case 4:
        await tap("#wordFile", "Open the File menu.");
        await tap("#exportPDF", "Choose Export to make a PDF.");
        await tap("#createPDF", "Choose Create PDF/XPS.");
        await aim(
          "#pick-cloud",
          "Keep the PDF in OneDrive alongside the Word file.",
        );
        await tap("#confirmSave", "Check the filename and click Publish.");
        break;
      case 5:
        await click(
          "#tasks [title='Microsoft Edge']",
          "Return to the school portal.",
          portal,
        );
        await tap("#attach", "Click Attach file to browse.");
        await tap("#pick-cloud", "Open OneDrive – School.");
        await tap(
          '[data-upload="92"]',
          "Select Reef Report.pdf with one click.",
        );
        await tap("#confirmOpen", "Click Open to attach the selected PDF.");
        break;
      case 6:
        await tap("#handIn", "Check the attachment, then submit.");
        break;
      case 7:
        await tap("#confirmReceipt", "Check the receipt and the PDF name.");
    }
  }
  async function run(s) {
    await show("Watch first. Your own files will stay as they are.", [], 850);
    if (s.kind === "boot") {
      await click(s.focus, s.tip, toggleWin);
      return;
    }
    if (win.hidden)
      await click(
        "#tasks [title='File Explorer']",
        "Open File Explorer.",
        toggleWin,
      );
    if (s.kind === "assignment") return demoAssignment(s.phase);
    if (s.kind === "download") {
      await click(s.focus, "Open Microsoft Edge.", portal);
      await click("#getCells", "Download Cells.pdf.", () => downloadFile(9));
      await click('[data-show="9"]', "Choose Show in folder.", () =>
        showDownloaded(9),
      );
      await aim(at(9), "Find Cells.pdf in Downloads.");
      return;
    }
    if (s.kind === "sort") {
      for (const group of groups) {
        const ids = group.filter((i) => s.missing().includes(i));
        if (ids.length) await transport(ids, s.destFor(ids[0]));
      }
      await navigate("down");
      return;
    }
    await navigate(resolve(s.where));
    switch (s.kind) {
      case "visit":
        return;
      case "new":
        await click('[title="New"]', "Open the New menu.", newMenu);
        await click('#menu [title="Folder"]', "Choose Folder.", createFolder);
        return typeText(s.wanted);
      case "rename":
        await context(s.id, "Rename");
        return typeText(s.wanted.split(".")[0]);
      case "search":
        await click(".search input", "Click Search Downloads.", () => {});
        await typeText("rain", true);
        return mark([6]);
      case "select":
        return mark(s.ids, s.range);
      case "copy":
        return transport(s.missing(), resolve(s.dest), true);
      case "move": {
        if (s.method === "Recycle Bin") return context(s.ids[0], "Restore");
        const ids = s.missing(),
          dest = resolve(s.dest);
        if (dest === "bin") {
          await mark(ids);
          await show("Press Delete.", ["Delete"]);
          removeFiles();
          return;
        }
        if (s.method === "Cut and paste") return transport(ids, dest);
        await mark(ids);
        pointer.classList.add("pressing");
        await aim(
          file(dest) ? at(dest) : side(dest),
          "Hold the mouse button and drag to " + name(dest) + ".",
          ["Hold", "Drag"],
          true,
        );
        await show("Release over " + name(dest) + ".", ["Release"], 480);
        pointer.classList.remove("pressing");
        pointer.querySelector("span").textContent = "";
        transfer(ids, dest, true);
        return;
      }
    }
  }
  return { run, show };
}
