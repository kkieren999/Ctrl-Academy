// Map and feedback share progress with the desktop. Returning to the map never
// resets a run. Only explicit replays start a fresh set of practice files.
const regions = [
  [
    "Operation Boot Up",
    "Take control of the PC and organise your first files.",
    "Folder Fixer",
    "Which method?",
    "quiz()",
  ],
  [
    "Operation File Rescue",
    "Move a batch, recover a draft and publish a PDF.",
    "Recovery Expert",
    "Glitch traps",
    "trap()",
  ],
  [
    "Operation Hand In",
    "Download, investigate and turn in your report.",
    "Rescue Champion",
    "Open lab",
    "startLab()",
  ],
];
let mapY = 0,
  lab = false;
const nextLevel = () => levels.findIndex((_, i) => !complete(i));
const accessible = (i) =>
  school.allowed(i) && (i === nextLevel() || complete(i) || !!state.runs[i]);
function enterStop(i) {
  if (!school.allowed(i))
    return modal(
      "Lesson locked",
      "Your teacher will open this lesson when the class is ready.",
    );
  if (!accessible(i)) {
    const next = nextLevel();
    tone(false);
    return modal(
      "Mission locked",
      `<p>Complete <b>${levels[next][0]}</b> to move further along the path. Bonus missions are always open.</p><button class="primary" onclick="enterStop(${next})">Play ${levels[next][0]} ${icon("ArrowRight")}</button>`,
    );
  }
  if (!state.screenSkill && !state.screenSkipped)
    return screenWarmup(() => briefMission(i));
  briefMission(i);
}
function treasure(j) {
  if (![0, 1, 2].every((n) => complete(3 * j + n))) {
    tone(false);
    return modal(
      "Treasure chest",
      `<p>Complete all three missions in lesson ${j + 1} to collect the <b>${regions[j][2]}</b> badge and 30 bonus coins.</p>`,
    );
  }
  state.chests ??= [];
  const fresh = !state.chests.includes(j);
  if (fresh) {
    state.chests.push(j);
    state.bonus = (state.bonus || 0) + 30;
    save();
    score();
    $("#chest" + j).classList.add("claimed");
    $("#chest" + j + " strong").textContent = "Badge earned";
  }
  modal(
    regions[j][2],
    `<div class="medal">${icon("Medal", 64)}</div><p>${fresh ? "Treasure unlocked! You earned 30 bonus coins." : "You’ve already collected this badge and its 30 coins."}</p><button class="primary" onclick="shop()">Visit the shop</button>`,
  );
  if (fresh) {
    chime("treasure");
    celebration();
  }
}
function mapRegion([title, sub, badge, extra, action], j) {
  const count = [0, 1, 2].filter((i) => complete(j * 3 + i)).length;
  const claimed = state.chests?.includes(j);
  const road =
    "M350 68 C350 139 202 104 202 208 S385 257 385 348 S241 401 241 491 Q241 567 350 574";
  return `<section class="district zone${j}" aria-label="Lesson ${j + 1}">
    <div class="region"><div><small>LESSON 0${j + 1} &nbsp; • &nbsp; 15–20 MIN</small><h2>${title}</h2><p>${sub}</p></div><span class="ring" style="--arc:${count * 120}deg"><b>${count}/3</b></span></div>
    <div class="route">
    <svg class="circuits" viewBox="0 0 700 574" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="currentColor" stroke-width="3" opacity=".16" fill="none">
      <path d="M0 57H75L134 116H197 M0 74H70L126 130H148 M700 281H619L561 339V371 M700 302H629L580 351V400 M0 406H57L108 457V495 M465 41H569L608 80H700"/>
      <circle cx="197" cy="116" r="6"/><circle cx="148" cy="130" r="6"/><circle cx="561" cy="371" r="6"/><circle cx="580" cy="400" r="6"/><circle cx="108" cy="495" r="6"/><circle cx="465" cy="41" r="6"/></g>
      <g fill="none" stroke-linecap="round"><path d="${road}" stroke="#dcdff2" stroke-width="16"/><path d="${road}" stroke="currentColor" opacity=".4" stroke-width="6" stroke-dasharray="2 16"/>
      <path d="M385 348 Q519 337 525 483" stroke="#eda929" stroke-width="6" stroke-dasharray="3 15"/></g>
    </svg>
    <div class="scene guideArt">${byteArt}</div><div class="scene villainArt">${glitchArt}</div>
    ${[0, 1, 2]
      .map((n) => {
        const i = n + j * 3,
          [title, steps] = levels[i],
          done = complete(i),
          active = !done && accessible(i);
        return `<button class="node stop step${n} ${active ? "active" : done ? "done" : "locked"}" id="stop${i}" onclick="enterStop(${i})">
      <b>${icon(active ? "Play" : done ? "Check" : "Lock", 30)}</b>
      <strong>${active ? (state.runs[i]?.step ? "Resume" : "Play") + " · " : ""}${title}</strong>
      <small>${done ? "Replay" : active && state.runs[i]?.step ? state.runs[i].step + " / " + steps.length + " steps" : steps.length + " steps"}</small></button>`;
      })
      .join("")}
    <button id="chest${j}" class="stop loot ${claimed ? "claimed" : count === 3 ? "ready" : ""}" onclick="treasure(${j})"><b>${icon(claimed ? "Medal" : "Gift", 31)}</b><strong>${claimed ? "Badge earned" : count === 3 ? "Open chest" : "Reward chest"}</strong></button>
    <button class="stop sideQuest ${j === 0 ? "bonus" : ""}" onclick="${action}"><b>${icon("Gem", 31)}</b><strong>${extra}</strong><small>Bonus trail</small></button>
    </div></section>`;
}
function missions(follow = false) {
  if (!$("main").hidden && !demo && r) {
    rememberExplorer();
    save();
  }
  const fresh = !$("#map").children.length;
  if (!fresh && !$("#map").hidden) mapY = window.scrollY;
  lab = false;
  document.body.classList.remove("boss", "playing", "inLab");
  $("#awardPage").hidden = true;
  $("#awardPage").replaceChildren();
  dialog.close();
  clearCue();
  closePanels();
  $("main").hidden = true;
  $("#map").hidden = false;
  score();
  const next = nextLevel(),
    end = next < 0;
  const currentLevel = end
    ? -1
    : !complete(state.m) && state.runs[state.m]
      ? state.m
      : next;
  $("#map").innerHTML = `<div class="atlas"><div class="pathway">
  ${regions.map(mapRegion).join("")}
  <div class="finish">${icon("GraduationCap", 44)}<h2>Graduation</h2><p>${end ? "Glitch defeated! Personalise your certificate." : "Complete the nine main missions to earn your certificate."}</p>
  <button class="primary" onclick="certificate()" ${end ? "" : "disabled"}>${icon(end ? "Trophy" : "Lock")}${end ? "Get my certificate" : "Certificate locked"}</button></div></div>
  <div class="rail">
  <section class="dispatch"><div class="badgeLine"><small>YEAR 7 &nbsp; / &nbsp; CTRL ACADEMY</small>${icon("Zap", 19)}</div>
  <h1>Operation<br><em>File Rescue</em></h1>
  <p>${end ? "You rescued the school computer! Collect your rewards or replay any mission." : "Glitch has scrambled the school PC. Join Byte to rescue your files and hand in your assignment."}</p>
  <div class="rowflex"><b>${total()} / 9 missions</b><button class="identity" onclick="locker()">${esc(state.avatar || "🦊")} ${esc(state.agent || "Set nickname")}</button></div>
  <div class="meter">${levels.map((_, i) => '<i class="' + (complete(i) ? "filled" : "") + '"></i>').join("")}</div>
  <div class="intro"><button class="primary" onclick="${end ? "certificate()" : "enterStop(" + currentLevel + ")"}">${end ? "Get certificate" : (state.runs[currentLevel]?.step ? "Continue" : "Start") + " · " + levels[currentLevel][0]} ${icon("ArrowRight")}</button></div>
  ${!end && !state.screenSkill && !state.screenSkipped ? '<p class="note" id="screenTip">Start with Byte’s full screen warm-up · 50 XP</p>' : !end && automaticFullscreen && document.fullscreenEnabled ? '<p class="note" id="screenTip">Missions open in full screen. Press Esc to exit.</p>' : ""}</section>
  <button class="tourLink" onclick="screenWarmup(() => firstSteps())">${icon("MousePointerClick", 26)}<span><b>PC basics</b><small>Full screen, mouse and keyboard</small></span>${icon("ChevronRight")}</button>
  <button class="labLink" onclick="startLab()">${icon("Monitor", 26)}<span><b>Open lab</b><small>Practise on your own desktop</small></span>${icon("ChevronRight")}</button>
  <p class="note">${school.statusText()}</p>
  </div></div>`;
  const focus = end ? $(".finish") : $("#stop" + currentLevel);
  if (follow || (fresh && (end || currentLevel > 0))) {
    focus.scrollIntoView({ block: "center", behavior: "instant" });
    if (follow) {
      animateIn(focus, "unlock");
      chime("map");
    }
  } else window.scrollTo({ top: mapY, behavior: "instant" });
  if (!fresh) animateIn($("#map"));
}
const sounds = {
  step: [523, 659, 784, 1047],
  wrong: [330, 247],
  progress: [622, 830],
  open: [392, 523, 659],
  map: [659, 880],
  tap: [760],
  paste: [420, 630],
  treasure: [659, 784, 988, 1318, 1568],
  level: [523, 659, 784, 1046, 784, 1046, 1318],
  boss: [392, 523, 659, 784, 1047, 1319, 1568, 2093],
  down: [880, 660, 440],
  up: [440, 660, 880],
};
let audio;
function chime(event) {
  if (
    state.muted ||
    demo ||
    school.quiet() ||
    (event === "wrong" && state.mistakes === false)
  )
    return;
  try {
    if (state.volume === 0) return;
    audio ??= new AudioContext();
    audio.resume();
    const light = ["tap", "paste", "map", "down", "up"].includes(event),
      t = audio.currentTime,
      delay = light ? 0.05 : event === "wrong" ? 0.13 : 0.085;
    sounds[event].forEach((hz, i) => {
      const start = t + i * delay,
        osc = audio.createOscillator(),
        gain = audio.createGain();
      osc.type = event === "wrong" ? "triangle" : "sine";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0001, ((light ? 0.028 : 0.075) * (state.volume ?? 70)) / 70),
        start + 0.012,
      );
      const end = start + (light ? 0.115 : event === "wrong" ? 0.21 : 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(end + 0.01);
    });
  } catch {}
}
function tone(good) {
  chime(good ? "step" : "wrong");
}
const motion = () =>
  !state.reduced && !matchMedia("(prefers-reduced-motion: reduce)").matches;
