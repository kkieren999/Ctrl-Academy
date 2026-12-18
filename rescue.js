// The assignment is a virtual document. No device file picker or network submission is used.
const byteArt = '<img class="byte" src="assets/bot.svg" alt="Byte">';
const glitchArt = '<img class="glitch" src="assets/glitch.svg" alt="Glitch">';
const missionsText = [
  [
    "Glitch scattered the school files. Let’s build a safe home for them. A folder holds files and other folders.",
    "I put everything in one folder called STUFF. What’s wrong with that?",
  ],
  [
    "Glitch scrambled the names. The letters after the dot tell Windows which type of file to open.",
    "I call this masterpiece final_FINAL_42.",
  ],
  [
    "Three Science files escaped! Move them together if you can spot all three.",
    "I hid a rainforest between your worksheets.",
  ],
  [
    "Use the clipboard to carry files between folders. Cut prepares a move. Paste finishes it.",
    "You can move two at once? That seems unfair.",
  ],
  [
    "We need a backup. Copy keeps the original safe when you paste a second version.",
    "Two versions? Which one is the original?",
  ],
  [
    "Let’s test recovery before Glitch strikes again. Deleted local files can often be restored.",
    "That draft is gone forever. Probably.",
  ],
  [
    "Grab your Biology resources from the school portal. A download travels from a website to your computer.",
    "A PDF? I thought that stood for Pretty Disorganised Files.",
  ],
  [
    "Hunt for the lost photo. Sort by Type or use Search to narrow the list.",
    "You’ll never find one picture among all those files.",
  ],
  [
    "Glitch has locked the assignment. Organise Downloads, then get your field report through the portal.",
    "I bet you’ll forget to press Submit!",
  ],
];
const victory = [
  "Year 7 has a home again. Now we need to make the names useful.",
  "The filenames make sense again. Glitch left one more mess in Downloads.",
  "The school folders are back online. You’ve earned the Folder Fixer badge!",
  "You moved the whole batch. Let’s protect the originals next.",
  "The backups are safe. Now for a recovery drill.",
  "Draft recovered and working copy saved! You’ve earned the Recovery Expert badge.",
  "The Biology worksheet is safe. One more hunt before our final showdown.",
  "Photo recovered. Glitch has taken over the school portal!",
  "Submission confirmed. Glitch is out of the system. The portal is secure!",
];
const rank = () =>
  total() === 9
    ? "Rescue Champion"
    : [3, 4, 5].every(complete)
      ? "Recovery Expert"
      : [0, 1, 2].every(complete)
        ? "Folder Fixer"
        : "Rookie";
const coins = () =>
  state.earned.length * 10 +
  total() * 25 +
  (state.bonus || 0) -
  (state.spent || 0);
