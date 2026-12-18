// main.js — Emberfall Card Duel: you, the Ember Adept (30 life), against
// Maren the Tide Warden (34 life). Each round you draw to 5, spend ember
// energy on cards, then the Warden executes the intent she telegraphed.
// Same-suit pairs spark combos; burn ticks at the start of her turn.
import { SUITS, INTENTS, buildDeck } from "./cards.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

// Deterministic RNG so ?seed= and the screenshot states always match.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const S = {
  rng: mulberry(Number(params.get("seed") ?? 7)),
  round: 1, score: 0, over: false, busy: false,
  you: { hp: 30, max: 30, block: 0, energy: 3, maxEnergy: 3 },
  foe: { hp: 34, max: 34, block: 0, burn: 0 },
  deck: [], hand: [], discard: [], foeHand: 5, foeDeck: 21,
  intent: INTENTS[0], playedSuits: [], lastYou: null, lastFoe: null,
  log: [],
};

function say(line) {
  S.log.push(line);
  if (S.log.length > 4) S.log.shift();
}

function draw(n) {
  for (let i = 0; i < n; i++) {
    if (S.deck.length === 0) {
      if (S.discard.length === 0) return;
      S.deck = S.discard.splice(0);
      for (let k = S.deck.length - 1; k > 0; k--) {
        const j = Math.floor(S.rng() * (k + 1));
        [S.deck[k], S.deck[j]] = [S.deck[j], S.deck[k]];
      }
      say("Your discard reshuffles into a fresh deck.");
    }
    if (S.hand.length < 7) S.hand.push(S.deck.pop());
  }
}

function pickIntent() {
  // The slam only joins the rotation once the duel has warmed up.
  const pool = S.round < 3 ? INTENTS.slice(0, 4) : INTENTS;
  S.intent = pool[Math.floor(S.rng() * pool.length)];
}

function newDuel() {
  S.rng = mulberry(Number(params.get("seed") ?? 7) + S.round * 0);
  S.round = 1; S.score = 0; S.over = false; S.busy = false;
  S.you = { hp: 30, max: 30, block: 0, energy: 3, maxEnergy: 3 };
  S.foe = { hp: 34, max: 34, block: 0, burn: 0 };
  S.deck = buildDeck(S.rng);
  S.hand = []; S.discard = []; S.foeHand = 5; S.foeDeck = 21;
  S.playedSuits = []; S.lastYou = null; S.lastFoe = null; S.log = [];
  draw(5);
  pickIntent();
  say("The Warden raises the drowned gate. Your move, Adept.");
  render();
}

function cardFace(card, mini = false, key = "") {
  const suit = SUITS[card.suit];
  const value = [
    card.dmg ? `⚔ ${card.dmg}${card.hits ? "×" + card.hits : ""}` : "",
    card.block ? `🛡 ${card.block}` : "",
    card.heal ? `✚ ${card.heal}` : "",
    card.burn ? `♨ ${card.burn}` : "",
  ].filter(Boolean).join(" · ");
  return `<div class="cost">${card.cost}</div>
    ${key ? `<div class="key">${key}</div>` : ""}
    <div class="suit">${suit.icon} ${suit.label}</div>
    <div class="art">${card.art}</div>
    <div class="cname">${card.name}</div>
    <div class="ctext">${card.text}</div>
    <div class="cval">${value || "✦"}</div>`;
}

function badges(el, who) {
  const parts = [];
  if (who.block > 0) parts.push(`<span class="badge block">🛡 Block ${who.block}</span>`);
  if (who.burn > 0) parts.push(`<span class="badge burn">♨ Burn ${who.burn}</span>`);
  el.innerHTML = parts.join("");
}