function animateIn(el, style = "enter") {
  if (!motion() || !el || demo) return;
  const frames = {
    fade: [{ opacity: 0.25 }, { opacity: 1 }],
    enter: [
      { opacity: 0.25, transform: "translateY(7px)" },
      { opacity: 1, transform: "none" },
    ],
    unlock: [{ scale: ".87" }, { scale: "1.1" }, { scale: "1" }],
    pulse: [{ scale: "1" }, { scale: "1.14" }, { scale: "1" }],
    shake: [0, -6, 5, -4, 2, 0].map((x) => ({ translate: x + "px 0px" })),
    open: [
      { opacity: 0, scale: ".92", translate: "0 14px" },
      { opacity: 1, scale: "1", translate: "0 0" },
    ],
  };
  el.animate(frames[style], {
    duration: style === "unlock" ? 520 : 270,
    easing: "ease-out",
  });
}
let flashTimeout;
function success(text, partial = false) {
  if (demo) return;
  const flash = $("#success");
  clearTimeout(flashTimeout);
  flash.hidden = false;
  flash.innerHTML = icon("Check", 21) + "<b>" + esc(text) + "</b>";
  flash.getAnimations().forEach((a) => a.cancel());
  if (motion()) {
    flash.animate(
      [
        { opacity: 0, translate: "0 13px" },
        { opacity: 1, translate: "0 0", offset: 0.15 },
        { opacity: 1, translate: "0 0", offset: 0.78 },
        { opacity: 0, translate: "0 -14px" },
      ],
      { duration: 1500, fill: "both" },
    );
    for (let i = 0; i < 12; i++) {
      let dot = document.createElement("i");
      flash.append(dot);
      dot.style.background = ["#ffb417", "#14bd94", "#a583ff", "#f67899"][
        i % 4
      ];
      const a = (i * Math.PI) / 6;
      dot.animate(
        [
          { opacity: 1 },
          {
            opacity: 0,
            transform: `translate(${Math.cos(a) * 126}px,${Math.sin(a) * 62}px) rotate(250deg)`,
          },
        ],
        { duration: 660, fill: "forwards" },
      );
    }
  }
  flashTimeout = setTimeout(() => (flash.hidden = true), 1500);
  chime(partial ? "progress" : "step");
  animateIn($("#score"), "pulse");
  animateIn($("#wallet"), "pulse");
  if (!partial) animateIn($("#lesson"));
}
