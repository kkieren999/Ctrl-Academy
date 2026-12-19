// The assignment is a virtual document. No device file picker or network submission is used.
const mascotSources = {
  click: "assets/mascots/click.png",
  bug: "assets/mascots/bug.png",
  nimbus: "assets/mascots/nimbus.png",
  axo: "assets/mascots/axo.png",
  orbit: "assets/mascots/orbit.png",
  inky: "assets/mascots/inky.png",
  zap: "assets/mascots/zap.png",
  floppy: "assets/mascots/floppy.png",
};
function mascot(key, cls = "", alt = "") {
  return `<img class="mascot ${cls}" src="${mascotSources[key]}" alt="${alt}" />`;
}
const byteArt = mascot("click", "byte", "Byte");
const glitchArt = mascot("bug", "glitch", "Glitch");
// Preserve saved avatar IDs, including those selected before Digital Playground.
const avatars = {
  "🦊": "click",
  "🐼": "axo",
  "🐯": "zap",
  "🐸": "orbit",
  "🐙": "inky",
  "🦉": "nimbus",
  bug: "bug",
  floppy: "floppy",
};
const avatar = (id) => {
  const key = Object.hasOwn(avatars, id) ? avatars[id] : "click";
  return mascot(key, "portrait", { click: "Byte", bug: "Glitch" }[key] || key);
};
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
    "I added fresh practice downloads. Your earlier work is safe. Copy keeps both versions.",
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
  "Draft recovered, working copy saved and PDF published! You’ve earned the Recovery Expert badge.",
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
// Warm-up credit is independent of mission IDs, including on older saves.
function experience(profile) {
  const steps =
    profile.earned?.length ?? profile.steps.reduce((a, b) => a + b, 0);
  return (steps + (profile.screenSkill ? 1 : 0)) * 50 + pathwayXP(profile);
}
const coins = () =>
  experience(state) / 5 +
  total() * 25 +
  (state.bonus || 0) -
  (state.spent || 0);
const coin = '<span class="coin" aria-hidden="true">★</span>';
function payout(xp, amount = xp / 5) {
  if (!xp && !amount) return "";
  return `<div class="acPayout">${xp ? `<span>${icon("Zap", 20)} +${xp} XP</span>` : ""}<span>${coin} +${amount} coins</span></div>`;
}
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
  document.querySelectorAll("[data-coin-count]").forEach((element) => {
    element.textContent = coins();
  });
  $("#locker").innerHTML = icon("Trophy", 17) + "<span>" + rank() + "</span>";
}
function shop() {
  const owned = state.owned || [];
  modal(
    "Rewards shop",
    `<div class="balance">${mascot("zap")}<p><b>${coin} ${coins()} coins</b>Earn coins by completing skills and missions.</p></div>
 <div class="stock">${stock
   .map(([id, title, type, cost], i) => {
     const equipped = state.gear?.[type] === id,
       has = owned.includes(id);
     return `<button class="product ${equipped ? "wearing" : ""}" data-item="${id}" onclick="purchase(${i})" ${!has && coins() < cost ? "disabled" : ""}>
 <div class="swatch ${id}">${type === "Assistant" ? byteArt : type === "Cursor" ? icon("MousePointerClick", 28) : ""}</div>
 <small>${type}</small><b>${title}</b><span>${equipped ? "Unequip" : has ? "Equip" : coin + " " + cost + (coins() >= cost ? " · Buy" : " coins")}</span></button>`;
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
 <form id="identity"><label for="agentName">Agent codename</label><input id="agentName" maxlength="18" placeholder="Choose a nickname" value="${esc(state.agent || "")}" autocomplete="off">
 <p class="note">Use a made-up name. Never enter your real name here.</p>
 <div class="avatars">${Object.keys(avatars)
   .map(
     (x) =>
       `<label><input type="radio" name="avatar" value="${x}" ${(state.avatar || "🦊") === x ? "checked" : ""}><span>${avatar(x)}</span></label>`,
   )
   .join("")}</div>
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
    else if (!$("#hub").hidden) academy.home();
  };
}
function celebration() {
  if (!motion()) return;
  for (let i = 0; i < 14; i++) {
    const dot = document.createElement("i");
    dot.className = "confetti";
    dot.style.cssText = `left:${Math.random() * 100}%;background:${["var(--gold)", "var(--purple)", "var(--mint)", "var(--pink)"][i % 4]};animation-delay:${Math.random() * 0.38}s`;
    dialog.append(dot);
    setTimeout(() => dot.remove(), 2200);
  }
}
const assignmentInfo = [
  [
    "Get the template",
    "Open <b>Edge</b> and download <b>Field Notes.docx</b>.",
    "Download the editable DOCX from the portal. Click Show in folder to find it.",
    "#tasks [title='Microsoft Edge']",
  ],
  [
    "Open the worksheet",
    "Open <b>Field Notes.docx</b> from Downloads.",
    "In Edge, click Show in folder. In Downloads, double-click Field Notes or select it and press Enter.",
    ".files [data-id='90']",
  ],
  [
    "Protect the original",
    "Use <b>Save As</b> in OneDrive. Type <b>Reef Report</b> and keep the .docx ending.",
    "Select File → Save As → Browse. Choose OneDrive and name your copy Reef Report. This keeps the template blank.",
    "#wordFile",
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
    "Choose File → Export → Create PDF/XPS. Publish to OneDrive. A PDF keeps the page layout.",
    "#wordFile",
  ],
  [
    "Upload the right copy",
    "Return to <b>Edge</b>. Attach <b>Reef Report.pdf</b> from OneDrive.",
    "Click Attach file, choose OneDrive, select the PDF and click Open. Then check its name.",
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
    "Read the <b>receipt</b>. Which filename and status does it confirm?",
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
  if (!demo) $("#publishNotice")?.remove();
  r.phase = (r.phase || 0) + 1;
  if (demo) drawAssignment(r.phase === 8 ? -1 : r.phase);
  else if (!activity && state.m === 5 && r.phase === 4) {
    lesson();
    render();
    success("Report saved · Now make a PDF", true);
  } else advance();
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
