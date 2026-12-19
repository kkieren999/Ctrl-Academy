// Password Forge is an original offline puzzle. Entries are ephemeral: no save or network.
const passwordForge = (() => {
  const dispatch = [
    ["QP", "TG", "HB"],
    ["XR", "ML", "AD"],
    ["VK", "NY", "CW"],
  ];
  const blueprints = [
    { call: "NOVA", words: ["cedar", "amber"], sum: 14, direction: "East", code: "E", row: 1, col: 2, pulse: "rx" },
    { call: "PICO", words: ["maple", "indigo"], sum: 15, direction: "West", code: "W", row: 1, col: 1, pulse: "km" },
    { call: "ORBIT", words: ["birch", "silver"], sum: 16, direction: "South", code: "S", row: 2, col: 0, pulse: "zt" },
  ];
  let sessions = new WeakMap();
  const liveStates = new Set();
  const fresh = (variant = 0) => ({
    variant, unlocked: 1, value: "", done: false, hint: false,
  });
  function session(tab) {
    if (!sessions.has(tab)) {
      const state = fresh();
      sessions.set(tab, state);
      liveStates.add(state);
    }
    return sessions.get(tab);
  }
  const digits = (s) => [...s.matchAll(/[0-9]/g)].map((m) => Number(m[0]));
  const digitSum = (s) => digits(s).reduce((sum, n) => sum + n, 0);
  const prefix = (s) => s.split("~")[0];
  const seal = (s) => "ABCDEF"[(prefix(s).length + digitSum(prefix(s))) % 6];
  const stamp = (call) => [...call.slice(-2)].reverse().join("");
  const count = (s, ch) => [...s].filter((c) => c === ch).length;
  const hasWord = (s, word) =>
    new RegExp("(^|[^a-z])" + word + "($|[^a-z])", "i").test(s);
  const uppercase = (s) => (prefix(s).match(/[A-Z]/g) || []).length;
  function board(b) {
    return `<div class="forgeBoardWrap"><div class="forgeBoardLabel">Dispatch: row ${"ABC"[b.row]}, column ${b.col + 1}</div>
      <table class="forgeBoard" aria-label="Dispatch board"><thead><tr><th></th>${[1,2,3].map(n => `<th scope="col">${n}</th>`).join("")}</tr></thead><tbody>
      ${dispatch.map((row, i) => `<tr><th scope="row">${"ABC"[i]}</th>${row.map(code => `<td>${code}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function rules(b) {
    const bay = "[" + dispatch[b.row][b.col] + "]";
    const cargo = [...b.words].sort().join("+");
    const echo = "!" + b.pulse + "!" + b.pulse;
    return [
      { name: "Call sign", detail: "Start your key with " + b.call + "-.", test: s => s.startsWith(b.call + "-"), hint: () => "Type the call sign followed by a hyphen." },
      { name: "Key blank", detail: "Build a key at least 12 characters long.", test: s => s.length >= 12, hint: () => "Add some made-up letters or symbols after the call sign." },
      { name: "First cargo", detail: "Include the word " + b.words[0] + " as a separate token.", test: s => hasWord(s, b.words[0]), hint: () => "Use punctuation to separate the cargo word from other letters." },
      { name: "Second cargo", detail: "Include the word " + b.words[1] + " as a separate token.", test: s => hasWord(s, b.words[1]), hint: () => "The two cargo words must both remain in the key." },
      { name: "Three signals", detail: "Use exactly three digits, and make all three different.", test: s => digits(s).length === 3 && new Set(digits(s)).size === 3, hint: () => "Pick three different single numbers from 0 to 9." },
      { name: "Power budget", detail: "Together, the three digits must add up to " + b.sum + ".", test: s => digitSum(s) === b.sum, hint: () => "Change the digits but keep three distinct values. Use the running signal total above." },
      { name: "Connector kit", detail: "Use both connector marks _ and / anywhere in the key.", test: s => s.includes("_") && s.includes("/"), hint: () => "You can put the two connector marks between pieces you already have." },
      { name: "Radio heading", detail: "Include exactly one @ marker, immediately followed by " + b.code + " (" + b.direction + ").", test: s => count(s, "@") === 1 && s.includes("@" + b.code), hint: () => "Your radio marker is @" + b.code + "." },
      { name: "Signal spacing", detail: "No two digits can touch. Separate them without losing their total.", test: s => !/[0-9]{2}/.test(s), hint: () => "Move punctuation between the three digits." },
      { name: "Maintenance stamp", detail: "Add a colon followed by the last two letters of the call sign in reverse order.", test: s => s.includes(":" + stamp(b.call)), hint: () => "The reversed stamp for " + b.call + " is :" + stamp(b.call) + "." },
      { name: "Find the dispatch bay", detail: "Read the assigned coordinate in the dispatch board. Include its two-letter code in square brackets.", extra: board(b), test: s => s.includes(bay), hint: () => "Read across row " + "ABC"[b.row] + " to column " + (b.col + 1) + ": " + bay + "." },
      { name: "Cargo coupler", detail: "The key must contain exactly one plus sign.", test: s => count(s, "+") === 1, hint: () => "Add one +. You'll use it to couple your cargo." },
      { name: "Sorted shipment", detail: "Connect the two cargo words with the + sign, placing the alphabetically earlier word first.", test: s => s.toLowerCase().includes(cargo), hint: () => "The coupled cargo looks like " + cargo + "." },
      { name: "Antenna lift", detail: "Put a caret ^ immediately before the radio marker.", test: s => s.includes("^@" + b.code), hint: () => "The whole heading is now ^@" + b.code + "." },
      { name: "Echo channel", detail: "Send the lowercase pulse " + b.pulse + " twice, each preceded by an exclamation mark. Keep the pulses together.", extra: `<div class="forgePulse"><span>!${b.pulse}</span><span>!${b.pulse}</span></div>`, test: s => s.includes(echo), hint: () => "Add " + echo + " as a single continuous token." },
      { name: "Signal order", detail: "Reading from left to right, the three digits must increase in value.", test: s => { const d = digits(s); return d.length === 3 && d[0] < d[1] && d[1] < d[2]; }, hint: () => "Rearrange the same digits from smallest to largest without changing the sum." },
      { name: "Rail allowance", detail: "Use exactly two hyphens in the entire key (including the one in the call sign).", test: s => count(s, "-") === 2, hint: () => "One hyphen is used by your call sign; you have room for only one more." },
      { name: "Clear the dispatch lane", detail: "The square-bracket bay tag must appear before the radio heading.", test: s => s.includes(bay) && s.includes("@" + b.code) && s.indexOf(bay) < s.indexOf("@" + b.code), hint: () => "Move the bay tag earlier than the radio heading." },
      { name: "Bay beacon", detail: "Attach exactly one # marker directly after the dispatch bay tag.", test: s => count(s, "#") === 1 && s.includes(bay + "#"), hint: () => "Your dispatch beacon should look like " + bay + "#." },
      { name: "Power inlet", detail: "Put exactly one % sign directly before the smallest of your three digits.", test: s => { const d = digits(s); return d.length === 3 && count(s, "%") === 1 && s.includes("%" + Math.min(...d)); }, hint: s => { const d = digits(s); return d.length ? "The smallest digit currently is " + Math.min(...d) + ". Put % just before it." : "Choose the three digits first."; } },
      { name: "Alternating leads", detail: "Join the three digits with the two different connector marks, one _ and one /. Nothing else goes between the digits.", test: s => /[0-9]_[0-9]\/[0-9]|[0-9]\/[0-9]_[0-9]/.test(s), hint: () => "Make the signal block look like digit_digit/digit or digit/digit_digit, maintaining its total and order." },
      { name: "Housing limit", detail: "The complete key must be between 42 and 58 characters long.", test: s => s.length >= 42 && s.length <= 58, hint: s => s.length < 42 ? "Add " + (42 - s.length) + " or more characters that don't affect other conditions." : "Remove unneeded characters; leave room for the final two-character seal." },
      { name: "Case budget", detail: "Before the final ~ seal, use exactly " + (b.call.length + 5) + " uppercase letters. (The call sign, bay, heading and stamp already use them.)", test: s => uppercase(s) === b.call.length + 5, hint: s => "You currently have " + uppercase(s) + " uppercase letters before the seal. Remove or lowercase any extras." },
      { name: "Final authentication", detail: "End with one ~ followed by a seal letter. Add the number of characters before ~ to the digit total, then take the remainder after dividing by 6: 0=A, 1=B, 2=C, 3=D, 4=E, 5=F.", test: s => count(s, "~") === 1 && s.endsWith("~" + seal(s)), hint: s => "Your current prefix is " + prefix(s).length + " characters long; with the digit total, the seal should be ~" + seal(s) + "." },
    ];
  }
  function render() {
    return `<div class="forgePage">
      <div class="forgeShell">
        <div class="forgeTop">
          <div class="forgeIdentity">${icon("KeyRound", 21)} <strong>Password Forge</strong><span class="forgeTag">SIGNAL VAULT</span></div>
          <button type="button" class="forgeMinor" data-forge-reset>${icon("RotateCcw", 15)} Restart</button>
        </div>
        <section class="forgeEditor">
          <div class="forgeTitle"><div><span class="forgeKicker" data-forge-mission></span><h1>Build the vault key</h1></div><span class="forgeMeter" data-forge-meter></span></div>
          <p class="forgeIntro">Every satisfied condition reveals the next one. All previous conditions must remain satisfied.</p>
          <label class="forgeLabel">Fictional key <span class="forgeCount" data-forge-length></span>
            <span class="pwField forgeField"><textarea class="forgeInput" rows="2" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore placeholder="Type your invented key here…"></textarea></span>
          </label>
          <div class="forgeStats"><span data-forge-digits></span><span data-forge-caps></span><span class="forgePrivacy">${icon("Lock", 13)} No real passwords</span></div>
          <div class="forgeProgress" role="progressbar" aria-label="Unlocked conditions" aria-valuemin="0" aria-valuemax="24" data-forge-progress><div data-forge-progress-fill></div></div>
          <div class="forgeControls"><span class="forgeStatus" data-forge-total role="status"></span><button type="button" class="forgeMinor" data-forge-hint>${icon("Lightbulb", 15)} Clue</button></div>
          <p class="forgeHint" data-forge-hint-text hidden></p>
          <div class="forgeWin" data-forge-win role="status" hidden>
            ${icon("ShieldCheck", 30)}<div><strong>Vault unlocked!</strong><p>All 24 conditions satisfied.</p></div><button type="button" class="forgePlayAgain" data-forge-next>Next blueprint ${icon("ArrowRight", 16)}</button>
          </div>
        </section>
        <section class="forgeConditions"><div class="forgeSectionHead"><h2>Vault conditions</h2><small>Newest and unmet first</small></div><div class="forgeRules" data-forge-rules></div></section>
        <p class="forgeFoot">This is a fictional puzzle, not password security guidance. Your key is never saved or sent.</p>
      </div>
    </div>`;
  }
  function bind(root, tab) {
    let state = session(tab);
    const get = (key) => root.querySelector("[data-forge-" + key + "]");
    const input = root.querySelector(".forgeInput");
    function update() {
      const b = blueprints[state.variant], all = rules(b);
      const last = state.unlocked;
      // Unlock one condition at a time. If a new condition is already met, advance again.
      while (state.unlocked < all.length && all.slice(0, state.unlocked).every(rule => rule.test(state.value))) state.unlocked++;
      const active = all.slice(0, state.unlocked);
      const checks = active.map(rule => rule.test(state.value));
      const passed = checks.filter(Boolean).length;
      state.done = state.unlocked === all.length && passed === all.length;
      if (last !== state.unlocked) {
        state.hint = false;
        root.scrollTop = 0;
      }
      get("mission").textContent = "BLUEPRINT " + (state.variant + 1) + " / " + blueprints.length;
      get("meter").textContent = state.unlocked + " / " + all.length + " unlocked";
      get("length").textContent = state.value.length + " chars";
      get("digits").textContent = "Signal total: " + digitSum(state.value);
      get("caps").textContent = "Uppercase: " + uppercase(state.value);
      get("total").textContent = state.done ? "Complete" : passed + " of " + active.length + " unlocked conditions met";
      get("progress").setAttribute("aria-valuenow", String(state.unlocked));
      get("progress-fill").style.width = (100 * state.unlocked / all.length) + "%";
      const indices = active.map((_, i) => i).sort((a, b) => Number(checks[a]) - Number(checks[b]) || b - a);
      get("rules").innerHTML = indices.map(i => {
        const rule = active[i], met = checks[i];
        return `<article class="forgeRule ${met ? "met" : "pending"} ${i === active.length - 1 && !met ? "newest" : ""}" data-condition="${i + 1}" data-met="${met}">
          <div class="forgeRuleIndex">${icon(met ? "CheckCircle2" : "LockKeyhole", 20)}<span>Condition ${i + 1}</span></div>
          <div class="forgeRuleBody"><h3>${esc(rule.name)}</h3><p>${esc(rule.detail)}</p>${rule.extra || ""}</div>
          <span class="forgeRuleStatus">${met ? "Met" : "Not met"}</span>
        </article>`;
      }).join("");
      const unmet = indices.find(i => !checks[i]);
      get("hint").hidden = state.done;
      get("hint").setAttribute("aria-expanded", String(state.hint && !state.done));
      get("hint-text").hidden = !state.hint || state.done || unmet === undefined;
      get("hint-text").textContent = state.hint && !state.done && unmet !== undefined ? "Condition " + (unmet + 1) + ": " + active[unmet].hint(state.value) : "";
      get("win").hidden = !state.done;
      input.readOnly = state.done;
    }
    function reset(next = false) {
      const variant = next ? (state.variant + 1) % blueprints.length : state.variant;
      state.value = "";
      liveStates.delete(state);
      state = fresh(variant);
      sessions.set(tab, state);
      liveStates.add(state);
      input.value = "";
      root.scrollTop = 0;
      update();
      input.focus();
    }
    input.value = state.value;
    input.oninput = () => { state.value = input.value; update(); };
    input.onkeydown = e => {
      e.stopPropagation();
      if (e.key === "Enter" && !e.isComposing) e.preventDefault();
    };
    for (const event of ["copy", "cut", "paste", "contextmenu", "dragstart", "drop"])
      input.addEventListener(event, e => { e.preventDefault(); e.stopPropagation(); });
    get("hint").onclick = () => { state.hint = !state.hint; update(); };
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
  window.addEventListener("pageshow", e => {
    if (e.persisted && lab && pc)
      for (const id of ["browser", "edgeOther"])
        if (web.model(id).tabs.length) web.render(id);
  });
  return { render, bind, forget, clear };
})();
