// Geometry is relative to the practice desktop, with space reserved for its taskbar.
const wm = (() => {
  const layer = $("#wmLayer");
  const fresh = () => ({
    ratio: 0.5,
    desk: 0,
    desks: [{}],
    clips: [],
    viaKeys: [],
  });
  const layouts = [
    ["left", "right"],
    ["wide", "narrow"],
    ["left", "tr", "br"],
    ["tl", "tr", "bl", "br"],
  ];
  const names = {
    left: "Left half",
    right: "Right half",
    wide: "Left two thirds",
    narrow: "Right third",
    tl: "Top left",
    tr: "Top right",
    bl: "Bottom left",
    br: "Bottom right",
  };
  const size = () => ({ x: desk.clientWidth, y: desk.clientHeight - 50 });
  const shown = () => appWindows().filter((el) => !el.hidden);
  const open = () =>
    appWindows().filter((el) =>
      el === win ? win.dataset.closed !== "yes" : !!el.firstChild,
    );
  const appTitle = (id) =>
    ({
      win: "File Explorer",
      browser: "Microsoft Edge",
      edgeOther: "Edge · Window 2",
      office: "Word",
      notepad: "Notepad",
      studio: "School apps",
      viewer: "Preview",
    })[id];
  const art = (id) =>
    ({
      win: img("explorer"),
      browser: img("edge"),
      edgeOther: img("edge"),
      office: img("winWord"),
    })[id] || icon(id === "notepad" ? "NotebookPen" : "PanelTop", 24);
  let hover, leave;
  function dismiss() {
    clearTimeout(hover);
    clearTimeout(leave);
    $("#wmPopup")?.remove();
    $("#wmPreview")?.remove();
  }
  function reset() {
    dismiss();
    layer.replaceChildren();
    delete desk.dataset.dual;
    delete desk.dataset.workspace;
  }
  function changed(action) {
    if (!current()?.multi || pc.layout.building || demo) return;
    save();
    const step = current();
    if (step.ok()) report();
    else if (typeof action === "string") multiFeedback(step, action);
    refreshCoach();
  }
  function coords(slot, ratio = pc.layout.ratio) {
    const [x, y, width, height] = {
      left: [0, 0, ratio, 1],
      right: [ratio, 0, 1 - ratio, 1],
      wide: [0, 0, 2 / 3, 1],
      narrow: [2 / 3, 0, 1 / 3, 1],
      tl: [0, 0, 0.5, 0.5],
      tr: [0.5, 0, 0.5, 0.5],
      bl: [0, 0.5, 0.5, 0.5],
      br: [0.5, 0.5, 0.5, 0.5],
      max: [0, 0, 1, 1],
    }[slot];
    return {
      left: x * 100 + "%",
      width: width * 100 + "%",
      top: `calc(${y * 100}% - ${y * 50}px)`,
      height: `calc(${height * 100}% - ${height * 50}px)`,
    };
  }
  function setControl(el) {
    const control = el.querySelector(
      ".control[title='Restore down'],.control[title='Maximise']",
    );
    if (!control) return;
    const max = el.classList.contains("max");
    control.title = max ? "Restore down" : "Maximise";
    control.innerHTML = icon(max ? "Copy" : "Square", 14);
  }
  function unplace(el) {
    for (const prop of ["left", "top", "width", "height"])
      el.style.removeProperty(prop);
    delete el.dataset.snap;
    el.classList.remove("max");
    setControl(el);
  }
  function place(id, slot) {
    const el = $("#" + id);
    unplace(el);
    if (slot === "max") el.classList.add("max");
    else {
      el.dataset.snap = slot;
      Object.assign(el.style, coords(slot));
    }
    setControl(el);
    el.hidden = false;
    raiseApp(id);
  }
  function preview(slot) {
    $("#wmPreview")?.remove();
    if (!slot) return;
    const pane = document.createElement("div");
    pane.id = "wmPreview";
    Object.assign(pane.style, coords(slot));
    layer.prepend(pane);
  }
  function panel(type, body) {
    dismiss();
    const node = document.createElement("div");
    node.id = "wmPopup";
    node.className = "wmBox " + type;
    node.innerHTML = body;
    layer.append(node);
    return node;
  }
  function layoutsFor(id) {
    if (!id || $("#" + id).hidden) return;
    const p = panel(
      "wmLayouts",
      layouts
        .map(
          (slots, i) =>
            `<div>${slots
              .map(
                (s) =>
                  `<button title="${names[s]}" data-slot="${s}" data-layout="${i}" style="${Object.entries(
                    coords(s, 0.5),
                  )
                    .map(([k, v]) => k + ":" + v.replace(/ - [\d.]+px/, ""))
                    .join(";")}"></button>`,
              )
              .join("")}</div>`,
        )
        .join(""),
    );
    const m =
      $("#" + id + " .control[title='Maximise']") ||
      $("#" + id + " .control[title='Restore down']");
    const rect = (m || $("#" + id)).getBoundingClientRect(),
      d = desk.getBoundingClientRect();
    p.style.right =
      Math.max(
        6,
        Math.min(d.right - rect.right - 48, d.width - p.offsetWidth - 5),
      ) + "px";
    p.style.top =
      Math.min(d.height - p.offsetHeight - 55, rect.bottom - d.top + 2) + "px";
    p.onpointerenter = () => clearTimeout(leave);
    p.onpointerleave = () => (leave = setTimeout(dismiss, 470));
    for (const btn of p.querySelectorAll("button")) {
      btn.onpointerenter = () => preview(btn.dataset.slot);
      btn.onclick = () => snap(id, btn.dataset.slot, +btn.dataset.layout);
    }
  }
  function cards(list) {
    return list
      .map(
        (el) =>
          `<button data-window="${el.id}">${art(el.id)}<span>${appTitle(el.id)}</span></button>`,
      )
      .join("");
  }
  function snap(id, slot, index, used = []) {
    dismiss();
    if (!id) return;
    if (!used.length) pc.layout.ratio = 0.5;
    place(id, slot);
    chime("tap");
    const order = layouts[index] || layouts.find((set) => set.includes(slot));
    const occupied = shown().filter((el) => order?.includes(el.dataset.snap));
    const free = order?.find(
      (s) => !occupied.some((el) => el.dataset.snap === s),
    );
    const rest = open().filter(
      (el) => !occupied.includes(el) && !used.includes(el.id),
    );
    if (free && rest.length && !pc.layout.dual) {
      const p = panel(
        "wmAssist",
        `<b>Snap Assist</b><span>Choose a window</span>${cards(rest)}`,
      );
      Object.assign(p.style, coords(free));
      for (const b of p.querySelectorAll("button"))
        b.onclick = () => snap(b.dataset.window, free, index, [...used, id]);
    }
    changed("snap");
  }
  function sync() {
    if (!pc?.layout) return;
    const visible = shown();
    const a = visible.find((el) => el.dataset.snap === "left"),
      b = visible.find((el) => el.dataset.snap === "right");
    const bar = $("#wmDivider");
    if (!a || !b || pc.layout.dual || ![a, b].includes($("#" + pc.active))) {
      bar?.remove();
    } else if (!bar || bar.dataset.pair !== a.id + b.id) {
      bar?.remove();
      const split = document.createElement("div");
      split.id = "wmDivider";
      split.dataset.pair = a.id + b.id;
      split.role = "separator";
      split.tabIndex = 0;
      split.title = "Resize both windows";
      split.setAttribute("aria-orientation", "vertical");
      const adjust = (v) => {
        pc.layout.ratio = Math.min(0.69, Math.max(0.31, v));
        for (const el of [a, b])
          Object.assign(el.style, coords(el.dataset.snap));
        split.style.left = 100 * pc.layout.ratio + "%";
        split.setAttribute("aria-valuenow", Math.round(100 * pc.layout.ratio));
      };
      adjust(pc.layout.ratio);
      split.onpointerdown = (e) =>
        track(
          e,
          split,
          (t) =>
            adjust((t.clientX - desk.getBoundingClientRect().left) / size().x),
          changed,
        );
      split.onkeydown = (e) => {
        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        adjust(pc.layout.ratio + (e.key === "ArrowLeft" ? -0.05 : 0.05));
        changed();
      };
      layer.append(split);
    }
    if (pc.layout.dual) {
      desk.dataset.dual = "yes";
      if (!$("#wmScreens"))
        layer.insertAdjacentHTML(
          "afterbegin",
          '<div id="wmScreens"><b>1</b><b>2</b></div>',
        );
    }
    if (current()?.multi) desk.dataset.workspace = "yes";
  }
  // One drag path for real pointers and Show Me's synthetic practice pointer.
  function track(e, handle, move, finish) {
    e.preventDefault();
    if (e.isTrusted) handle.setPointerCapture(e.pointerId);
    function end(event) {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      finish(event);
    }
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }
  function bind(el, handle) {
    handle.ondblclick = (e) => {
      if (!e.target.closest("button,input,.edgeTab,.tabs")) resizeWindow(el);
    };
    handle.onpointerdown = (e) => {
      if (
        e.button !== 0 ||
        e.target.closest("button,input,select,.edgeTab,.tabs")
      )
        return;
      const d = desk.getBoundingClientRect(),
        area = size();
      let dx = e.clientX - d.left - el.offsetLeft,
        dy = e.clientY - d.top - el.offsetTop;
      let dragged = false,
        slot;
      track(
        e,
        handle,
        (t) => {
          if (
            !dragged &&
            Math.hypot(t.clientX - e.clientX, t.clientY - e.clientY) < 4
          )
            return;
          if (!dragged && (el.dataset.snap || el.classList.contains("max"))) {
            const fraction = dx / el.offsetWidth;
            unplace(el);
            dx = el.offsetWidth * fraction;
            dy = 16;
          }
          dragged = true;
          const x = t.clientX - d.left,
            y = t.clientY - d.top;
          el.style.left =
            Math.max(0, Math.min(area.x - el.offsetWidth, x - dx)) + "px";
          el.style.top =
            Math.max(0, Math.min(area.y - el.offsetHeight, y - dy)) + "px";
          const side = x < 19 ? "left" : x > area.x - 19 ? "right" : null;
          slot = pc.layout.dual
            ? x < area.x / 2
              ? "left"
              : "right"
            : side && (y < 32 || y > area.y - 32)
              ? (y < 32 ? "t" : "b") + side[0]
              : side || (y < 12 ? "max" : null);
          preview(slot);
        },
        () => {
          if (!dragged) return;
          dismiss();
          if (slot) snap(el.id, slot, slot.length === 2 ? 3 : undefined);
          else {
            sync();
            changed();
          }
        },
      );
    };
    for (const edge of ["n", "e", "s", "w", "se", "sw", "nw", "ne"]) {
      const grip = document.createElement("span");
      grip.className = "wmGrip";
      grip.dataset.edge = edge;
      grip.onpointerdown = (e) => {
        if (e.button !== 0) return;
        const x = el.offsetLeft,
          y = el.offsetTop,
          w = el.offsetWidth,
          h = el.offsetHeight,
          a = size();
        const minW = Math.min(304, a.x),
          minH = Math.min(206, a.y);
        track(
          e,
          grip,
          (t) => {
            const dx = t.clientX - e.clientX,
              dy = t.clientY - e.clientY;
            let l = x,
              top = y,
              right = x + w,
              bottom = y + h;
            if (edge.includes("w"))
              l = Math.max(0, Math.min(x + w - minW, x + dx));
            if (edge.includes("e"))
              right = Math.min(a.x, Math.max(x + minW, x + w + dx));
            if (edge.includes("n"))
              top = Math.max(0, Math.min(y + h - minH, y + dy));
            if (edge.includes("s"))
              bottom = Math.min(a.y, Math.max(y + minH, y + h + dy));
            Object.assign(el.style, {
              left: l + "px",
              top: top + "px",
              width: right - l + "px",
              height: bottom - top + "px",
            });
          },
          () => {
            if (
              Math.abs(el.offsetWidth - w) + Math.abs(el.offsetHeight - h) >
              15
            )
              pc.layout.resized = el.id;
            changed();
          },
        );
      };
      el.append(grip);
    }
  }
  async function demonstrateDrag(selector, end, label, { aim, wait }) {
    const target = await aim(selector, label, ["Drag"], true);
    const b = target.getBoundingClientRect(),
      d = desk.getBoundingClientRect();
    const x = b.left + b.width / 2,
      y = b.top + b.height / 2,
      [tx, ty] = end(target, d);
    const send = (type, x, y) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          clientX: x,
          clientY: y,
          bubbles: true,
          button: 0,
          cancelable: true,
          pointerId: 98,
        }),
      );
    pointer.classList.add("pressing");
    try {
      send("pointerdown", x, y);
      const count = motion() ? 24 : 2;
      for (let i = 1; i <= count; i++) {
        const px = x + ((tx - x) * i) / count,
          py = y + ((ty - y) * i) / count;
        pointer.style.left = px + "px";
        pointer.style.top = py + "px";
        send("pointermove", px, py);
        await wait(24);
      }
    } finally {
      send("pointerup", tx, ty);
      target.classList.remove("beacon");
      pointer.classList.remove("pressing");
    }
    await wait(480);
  }

  function switchDesk(n) {
    const l = pc.layout;
    if (n < 0 || n > 5) return;
    const here = l.desks[l.desk];
    for (const el of open()) {
      if (
        l.desks.some((other, i) => i !== l.desk && Object.hasOwn(other, el.id))
      )
        continue;
      here[el.id] = !el.hidden;
    }
    if (n === l.desks.length) l.desks.push({});
    l.desk = n;
    dismiss();
    for (const el of open()) el.hidden = !l.desks[n][el.id];
    raiseApp(shown().at(-1)?.id || null);
    changed();
  }
  function taskView() {
    const l = pc.layout;
    const p = panel(
      "wmOverview",
      `<h3>Task view</h3><div>${cards(open().filter((el) => !l.desks.some((d, i) => i !== l.desk && Object.hasOwn(d, el.id)))) || "No open windows on this desktop."}</div>
     <div class="wmDesks">${l.desks.map((_, i) => `<button data-desktop="${i}" aria-pressed="${i === l.desk}">${icon("Monitor", 25)} Desktop ${i + 1}</button>`).join("")}
     ${l.desks.length < 6 ? `<button id="wmNewDesk">${icon("Plus", 25)} New desktop</button>` : ""}</div>`,
    );
    p.querySelectorAll("[data-desktop]").forEach(
      (b) => (b.onclick = () => switchDesk(+b.dataset.desktop)),
    );
    p.querySelectorAll("[data-window]").forEach(
      (b) =>
        (b.onclick = () => {
          dismiss();
          showApp(b.dataset.window);
        }),
    );
    if ($("#wmNewDesk"))
      $("#wmNewDesk").onclick = () => switchDesk(l.desks.length);
  }
  function otherApp() {
    const list = pc.stack.filter(
      (id) =>
        open().includes($("#" + id)) &&
        !pc.layout.desks.some(
          (d, i) => i !== pc.layout.desk && Object.hasOwn(d, id),
        ),
    );
    const id = list.reverse().find((id) => id !== pc.active);
    if (id) {
      showApp(id);
      changed();
    }
  }
  function remember(text) {
    if (!text || !pc?.layout || current()?.app === "password") return;
    pc.layout.clips = [
      text,
      ...pc.layout.clips.filter((s) => s !== text),
    ].slice(0, 8);
  }
  function clipboard() {
    const p = panel(
      "wmClipboard",
      `<b>Clipboard history</b>${pc.layout.clips.map((text, i) => `<button data-clip="${i}">${esc(text.slice(0, 160))}</button>`).join("") || "<p>Copy some practice text first.</p>"}`,
    );
    p.querySelectorAll("button").forEach(
      (b) =>
        (b.onclick = () => {
          pc.text = pc.layout.clips[+b.dataset.clip];
          pc.ribbonCopy = true;
          dismiss();
          if (pc.active === "office" && $("#observation")) {
            pc.layout.historyUsed = true;
            web.paste();
          } else if (pc.active === "notepad") {
            const area = $("#notepad textarea");
            area?.focus();
            document.execCommand("insertText", false, pc.text);
          } else if (current()?.multi)
            multiMessage(
              "Open Word, click on the page and try Clipboard history again.",
            );
        }),
    );
  }
  function commands() {
    const id = pc.active,
      l = pc.layout;
    const list = [
      ["Switch app", ["Alt", "Tab"], otherApp],
      ["Task view", ["Win", "Tab"], taskView],
      ["New desktop", ["Win", "Ctrl", "D"], () => switchDesk(l.desks.length)],
      ["Previous desktop", ["Win", "Ctrl", "←"], () => switchDesk(l.desk - 1)],
      ["Next desktop", ["Win", "Ctrl", "→"], () => switchDesk(l.desk + 1)],
      ["Clipboard history", ["Win", "V"], clipboard],
    ];
    if (id)
      list.push(
        ["Snap left", ["Win", "←"], () => snap(id, "left")],
        ["Snap right", ["Win", "→"], () => snap(id, "right")],
        ["Snap layouts", ["Win", "Z"], () => layoutsFor(id)],
        [
          "Maximise",
          ["Win", "↑"],
          () => {
            if (!$("#" + id).classList.contains("max"))
              resizeWindow($("#" + id));
          },
        ],
        [
          "Restore or minimise",
          ["Win", "↓"],
          () => {
            const el = $("#" + id);
            if (el.classList.contains("max")) resizeWindow(el);
            else if (el.dataset.snap) {
              unplace(el);
              sync();
              changed();
            } else minimiseApp(id);
          },
        ],
      );
    if (l.dual && id)
      for (const [dir, k] of [
        ["right", "→"],
        ["left", "←"],
      ])
        list.push([
          "Move to " + dir + " display",
          ["Win", "Shift", k],
          () => snap(id, dir),
        ]);
    if (["browser", "edgeOther"].includes(id)) list.push(...web.commands(id));
    if (id === "office" && pc.word)
      list.push(["Paste as plain text", ["Ctrl", "Shift", "V"], web.paste]);
    return list;
  }
  function invoke(cmd) {
    const [name, keys, run] = cmd;
    if (current()?.multi === "keyboard" && name !== current().keyGoal) {
      multiMessage(
        "For this round, find the shortcut for " +
          current().keyGoal.toLowerCase() +
          ".",
      );
      return;
    }
    if (current()?.multi === "keyboard") {
      if (name === "Switch app" && pc.active !== "office") {
        multiMessage(
          "Select Reset task. Start in Word and use the on-screen keys to switch to Edge.",
        );
        return;
      }
      pc.layout.viaKeys.push(name);
    }
    run();
    changed();
  }
  function options(tasks) {
    const extra = commands()
      .filter(([name]) => !tasks.some((t) => t[0] === name))
      .map((c) => [c[0], c[1], () => invoke(c)]);
    if (current()?.multi) return [...extra, ...tasks];
    return [...tasks, ...extra];
  }
  function shortcut(e) {
    if (
      !usingSimulator() ||
      !$("#pcLayer").hidden ||
      e.target.closest(".pwField")
    )
      return false;
    if (e.key === "Escape" && $("#wmPopup")) {
      dismiss();
      e.preventDefault();
      return true;
    }
    const k = e.key.toLowerCase();
    if (pc.active === "browser" || pc.active === "edgeOther") {
      if ((e.ctrlKey || e.metaKey) && k === "c" && web.copySelection()) {
        e.preventDefault();
        return true;
      }
      if (e.ctrlKey && /^[1-9]$/.test(k)) {
        e.preventDefault();
        web.select(
          pc.active,
          k === "9" ? web.model(pc.active).tabs.length - 1 : +k - 1,
        );
        return true;
      }
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey) return false;
    const key =
      { arrowleft: "←", arrowright: "→", arrowup: "↑", arrowdown: "↓" }[k] || k;
    const cmd = commands().find(
      ([, keys]) =>
        keys.at(-1).toLowerCase() === key &&
        keys.includes("Win") === e.metaKey &&
        keys.includes("Shift") === e.shiftKey &&
        keys.includes("Ctrl") === e.ctrlKey &&
        keys.includes("Alt") === e.altKey,
    );
    if (!cmd) return false;
    e.preventDefault();
    if (!e.repeat) invoke(cmd);
    return true;
  }
  const maxButton = ".control[title='Maximise'],.control[title='Restore down']";
  desk.addEventListener("pointerover", (e) => {
    const b = e.target.closest(maxButton);
    if (!b || demo || !pc || e.pointerType === "touch") return;
    clearTimeout(hover);
    clearTimeout(leave);
    hover = setTimeout(() => {
      if (b.isConnected && b.matches(":hover") && !demo)
        layoutsFor(b.closest(".pcWindow,#win").id);
    }, 440);
  });
  desk.addEventListener("pointerout", (e) => {
    if (!e.target.closest(maxButton)) return;
    clearTimeout(hover);
    if ($(".wmLayouts")) leave = setTimeout(dismiss, 490);
  });
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.target.closest("#wmPopup")) dismiss();
    },
    true,
  );
  return {
    fresh,
    reset,
    dismiss,
    changed,
    sync,
    bind,
    unplace,
    place,
    snap,
    layoutsFor,
    track,
    demonstrateDrag,
    taskView,
    remember,
    clipboard,
    options,
    shortcut,
    commands,
    invoke,
    appTitle,
  };
})();