function render() {
  $("round").textContent = S.round;
  $("score").textContent = S.score;
  $("foehp").style.width = `${Math.max(0, (S.foe.hp / S.foe.max) * 100)}%`;
  $("youhp").style.width = `${Math.max(0, (S.you.hp / S.you.max) * 100)}%`;
  $("foehptext").textContent = `${Math.max(0, S.foe.hp)} / ${S.foe.max}`;
  $("youhptext").textContent = `${Math.max(0, S.you.hp)} / ${S.you.max}`;
  badges($("foebadges"), S.foe);
  badges($("youbadges"), S.you);
  $("foedeck").textContent = S.foeDeck;
  $("foehandn").textContent = S.foeHand;
  $("youdeck").textContent = S.deck.length;
  $("youdiscard").textContent = S.discard.length;
  $("pips").innerHTML = Array.from({ length: S.you.maxEnergy }, (_, i) =>
    `<div class="pip${i < S.you.energy ? "" : " off"}"></div>`).join("");
  $("foehand").innerHTML = Array.from({ length: S.foeHand }, (_, i) =>
    `<div class="cardback" style="--tilt:${(i - (S.foeHand - 1) / 2) * 4}deg">🌊</div>`).join("");
  $("intenttext").textContent = S.intent.text;
  $("log").innerHTML = S.log.map((l) => `<div>${l}</div>`).join("");
  const slotYou = $("slot-you"), slotFoe = $("slot-foe");
  if (S.lastYou) {
    slotYou.className = `card mini ${S.lastYou.suit}`;
    slotYou.innerHTML = cardFace(S.lastYou, true);
  } else { slotYou.className = "slot"; slotYou.innerHTML = "Your last<br>card lands here"; }
  if (S.lastFoe) {
    slotFoe.className = "card mini tide";
    slotFoe.innerHTML = `<div class="cost">!</div><div class="suit">● Tide</div>
      <div class="art">${S.lastFoe.art}</div><div class="cname">${S.lastFoe.name}</div>
      <div class="ctext">${S.lastFoe.dmg ? "The Warden strikes." : "The Warden gathers herself."}</div>
      <div class="cval">${S.lastFoe.dmg ? "⚔ " + S.lastFoe.dmg + (S.lastFoe.hits ? "×" + S.lastFoe.hits : "") : "✦"}</div>`;
  } else { slotFoe.className = "slot"; slotFoe.innerHTML = "The Warden<br>answers here"; }
  $("hand").innerHTML = S.hand.map((card, i) =>
    `<div class="card ${card.suit}${card.cost > S.you.energy || S.busy ? " cant" : ""}"
       data-i="${i}" title="${SUITS[card.suit].combo}">${cardFace(card, false, String(i + 1))}</div>`
  ).join("");
  $("endturn").disabled = S.busy || S.over;
}

// ---- combat resolution -------------------------------------------------
function hurtFoe(amount, why) {
  const blocked = Math.min(S.foe.block, amount);
  S.foe.block -= blocked;
  const dealt = amount - blocked;
  S.foe.hp -= dealt;
  S.score += dealt * 10;
  say(`${why}: ${dealt} damage${blocked ? ` (${blocked} blocked)` : ""}.`);
  if (dealt > 0) sfx.hit();
}

