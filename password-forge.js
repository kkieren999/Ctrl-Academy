// Password Forge is an original, offline, fictional-key puzzle.
// Entries exist only in ephemeral per-tab memory, never in application saves.
const passwordForge = (() => {
  const blueprints = [
    { call: "NOVA", words: ["cedar", "amber"], sum: 14, direction: "East", code: "E" },
    { call: "PICO", words: ["maple", "indigo"], sum: 15, direction: "West", code: "W" },
    { call: "ORBIT", words: ["birch", "silver"], sum: 16, direction: "South", code: "S" },
  ];
  const stages = [
    { name: "Call sign", detail: "Identify the vault and build a long key." },
    { name: "Cargo manifest", detail: "Add both of the assigned cargo words." },
    { name: "Signal circuit", detail: "Tune the digits to the target signal." },
    { name: "Routing desk", detail: "Give the key its route and connector tags." },
    { name: "Maintenance stamp", detail: "Separate the digits and rotate the stamp." },
    { name: "Final seal", detail: "Fit the key into the vault and calculate its seal." },
  ];
  let sessions = new WeakMap();
  const liveStates = new Set();
  const fresh = (variant = 0) => ({
    variant, stage: 0, value: "", done: false, hint: false,
  });
  function session(tab) {
    if (!sessions.has(tab)) {
      const state = fresh();
      sessions.set(tab, state);
      liveStates.add(state);
    }
    return sessions.get(tab);
  }
  const digits = (value) => [...value.matchAll(/[0-9]/g)].map((match) => Number(match[0]));
  const digitSum = (value) => digits(value).reduce((sum, n) => sum + n, 0);
  const prefix = (value) => value.split("~")[0];
  const seal = (value) => "ABCDEF"[prefix(value).length % 6];
  const stamp = (call) => [...call.slice(-2)].reverse().join("");
  const hasWord = (value, word) =>
    new RegExp("(^|[^a-z])" + word + "($|[^a-z])", "i").test(value);
  function rules(blueprint) {
    return [
      {
        text: "Begin with " + blueprint.call + "-",
        test: (s) => s.startsWith(blueprint.call + "-"),
      },
      {
        text: "Use at least 12 characters",
        test: (s) => s.length >= 12,
      },
      {
        text: "Include the cargo word " + blueprint.words[0],
        test: (s) => hasWord(s, blueprint.words[0]),
      },
      {
        text: "Include the cargo word " + blueprint.words[1],
        test: (s) => hasWord(s, blueprint.words[1]),
      },
      {
        text: "Use exactly three different digits",
        test: (s) => digits(s).length === 3 && new Set(digits(s)).size === 3,
      },
      {
        text: "Make the digits add up to " + blueprint.sum,
        test: (s) => digitSum(s) === blueprint.sum,
      },
      {
        text: "Include one @ marker, followed by " + blueprint.code + " (" + blueprint.direction + ")",
        test: (s) => (s.match(/@/g) || []).length === 1 && s.includes("@" + blueprint.code),
      },
      {
        text: "Use both connector marks _ and /",
        test: (s) => s.includes("_") && s.includes("/"),
      },
      {
        text: "Separate every digit (no adjacent digits)",
        test: (s) => !/[0-9]{2}/.test(s),
      },
      {
        text: "Add : followed by the last two call-sign letters in reverse",
        test: (s) => s.includes(":" + stamp(blueprint.call)),
      },
      {
        text: "Keep the whole key between 26 and 48 characters",
        test: (s) => s.length >= 26 && s.length <= 48,
      },
      {
        text: "Finish with one ~ and seal letter A–F, based on the prefix length modulo 6",
        test: (s) => (s.match(/~/g) || []).length === 1 && s.endsWith("~" + seal(s)),
      },
    ];
  }
  function hint(state) {
    const b = blueprints[state.variant];
    return [
      "Type " + b.call + "- first, then add any invented letters until your key is long enough.",
      "Separate " + b.words.join(" and ") + " with punctuation, so each word is a separate token.",
      "Think of three different single digits that total " + b.sum + ". Their order does not matter.",
      "The route marker is @" + b.code + ". You can use _ and / between the existing pieces.",
      "Put punctuation between the digits; keep the same three digits. The stamp is :" + stamp(b.call) + ".",
      "Count the characters before the ~. Divide by 6 and take the remainder: 0 = A, 1 = B, 2 = C, 3 = D, 4 = E, 5 = F. With your current prefix the seal is ~" + seal(state.value) + ".",
    ][state.stage];
  }
  function render() {
    return `<div class="forgePage">
      <div class="forgeHeader">
        <div class="forgeBrand">${icon("KeyRound", 25)} <div><strong>Password Forge</strong><small>Signal Vault · an offline puzzle</small></div></div>
        <span class="forgeMission" data-forge-mission></span>
      </div>
      <div class="forgeContent">
        <section class="forgeIntro">
          <div><h1>Crack the vault.</h1><p>Craft a fictional access key. Every new lock adds two conditions; keep the previous ones satisfied.</p></div>
          <div class="forgeEmblem" aria-hidden="true">${icon("ShieldCheck", 55)}</div>
        </section>
        <div class="forgeProgress" aria-label="Vault lock progress" data-forge-progress></div>
        <div class="forgeGrid">
          <section class="forgeWorkbench">
            <div class="forgeCardHead"><h2 data-forge-heading></h2><span data-forge-meter></span></div>
            <p data-forge-detail class="forgeDetail"></p>
            <label class="forgeLabel">Your fictional key
              <span class="pwField forgeField"><input class="forgeInput" type="text" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore placeholder="Start typing an invented key"></span>
            </label>
            <div class="forgeStats"><span data-forge-length></span><span data-forge-digits></span></div>
            <div class="forgePrivacy">${icon("Info", 15)} Never use a real password. This key stays in this tab for the current session.</div>
            <div class="forgeActions">
              <button type="button" class="forgeAdvance" data-forge-advance></button>
              <button type="button" class="forgeSecondary" data-forge-hint>${icon("Lightbulb", 17)} Get a clue</button>
              <button type="button" class="forgeSecondary" data-forge-reset>${icon("RotateCcw", 17)} Restart</button>
            </div>
            <p class="forgeHint" data-forge-hint-text hidden></p>
            <div class="forgeWin" data-forge-win role="status" hidden>
              ${icon("ShieldCheck", 32)} <div><strong>Vault unlocked!</strong><p>All twelve conditions passed. Try a new blueprint for a different key.</p></div>
              <button type="button" class="forgeAdvance" data-forge-next>Next blueprint ${icon("ArrowRight", 16)}</button>
            </div>
          </section>
          <section class="forgeChecklist">
            <div class="forgeCardHead"><h2>Active conditions</h2><span data-forge-total role="status"></span></div>
            <div class="forgeRules" data-forge-rules></div>
          </section>
        </div>
        <p class="forgeFoot">Puzzle rules are for fun, not real password requirements. No XP or account changes.</p>
      </div>
    </div>`;
  }
  function bind(root, tab) {
    let state = session(tab);
    const get = (key) => root.querySelector("[data-forge-" + key + "]");
    const input = root.querySelector(".forgeInput");
    const advance = get("advance");
    const hintButton = get("hint");
    function update() {
      const b = blueprints[state.variant];
      const active = rules(b).slice(0, (state.stage + 1) * 2);
      const checks = active.map((rule) => rule.test(state.value));
      const passed = checks.filter(Boolean).length;
      get("mission").textContent = "Blueprint " + (state.variant + 1) + " of " + blueprints.length;
      get("heading").textContent = state.done ? "Key accepted" : stages[state.stage].name;
      get("detail").textContent = state.done ? "The vault is open. Your puzzle key is complete." : stages[state.stage].detail;
      get("meter").textContent = state.done ? "Complete" : "Lock " + (state.stage + 1) + " / " + stages.length;
      get("progress").innerHTML = stages.map((stage, i) => {
        const satisfied = (state.done || i < state.stage) && checks[i * 2] && checks[i * 2 + 1];
        const status = satisfied ? "passed" : i === state.stage ? "active" : i < state.stage ? "review" : "locked";
        return `<div class="forgeStep ${status}" ${i === state.stage && !state.done ? 'aria-current="step"' : ""}><span>${satisfied ? icon("Check", 15) : i + 1}</span><small>${stage.name}</small></div>`;
      }).join("");
      get("rules").innerHTML = active.map((rule, i) =>
        `<div class="forgeRule ${checks[i] ? "met" : "pending"}"><span class="forgeRuleIcon">${icon(checks[i] ? "CheckCircle2" : "Lock", 19)}</span><div><strong>${esc(rule.text)}</strong><small>${checks[i] ? "Satisfied" : i < state.stage * 2 ? "Needs review" : "Not yet satisfied"}</small></div></div>`
      ).join("");
      get("length").textContent = state.value.length + " characters";
      get("digits").textContent = "Digit total: " + digitSum(state.value);
      get("total").textContent = passed + " / " + active.length + " met";
      advance.disabled = state.done || passed !== active.length;
      advance.hidden = state.done;
      advance.innerHTML = (state.stage === stages.length - 1 ? "Unlock vault" : "Open next lock") + icon("ArrowRight", 18);
      hintButton.hidden = state.done;
      hintButton.setAttribute("aria-expanded", String(state.hint));
      get("hint-text").hidden = !state.hint || state.done;
      get("hint-text").textContent = state.hint && !state.done ? hint(state) : "";
      get("win").hidden = !state.done;
      input.readOnly = state.done;
      input.setAttribute("aria-invalid", "false");
    }
    function reset(next = false) {
      const variant = next ? (state.variant + 1) % blueprints.length : state.variant;
      state.value = "";
      liveStates.delete(state);
      state = fresh(variant);
      sessions.set(tab, state);
      liveStates.add(state);
      input.value = "";
      update();
      input.focus();
    }
    input.value = state.value;
    input.oninput = () => {
      state.value = input.value;
      update();
    };
    input.onkeydown = (event) => {
      event.stopPropagation();
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        if (!advance.disabled) advance.click();
      }
    };
    for (const event of ["copy", "cut", "paste", "contextmenu", "dragstart", "drop"]) {
      input.addEventListener(event, (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
    }
    advance.onclick = () => {
      if (!rules(blueprints[state.variant]).slice(0, (state.stage + 1) * 2).every((rule) => rule.test(state.value))) return;
      if (state.stage === stages.length - 1) state.done = true;
      else state.stage++;
      state.hint = false;
      update();
      if (state.done) get("next").focus();
      else input.focus();
    };
    hintButton.onclick = () => { state.hint = !state.hint; update(); };
    get("reset").onclick = () => reset();
    get("next").onclick = () => reset(true);
    update();
  }
  function forget(tab) {
    const state = sessions.get(tab);
    if (state) {
      state.value = "";
      liveStates.delete(state);
    }
    sessions.delete(tab);
  }
  function clear() {
    for (const state of liveStates) state.value = "";
    liveStates.clear();
    sessions = new WeakMap();
    for (const input of document.querySelectorAll(".forgeInput")) input.value = "";
  }
  window.addEventListener("pagehide", clear);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && lab && pc)
      for (const id of ["browser", "edgeOther"])
        if (web.model(id).tabs.length) web.render(id);
  });
  return { render, bind, forget, clear };
})();
