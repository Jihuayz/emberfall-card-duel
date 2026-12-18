// cards.js — the Emberfall deck: four original suits, sixteen card designs.
// Ember strikes and burns, Tide blocks and draws, Grove mends and grows
// energy, Gale flurries and cycles the hand. Every card shows its cost,
// suit, name and numbers on its face, so the table reads at a glance.

export const SUITS = {
  ember: { icon: "◆", label: "Ember", combo: "Combo spark: +2 damage" },
  tide: { icon: "●", label: "Tide", combo: "Combo spark: +3 block" },
  grove: { icon: "♣", label: "Grove", combo: "Combo spark: +2 life" },
  gale: { icon: "▲", label: "Gale", combo: "Combo spark: draw 1" },
};

// dmg = damage to the foe, block = shield for the player, heal = life back,
// burn = damage over time on the foe, draw = extra cards, energy = refund.
export const DESIGNS = [
  { id: "spark", suit: "ember", name: "Cinder Spark", art: "✦", cost: 0,
    text: "Deal 3 damage.", dmg: 3 },
  { id: "lance", suit: "ember", name: "Ember Lance", art: "🔥", cost: 1,
    text: "Deal 6 damage.", dmg: 6 },
  { id: "pyre", suit: "ember", name: "Slow Pyre", art: "♨", cost: 1,
    text: "Deal 2 damage. Burn 3.", dmg: 2, burn: 3 },
  { id: "nova", suit: "ember", name: "Ash Nova", art: "☀", cost: 3,
    text: "Deal 13 damage. Burn 2.", dmg: 13, burn: 2 },
  { id: "ward", suit: "tide", name: "Tide Ward", art: "🛡", cost: 1,
    text: "Gain 7 block.", block: 7 },
  { id: "veil", suit: "tide", name: "Mist Veil", art: "🌫", cost: 0,
    text: "Gain 3 block. Draw 1.", block: 3, draw: 1 },
  { id: "surge", suit: "tide", name: "Deep Surge", art: "🌊", cost: 2,
    text: "Gain 10 block. Draw 1.", block: 10, draw: 1 },
  { id: "riptide", suit: "tide", name: "Riptide", art: "↯", cost: 2,
    text: "Deal 5 damage. Gain 5 block.", dmg: 5, block: 5 },
  { id: "mend", suit: "grove", name: "Grove Mend", art: "🌿", cost: 1,
    text: "Restore 5 life.", heal: 5 },
  { id: "bloom", suit: "grove", name: "Ember Bloom", art: "🌸", cost: 2,
    text: "Restore 4 life. Gain 1 energy.", heal: 4, energy: 1 },
  { id: "thorn", suit: "grove", name: "Thornlash", art: "🌵", cost: 1,
    text: "Deal 4 damage. Restore 2 life.", dmg: 4, heal: 2 },
  { id: "heart", suit: "grove", name: "Heartwood", art: "🌳", cost: 3,
    text: "Restore 10 life. Gain 6 block.", heal: 10, block: 6 },
  { id: "gust", suit: "gale", name: "Quick Gust", art: "💨", cost: 0,
    text: "Deal 2 damage. Draw 1.", dmg: 2, draw: 1 },
  { id: "flurry", suit: "gale", name: "Twin Flurry", art: "🌀", cost: 1,
    text: "Deal 3 damage twice.", dmg: 3, hits: 2 },
  { id: "cyclone", suit: "gale", name: "Cyclone", art: "🌪", cost: 2,
    text: "Deal 4 damage twice. Draw 1.", dmg: 4, hits: 2, draw: 1 },
  { id: "zephyr", suit: "gale", name: "Zephyr Step", art: "🪶", cost: 1,
    text: "Gain 4 block. Gain 1 energy. Draw 1.", block: 4, energy: 1, draw: 1 },
];

// A 26-card deck: the cheap commons twice, the finishers once.
const COPIES = {
  spark: 2, lance: 2, pyre: 2, nova: 1,
  ward: 2, veil: 2, surge: 1, riptide: 1,
  mend: 2, bloom: 1, thorn: 2, heart: 1,
  gust: 2, flurry: 2, cyclone: 1, zephyr: 2,
};

let uid = 0;
export function buildDeck(rng) {
  const deck = [];
  for (const design of DESIGNS) {
    for (let i = 0; i < (COPIES[design.id] ?? 1); i++) {
      deck.push({ ...design, uid: ++uid });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The Warden's answers, telegraphed one turn ahead so block decisions
// are real decisions instead of coin flips.
export const INTENTS = [
  { name: "Crashing Wave", art: "🌊", dmg: 7,
    text: "The Warden gathers a wave: 7 damage next turn." },
  { name: "Drowned Chains", art: "⛓", dmg: 4, drain: 1,
    text: "Chains rise: 4 damage and you lose 1 energy next turn." },
  { name: "Still Water", art: "🪞", heal: 5, block: 6,
    text: "The Warden stills the water: she mends 5 and gains 6 block." },
  { name: "Undertow", art: "🕳", dmg: 5, burnSelf: 0, discard: 1,
    text: "The undertow pulls: 5 damage and you discard a card." },
  { name: "Tidal Slam", art: "💥", dmg: 11,
    text: "A tidal slam is coming: 11 damage. Block now." },
  { name: "Foam Darts", art: "🫧", dmg: 3, hits: 3,
    text: "Foam darts fly: 3 damage, three times." },
];