function hurtYou(amount, why) {
  const blocked = Math.min(S.you.block, amount);
  S.you.block -= blocked;
  const dealt = amount - blocked;
  S.you.hp -= dealt;
  say(`${why}: you take ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  if (dealt > 0) sfx.hurt(); else sfx.block();
}

function checkEnd() {
  if (S.foe.hp <= 0) return endDuel(true);
  if (S.you.hp <= 0) return endDuel(false);
  return false;
}

function playCard(index) {
  if (S.busy || S.over) return;
  const card = S.hand[index];
  if (!card || card.cost > S.you.energy) return;
  S.hand.splice(index, 1);
  S.discard.push(card);
  S.you.energy -= card.cost;
  S.lastYou = card;
  sfx.play();
  const hits = card.hits ?? 1;
  for (let h = 0; h < hits; h++) if (card.dmg) hurtFoe(card.dmg, card.name);
  if (card.block) { S.you.block += card.block; say(`${card.name}: +${card.block} block.`); }
  if (card.heal) {
    const healed = Math.min(card.heal, S.you.max - S.you.hp);
    S.you.hp += healed; say(`${card.name}: restored ${healed} life.`); sfx.heal();
  }
  if (card.burn) { S.foe.burn += card.burn; say(`${card.name}: the Warden burns (${S.foe.burn}).`); }
  if (card.energy) { S.you.energy += card.energy; say(`${card.name}: +${card.energy} energy.`); }
  if (card.draw) draw(card.draw);
  // Combo spark: the second card of a suit in one turn pays a bonus.
  if (S.playedSuits.includes(card.suit)) {
    sfx.combo();
    if (card.suit === "ember") hurtFoe(2, "Ember combo spark");
    if (card.suit === "tide") { S.you.block += 3; say("Tide combo spark: +3 block."); }
    if (card.suit === "grove") { S.you.hp = Math.min(S.you.max, S.you.hp + 2); say("Grove combo spark: +2 life."); }
    if (card.suit === "gale") { draw(1); say("Gale combo spark: draw 1."); }
    S.score += 25;
  }
  S.playedSuits.push(card.suit);
  render();
  $("slot-you").classList.add("slam");
  checkEnd();
}

function endTurn() {
  if (S.busy || S.over) return;
  S.busy = true;
  render();
  setTimeout(() => {
    // Burn ticks before the Warden acts, then fades by one.
    if (S.foe.burn > 0) {
      hurtFoe(S.foe.burn, "Burn");
      S.foe.burn = Math.max(0, S.foe.burn - 1);
      if (checkEnd()) return;
    }
    const intent = S.intent;
    S.lastFoe = intent;
    S.foeHand = Math.max(3, S.foeHand - 1);
    if (intent.dmg) {
      for (let h = 0; h < (intent.hits ?? 1); h++) hurtYou(intent.dmg, intent.name);
    }
    if (intent.heal) {
      S.foe.hp = Math.min(S.foe.max, S.foe.hp + intent.heal);
      say(`${intent.name}: the Warden mends ${intent.heal}.`);
    }
    if (intent.block) { S.foe.block += intent.block; say(`${intent.name}: Warden +${intent.block} block.`); }
    if (checkEnd()) return;
    // New round: energy refills (and grows every third round), draw to 5.
    S.round += 1;
    S.score += 15;
    S.you.block = 0;
    S.you.maxEnergy = Math.min(5, 3 + Math.floor((S.round - 1) / 3));
    S.you.energy = S.you.maxEnergy - (intent.drain ?? 0);
    if (intent.discard && S.hand.length > 0) {
      const lost = S.hand.splice(Math.floor(S.rng() * S.hand.length), 1)[0];
      S.discard.push(lost);
      say(`Undertow drags ${lost.name} from your hand.`);
    }
    S.playedSuits = [];
    S.foeHand = 5;
    S.foeDeck = Math.max(0, S.foeDeck - 2);
    draw(Math.max(0, 5 - S.hand.length));
    pickIntent();
    S.busy = false;
    say(`Round ${S.round}. ${S.intent.text}`);
    render();
    $("slot-foe").classList.add("slam");
  }, 650);
}

function endDuel(won) {
  S.over = true;
  S.busy = false;
  if (won) { S.score += 200 + S.you.hp * 10; sfx.win(); } else sfx.lose();
  render();
  $("endtitle").textContent = won ? "VICTORY" : "DEFEAT";
  $("endsub").textContent = won ? "The gate stands open" : "The tide takes the last spark";
  $("endtext").textContent = won
    ? `Maren lowers her trident after ${S.round} rounds. The ash court's ember ` +
      `burns again behind the drowned gate, and the court remembers your name.`
    : `After ${S.round} rounds the water closes over the ember. The Warden ` +
      `keeps her gate — this time. Shuffle up and duel her again.`;
  $("endscore").textContent =
    `Duel score ${S.score} · Your life ${Math.max(0, S.you.hp)}/${S.you.max} · Warden ${Math.max(0, S.foe.hp)}/${S.foe.max}`;
  setTimeout(() => { $("end").hidden = false; }, 700);
  return true;
}

// ---- input ---------------------------------------------------------------
$("hand").addEventListener("click", (e) => {
  const el = e.target.closest(".card");
  if (el) playCard(Number(el.dataset.i));
});
$("endturn").addEventListener("click", endTurn);
$("restart").addEventListener("click", () => { $("end").hidden = true; newDuel(); });
$("again").addEventListener("click", () => { $("end").hidden = true; newDuel(); });
$("start").addEventListener("click", () => { $("title").hidden = true; sfx.play(); });
document.addEventListener("keydown", (e) => {
  if (!$("title").hidden && (e.key === "Enter" || e.key === " ")) {
    $("title").hidden = true; return;
  }
  if (!$("end").hidden && e.key === "Enter") { $("end").hidden = true; newDuel(); return; }
  if (e.key >= "1" && e.key <= "7") playCard(Number(e.key) - 1);
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); endTurn(); }
});

// ---- boot + screenshot states (?shot=title|table|win|loss) ---------------
newDuel();
const shot = params.get("shot");
if (shot === "table" || shot === "win" || shot === "loss") {
  $("title").hidden = true;
  // A mid-duel table: some damage done, block up, a card already landed.
  S.round = 4; S.score = 385;
  S.foe.hp = 19; S.foe.burn = 2; S.you.hp = 22; S.you.block = 7;
  S.you.energy = 2; S.you.maxEnergy = 4;
  S.lastYou = S.hand[0];
  S.lastFoe = INTENTS[0];
  say("Ember Lance: 6 damage.");
  say("Tide Ward: +7 block. The wave is coming — hold.");
  if (shot === "win") { S.foe.hp = 0; S.score = 905; }
  if (shot === "loss") { S.you.hp = 0; S.foe.hp = 12; S.score = 410; }
  render();
  if (shot === "win" || shot === "loss") {
    S.over = true;
    $("endtitle").textContent = shot === "win" ? "VICTORY" : "DEFEAT";
    $("endsub").textContent = shot === "win" ? "The gate stands open" : "The tide takes the last spark";
    $("endtext").textContent = shot === "win"
      ? "Maren lowers her trident after 6 rounds. The ash court's ember burns again behind the drowned gate."
      : "After 7 rounds the water closes over the ember. The Warden keeps her gate — this time.";
    $("endscore").textContent = shot === "win"
      ? "Duel score 905 · Your life 22/30 · Warden 0/34"
      : "Duel score 410 · Your life 0/30 · Warden 12/34";
    $("end").hidden = false;
  }
}