const coin = '<span class="coin" aria-hidden="true">★</span>';
const stock = [
  ["sky", "Aurora", "Wallpaper", 60],
  ["space", "Starfield", "Wallpaper", 100],
  ["dawn", "Sunset", "Wallpaper", 80],
  ["mint", "Mint Byte", "Assistant", 50],
  ["gold", "Golden Byte", "Assistant", 150],
  ["coral", "Coral Byte", "Assistant", 80],
  ["night", "Dark Explorer", "Theme", 120],
  ["laser", "Neon pointer", "Cursor", 60],
];
function applyGear() {
  document.body.dataset.gear = Object.values(state.gear || {}).join(" ");
  $("#wallet").innerHTML = coin + coins();
  $("#locker").innerHTML = icon("Trophy", 17) + "<span>" + rank() + "</span>";
}
function shop() {
  const owned = state.owned || [];
  modal(
    "Rewards shop",
    `<p class="balance">${coin} ${coins()} coins · 10 per step + 25 per level</p>
 <div class="stock">${stock
   .map(([id, title, type, cost], i) => {
     const equipped = state.gear?.[type] === id,
       has = owned.includes(id);
     return `<button class="product ${equipped ? "wearing" : ""}" data-item="${id}" onclick="purchase(${i})" ${!has && coins() < cost ? "disabled" : ""}>
 <div class="swatch ${id}">${type === "Assistant" ? byteArt : type === "Cursor" ? icon("MousePointerClick", 28) : ""}</div>
 <small>${type}</small><b>${title}</b><span>${equipped ? "Unequip" : has ? "Equip" : coin + " " + cost + " · Buy"}</span></button>`;
   })
   .join(
     "",
   )}</div><p class="note">Purchases equip instantly on your practice desktop. Spend coins without losing XP.</p>`,
  );
}
function purchase(i) {
  const [id, , type, cost] = stock[i];
  state.owned ??= [];
  state.gear ??= {};
  if (!state.owned.includes(id)) {
    if (coins() < cost) return;
    state.spent = (state.spent || 0) + cost;
    state.owned.push(id);
  }
  state.gear[type] = state.gear[type] === id ? "" : id;
  save();
  applyGear();
  tone(true);
  shop();
}
function locker() {
  modal(
    "Agent locker",
    `<p>${rank()} · ${total()} of 9 levels rescued</p>
 <form id="identity"><label>Agent codename</label><input maxlength="18" placeholder="Choose a nickname" value="${esc(state.agent || "")}" autocomplete="off">
 <p class="note">Use a made-up name. It saves in this browser.</p>
 <div class="avatars">${["🦊", "🐼", "🐯", "🐸", "🐙", "🦉"].map((x, i) => `<label><input type="radio" name="avatar" value="${x}" ${(state.avatar || "🦊") === x ? "checked" : ""}><span>${x}</span></label>`).join("")}</div>
 <button class="primary">Save agent</button></form>
 <div class="badges">${["Folder Fixer", "Recovery Expert", "Rescue Champion"].map((n, i) => `<div>${icon([0, 1, 2].every((j) => complete(3 * i + j)) ? "Trophy" : "Lock", 18)} ${n}</div>`).join("")}</div>`,
  );
  $("#identity").onsubmit = (e) => {
    e.preventDefault();
    state.agent = $("#identity input").value.trim();
    state.avatar = new FormData(e.target).get("avatar");
    save();
    dialog.close();
    if (!$("#map").hidden) missions();
  };
}
function celebration() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 34; i++) {
    const dot = document.createElement("i");
    dot.className = "confetti";
    dot.style.cssText = `left:${Math.random() * 100}%;background:${["#ffb300", "#7453fa", "#08cca1", "#ff4877"][i % 4]};animation-delay:${Math.random() * 0.38}s`;
    dialog.append(dot);
    setTimeout(() => dot.remove(), 2200);
  }
}
const assignmentInfo = [
  [
    "Get the template",
    "Open <b>Edge</b> and download <b>Field Notes.docx</b>.",
    "A DOCX is editable. Download the template from the portal.",
    "#tasks [title='Microsoft Edge']",
  ],
  [
    "Open the worksheet",
    "Open <b>Field Notes.docx</b> from Downloads.",
    "Double-click the file or select it and press Enter.",
    ".files [data-id='90']",
  ],
  [
    "Protect the original",
    "Use <b>Save As</b> to create <b>Reef Report.docx</b> in <b>OneDrive</b>.",
    "Downloads is local here. OneDrive normally syncs across devices. Save As creates a separate copy.",
    "#saveAs",
  ],
  [
    "Finish your report",
    "Type <b>Coral</b> in the observation box. Save your changes.",
    "Click Save in Word to update the open file.",
    "#observation",
  ],
  [
    "Export a PDF",
    "Export <b>Reef Report.pdf</b> to OneDrive for your teacher.",
    "PDF keeps the page layout. Keep your editable DOCX as well.",
    "#exportPDF",
  ],
  [
    "Upload the right copy",
    "Return to <b>Edge</b>. Attach <b>Reef Report.pdf</b> from OneDrive.",
    "An upload goes from your device to the portal. Check the extension before attaching.",
    "#tasks [title='Microsoft Edge']",
  ],
  [
    "Hand it in",
    "Check the attached filename, then press <b>Submit</b>.",
    "Uploading is only the first part. Look for a submission receipt.",
    "#handIn",
  ],
  [
    "Check the receipt",
    "Check that the portal says <b>Submitted</b> and shows your PDF. Confirm the receipt.",
    "A receipt is evidence that the portal accepted your work.",
    "#confirmReceipt",
  ],
];
function assignmentSteps(length) {
  return assignmentInfo
    .slice(0, length)
    .map(([title, body, tip, focus], i) => ({
      title,
      body,
      tip,
      focus,
      method: [
        "Download",
        "File Explorer",
        "Save As",
        "Save",
        "Export",
        "Upload",
        "Submit",
        "Receipt",
      ][i],
      kind: "assignment",
      phase: i,
      where: () => r.loc,
      ok: () => r.phase > i,
    }));
}
function phase() {
  return current()?.kind === "assignment" ? current().phase : -1;
}
function progressAssignment() {
  clearCue();
  r.phase = (r.phase || 0) + 1;
  if (demo) drawAssignment(r.phase === 8 ? -1 : r.phase);
  else advance();
}
function getTemplate() {
  if (phase() !== 0) return;
  dialog.close();
  r.files.unshift({ id: 90, name: "Field Notes.docx", p: "down" });
  r.loc = "down";
  sel = [];
  query = "";
  win.hidden = false;
  render();
  progressAssignment();
}
function openTemplate() {
  if (phase() === 1) {
    win.hidden = false;
    progressAssignment();
  }
}
function officeButton(id, title, fn) {
  return `<button id="${id}" onclick="${fn}">${title}</button>`;
}
function drawAssignment(i = phase()) {
  const panel = $("#office");
  const opening = panel.hidden;
  panel.hidden = i < 2;
  win.inert = i >= 2 && !(i === 5 && !r.portalOpen);
  panel.innerHTML = "";
  syncDesktop();
  if (panel.hidden) return;
  const word = i < 5;
  panel.className =
    (word ? "wordApp" : "schoolApp") +
    (panel.classList.contains("max") ? " max" : "");
  panel.innerHTML = `<div class="windowTop">${img(word ? "winWord" : "edge")}${word ? (i === 2 ? "Field Notes.docx" : "Reef Report.docx") + " · Word" : "School portal · Microsoft Edge"}${officeControls()}</div>
 ${
   word
     ? `<div class="ribbon">${officeButton("saveDoc", icon("CheckCircle2") + "Save", "saveReport()")}${officeButton("saveAs", icon("FileText") + "Save As", "saveDialog()")}${officeButton("exportPDF", icon("Download") + "Export PDF", "exportReport()")}</div>
 <section class="sheet"><label>Year 7 Science &nbsp; / &nbsp; Field notes</label><h2>Life on the reef</h2>
 <p>You spotted a colony of tiny animals that build the reef. Record the observation below.</p>
 <label for="observation">What did you observe?</label>
 <input id="observation" placeholder="Type your observation" maxlength="36" ${i !== 3 ? "readonly" : ""} value="${i === 4 ? "Coral" : esc(r.draft || "")}">
 <div class="docStatus">${i === 2 ? "Downloads · Original template" : i === 3 ? "OneDrive · Working copy" : "OneDrive · Saved"}</div>
 </section>`
     : `${edgeBar()}<div class="portalBar">School portal &nbsp; / &nbsp; Science &nbsp; / &nbsp; Assignments</div><section class="sheet">
 <label>${i === 7 ? "✓ Submitted" : i === 6 ? "Draft · Not submitted" : "Awaiting upload"}</label>
 <h2>Life on the reef</h2><p>Hand in one PDF of your field report.</p>
 ${i >= 6 ? '<div class="attachment">' + icon("FileText") + " Reef Report.pdf</div>" : ""}
 ${i === 5 ? officeButton("attach", "Attach file", "pickUpload()") : i === 6 ? officeButton("handIn", "Submit", "progressAssignment()") : "<p>Receipt " + esc(r.receipt || "FR-709") + " · Science</p>" + officeButton("confirmReceipt", "Confirm receipt", "progressAssignment()")}
 </section>`
 }`;
  if (i === 5 && !r.portalOpen) panel.hidden = true;
  bindWindow(panel, $(".windowTop"));
  if (opening && !panel.hidden) {
    fitWindows();
    animateIn(panel, "open");
  }
  syncDesktop();
  if (i === 3)
    $("#observation").oninput = (e) => {
      r.draft = e.target.value;
      save();
    };
  if (i === 7 && !demo && !r.receipt) {
    r.receipt = "FR-" + String(Date.now()).slice(-6);
    save();
    drawAssignment(7);
  }
}
function saveDialog() {
  if ($("#savePrompt")) return;
  if (phase() !== 2)
    return correction(
      "Keep editing this copy",
      "Use Save to update this file.",
    );
  $("#office").insertAdjacentHTML(
    "beforeend",
    `<form id="savePrompt" class="picker"><h3>Save As</h3><label>Location<select id="savePlace"><option value="down">Downloads</option><option value="docs">Documents</option><option value="cloud">OneDrive</option></select></label><label>File name<input id="saveName" maxlength="60" value="Field Notes.docx"></label><div class="rowflex"><button type="button" onclick="drawAssignment()">Cancel</button><button id="confirmSave">Save</button></div></form>`,
  );
  $("#savePrompt").onsubmit = (e) => {
    e.preventDefault();
    saveCopy();
  };
  $("#saveName").focus();
  $("#saveName").setSelectionRange(0, 11);
}
function saveCopy() {
  const input = $("#saveName").value.trim();
  if ($("#savePlace").value !== "cloud")
    return correction(
      "Choose OneDrive",
      "Glitch can reach the local copy. Select OneDrive in Location.",
    );
  if (!/^reef report(\.docx)?$/i.test(input))
    return correction(
      "Check the filename",
      "Type Reef Report. Keep the .docx extension.",
    );
  r.files.push({ id: 91, p: "cloud", name: "Reef Report.docx" });
  progressAssignment();
}
function saveReport() {
  if (phase() === 2)
    return correction(
      "Save a new copy",
      "Use Save As so the original stays blank.",
    );
  if (phase() !== 3)
    return correction(
      "Already saved",
      "Choose Export PDF to make a copy for submission.",
    );
  if ($("#observation").value.trim().toLowerCase() !== "coral")
    return correction(
      "Check your observation",
      "Type Coral, then save your work.",
    );
  file(91).content = "Coral";
  r.draft = "Coral";
  progressAssignment();
}
function exportReport() {
  if (phase() !== 4) return correction("Save your report first", current().tip);
  r.files.push({
    id: 92,
    p: "cloud",
    name: "Reef Report.pdf",
    content: file(91).content,
  });
  r.portalOpen = false;
  win.hidden = false;
  r.loc = "cloud";
  query = "";
  sel = [];
  render();
  progressAssignment();
}
function attachmentList(place) {
  return (
    r.files
      .filter((f) => !f.dir && f.p === place)
      .map(
        (f) =>
          `<button onclick="attachFile(${f.id})" data-upload="${f.id}">${glyph(f.id)} ${esc(f.name)}</button>`,
      )
      .join("") || "This folder has no documents."
  );
}
function pickUpload(place = "down") {
  $(".picker")?.remove();
  $("#office").insertAdjacentHTML(
    "beforeend",
    `<section class="picker"><h3>Open · Attach file</h3><div class="rowflex">${["down", "cloud", "docs"].map((id) => `<button class="${place === id ? "here" : ""}" id="pick-${id}" onclick="pickUpload('${id}')">${name(id)}</button>`).join("")}</div><div class="uploadList">${attachmentList(place)}</div><button onclick="drawAssignment()">Cancel</button></section>`,
  );
}
function attachFile(id) {
  if (id !== 92 || !file(id)?.content)
    return correction(
      "Glitch left a decoy",
      "Choose the PDF in OneDrive. The DOCX is your working copy.",
    );
  r.attachment = id;
  progressAssignment();
}
function assignmentPortal() {
  if (phase() === 0)
    return edgePage(
      "Year 7 Science · Life on the reef",
      '<button id="getTemplate" class="choice" onclick="getTemplate()">' +
        icon("Download") +
        ' Field Notes.docx <span class="space"></span> Download</button>',
    );
  if (phase() >= 5) {
    r.portalOpen = true;
    drawAssignment();
    save();
    clearCue();
    return;
  }
  if (phase() >= 2) drawAssignment();
  correction("Back to the worksheet", current().tip);
}

