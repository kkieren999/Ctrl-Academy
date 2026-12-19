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
// Old saves still carry step IDs. Retain the XP and 25-coin completion
// bonuses without loading any of the retired activities.
const legacyStepCounts = [7, 3, 4, 3, 3, 7, 3, 3, 13];
function legacyCompletionCoins(profile) {
  const earned = new Set(profile.earned);
  return (
    legacyStepCounts.filter((count, i) => {
      for (let j = 0; j < count; j++)
        if (!earned.has(i + "-" + j)) return false;
      return true;
    }).length * 25
  );
}
function experience(profile) {
  const steps =
    profile.earned?.length ?? profile.steps.reduce((a, b) => a + b, 0);
  return (steps + (profile.screenSkill ? 1 : 0)) * 50 + pathwayXP(profile);
}
const coins = () =>
  experience(state) / 5 +
  legacyCompletionCoins(state) +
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
  $("#locker").innerHTML = icon("UserRound", 20);
}
function shop() {
  const owned = state.owned || [];
  modal(
    "Rewards shop",
    `<div class="balance">${mascot("zap")}<p><b>${coin} ${coins()} coins</b>Earn coins by practising and completing skills.</p></div>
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
    "Nickname and avatar",
    `<form id="identity"><label for="agentName">Nickname</label><input id="agentName" maxlength="18" placeholder="Choose a nickname" value="${esc(state.agent || "")}" autocomplete="off">
 <p class="note">Use a made-up name. Never enter your real name here.</p>
 <div class="avatars">${Object.keys(avatars)
   .map(
     (x) =>
       `<label><input type="radio" name="avatar" value="${x}" ${(state.avatar || "🦊") === x ? "checked" : ""}><span>${avatar(x)}</span></label>`,
   )
   .join("")}</div>
 <button class="primary">Save changes</button></form>`,
  );
  $("#identity").onsubmit = (e) => {
    e.preventDefault();
    state.agent = $("#identity input").value.trim();
    state.avatar = new FormData(e.target).get("avatar");
    save();
    dialog.close();
    if (!$("#hub").hidden) academy.home($(".acAward") ? "awards" : "home");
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