const traps = [
  [
    "I changed report.docx to report.pdf. Easy!",
    "Does renaming the extension convert the file?",
    ["Yes, the name determines the format", "No, export it as a PDF"],
    1,
    "The extension helps apps recognise a format. Export creates a real PDF.",
  ],
  [
    "I downloaded the same worksheet twice. Delete the older one!",
    "Which copy should you keep?",
    [
      "Compare the contents and save the completed version",
      "Always keep the newest download",
    ],
    0,
    "A new download can be blank. Check your work before removing a duplicate.",
  ],
  [
    "My 18 MB video fits through a 5 MB upload limit, right?",
    "Which file is small enough?",
    ["Footage.mp4 · 18 MB", "Notes.pdf · 840 KB", "Archive.zip · 1 GB"],
    1,
    "About 1,000 KB make 1 MB. Always check the upload limit.",
  ],
  [
    "I put the lesson resources in a ZIP file.",
    "How can you work on the resources?",
    [
      "Change .zip to .docx",
      "Keep downloading the archive",
      "Extract All to a folder, then edit the copies",
    ],
    2,
    "A ZIP archive packages files together. Extract the files first.",
  ],
  [
    "I need an essay from last Friday. There are 40 versions!",
    "What will narrow the search?",
    ["Search for the topic and sort by Date modified", "Sort by file size"],
    0,
    "Search filters the names. Date modified helps you find the right version.",
  ],
  [
    "I turned off Wi-Fi just as you saved.",
    "How can you tell if your cloud file reached another computer?",
    [
      "It must have synced because you clicked Save",
      "Reconnect and check sync status, then verify the cloud copy",
    ],
    1,
    "Cloud sync can pause. A local save alone does not confirm an upload.",
  ],
];
function trap(i = 0) {
  const [line, q, choices, answer, why] = traps[i];
  modal(
    "Glitch traps",
    `<label>Optional · ${i + 1} of ${traps.length}</label><div class="speech">${glitchArt}<span><b>Glitch</b> ${line}</span></div><p>${q}</p>${choices.map((c) => '<button class="choice">' + c + "</button>").join("")}<p id="reason" role="status"></p>`,
  );
  const options = dialog.querySelectorAll(".choice");
  options.forEach(
    (b, j) =>
      (b.onclick = () => {
        const right = answer === j;
        tone(right);
        b.classList.add(right ? "right" : "retry");
        b.disabled = true;
        $("#reason").textContent = "Byte · " + why;
        if (!right) return;
        options.forEach((el) => (el.disabled = true));
        state.traps ??= [];
        if (!state.traps.includes(i)) {
          state.traps.push(i);
          state.bonus = (state.bonus || 0) + 5;
          $("#reason").textContent += " +5 coins!";
          save();
          applyGear();
        }
        dialog.insertAdjacentHTML(
          "beforeend",
          i + 1 < traps.length
            ? `<button class="primary" onclick="trap(${i + 1})">Next trap</button>`
            : '<button class="primary" onclick="dialog.close()">Back to map</button>',
        );
      }),
  );
}

function edgeBar() {
  return `<div class="edgePath">${icon("Lock", 14)} school.example / Year 7 / Science <small>Simulation</small></div>`;
}
function edgePage(title, html) {
  modal(
    "School portal",
    `<div class="edgeHead">${img("edge")} School portal · Microsoft Edge</div>${edgeBar()}<div class="portalBar">School portal &nbsp; / &nbsp; Year 7</div>
    <div class="resource"><label>Class materials</label><h3>${title}</h3>${html}
    <p>Download a practice copy to the Downloads folder on this PC.</p></div>`,
  );
  dialog.classList.add("edgeDialog");
}
