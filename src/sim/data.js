// Numbers and words for everything in the game.
export const TOWERS = {
  bow: { name: 'Longbow', who: 'Wren', cost: 60, up: 1.45, range: 2.95, dmg: 13, rate: 1.5, air: true, role: 'Fast arrows. Hits anything, up or down.', a: ['Twin string', 'Shoots two foes at once.'], b: ['Owl eyes', 'Sees as well in the dark as in the light, and a full step farther.'], power: ['Volley', 'Eight arrows, all at once.'] },
  mortar: { name: 'Mortar', who: 'Old Bram', cost: 110, range: 3.2, dmg: 34, rate: 0.44, splash: 0.95, air: false, heavy: true, role: 'Slow, heavy shells that hit a whole crowd. Ground only.', a: ['Skipping shell', 'The shell bounces on and bursts a second time.'], b: ['Door knocker', 'Wider blast that cracks armor and stuns.'], power: ['The big one', 'One enormous shell.'] },
  frost: { name: 'Frost Spire', who: 'Isolde', cost: 85, range: 2.55, dmg: 7, rate: 1.15, air: true, chill: 0.36, role: 'Chills. Slows foes and sets up Shatter and Arc.', a: ['Deep freeze', 'Every third hit freezes solid.'], b: ['Snow globe', 'Chills everything in reach at once.'], power: ['Nova', 'Freezes everything in reach.'] },
  bramble: { name: 'Bramble', who: 'Nettle', cost: 70, range: 1.62, dmg: 9, rate: 2.5, air: false, role: 'A hungry plant with a short reach. Every fifth bite roots.', a: ['Tanglefoot', 'Bites three at once and roots longer.'], b: ['Swallow', 'Eats a small foe whole, then takes a while to chew.'], power: ['Briar', 'Roots everything in reach.'] },
  spark: { name: 'Spark Coil', who: 'Tansy', cost: 120, range: 2.7, dmg: 30, rate: 0.75, air: true, beam: true, chain: 1, role: 'Lightning in a jar. Ignores armor and jumps between foes.', a: ['Fork', 'Jumps to three more foes.'], b: ['Storm jar', 'Saves up while the road is quiet. The first bolt hits far harder.'], power: ['Overcharge', 'One bolt through everything in reach.'] },
  ward: { name: 'Ash Ward', who: 'Brother Ash', cost: 85, range: 2.0, dmg: 8, rate: 0.95, air: true, pulse: true, role: 'Rings of warm smoke. Nothing can snuff a lantern inside them.', a: ['Hearth smoke', 'Towers in the smoke work 20% faster.'], b: ['Green censer', 'The smoke slows everything by a third.'], power: ['Sanctum', 'A great ring that burns and pushes back.'] },
  pike: { name: 'Watch Pike', who: 'Corporal Dunn', cost: 105, range: 2.3, dmg: 40, rate: 0.8, air: false, heavy: true, pierce: 2, role: 'A spear the size of a door. Goes through a line of foes.', a: ['Double rack', 'Two spears at a time.'], b: ['Giant killer', 'Ignores armor and hits bosses half again as hard.'], power: ['Skewer', 'A spear that runs the length of the road.'] },
  cinder: { name: 'Cinder Brazier', who: 'Marl', cost: 105, range: 2.45, dmg: 11, rate: 0.62, splash: 0.7, air: true, fire: true, role: 'Throws hot coals that keep burning on the road. Sets off tar and roots.', a: ['Slow coals', 'Fires last twice as long and light up the road.'], b: ['Popping coals', 'Every fire goes off with a bang when it dies.'], power: ['Firestorm', 'Sets the road alight ahead of the pack.'] },
  cauldron: { name: 'Pitch Cauldron', who: 'Auntie Mog', cost: 95, range: 2.6, dmg: 9, rate: 0.42, splash: 0.9, air: false, tar: true, role: 'Puddles of tar. Slows to a crawl, and burns beautifully.', a: ['Deep tar', 'Bigger puddles that last longer.'], b: ['Nightcap', 'The brew poisons whatever wades through it.'], power: ['Deluge', 'Tars the road from end to end of its reach.'] },
  muster: { name: 'Muster Horn', who: 'Pip', cost: 90, range: 2.1, dmg: 0, rate: 0, air: false, aura: 0.16, role: 'Never fires. Every tower near it hits harder.', a: ['Quick march', 'Towers near it also fire faster.'], b: ['Tally keeper', 'Foes that fall near it pay half as much again.'], power: ['Reveille', 'Towers near it go twice as fast for six seconds.'] },
};
export const TOWER_ORDER = Object.keys(TOWERS);
export const UNLOCK = { bow: 0, mortar: 0, frost: 0, bramble: 0, spark: 1, ward: 1, pike: 2, cinder: 3, cauldron: 4, muster: 5 };
export const DMG_L = [0, 1, 1.65, 2.5, 3.7], RATE_L = [0, 1, 1.1, 1.22, 1.36], RANGE_L = [0, 0, 0.14, 0.28, 0.42], COST_L = [0, 0.8, 1.35, 2.0];

export const FOES = {
  grub: { name: 'Grub', hp: 40, sp: 0.82, gold: 6, r: 0.24, tip: 'Slow, cross and many.' },
  runner: { name: 'Stilt', hp: 24, sp: 1.65, gold: 6, r: 0.2, tip: 'Quick and brittle.' },
  shell: { name: 'Boulderback', hp: 125, sp: 0.5, gold: 14, armor: 7, r: 0.36, big: 1.15, tip: 'Armor shrugs off arrows. Use shells, sparks or Shatter.' },
  wisp: { name: 'Wisp', hp: 34, sp: 1.15, gold: 8, fly: 1, glow: 1, r: 0.2, tip: 'Flies, and lights itself up.' },
  hound: { name: 'Hound', hp: 40, sp: 1.55, gold: 7, r: 0.22, dark: 1.35, tip: 'Runs in threes, and faster in the dark.' },
  moth: { name: 'Moth', hp: 24, sp: 1.4, gold: 6, fly: 1, r: 0.2, tip: 'Leaves the road for the nearest lantern and beats it out.' },
  knave: { name: 'Snuffer', hp: 62, sp: 1.0, gold: 10, r: 0.2, dodge: 1, tip: 'Pinches out lanterns as he passes. Dodges the first shot in the dark.' },
  shaman: { name: 'Antler Singer', hp: 95, sp: 0.66, gold: 16, r: 0.24, tip: 'Sings the pack back to health.' },
  ashfang: { name: 'Ashfang', hp: 115, sp: 1.2, gold: 14, r: 0.24, armor: 2, tip: 'Howls when hurt, and everything near it runs.' },
  mole: { name: 'Lampmole', hp: 92, sp: 0.95, gold: 12, r: 0.24, tip: 'Digs under the dark. Light brings it up.' },
  gloam: { name: 'Gloam', hp: 150, sp: 0.58, gold: 20, r: 0.3, tip: 'Drags the night along. Lanterns near it dim.' },
  mourner: { name: 'Mourner', hp: 135, sp: 0.7, gold: 18, r: 0.25, tip: 'Her bell washes frost, tar and fire off the pack.' },
};
export const BOSSES = {
  granny: { name: 'Granny Grub', line: 'She has brought the whole family.', hp: 1150, sp: 0.36, gold: 90, r: 0.55, boss: 1, tip: 'Hatches more grubs each time she loses a fifth of her health.' },
  palemoth: { name: 'The Pale Moth', line: 'Every lantern on the road just flickered.', hp: 1500, sp: 0.75, gold: 100, r: 0.5, fly: 1, boss: 1, tip: 'Flies from lantern to lantern and beats them out. Have Sera ready.' },
  ironback: { name: 'Old Ironback', line: 'The wall under the stair is getting up.', hp: 2600, sp: 0.34, gold: 120, r: 0.6, armor: 16, boss: 1, tip: 'Armor like a gate. Shatter cracks it for good.' },
  mirefather: { name: 'Mirefather', line: 'Something is standing up out of the ford.', hp: 4000, sp: 0.36, gold: 130, r: 0.55, boss: 1, tip: 'Calls hounds up out of the water.' },
  cinderhide: { name: 'Cinderhide', line: 'The copse is walking, and it is on fire.', hp: 6000, sp: 0.4, gold: 140, r: 0.55, boss: 1, armor: 5, tip: 'Fire feeds it. Frost hurts it twice as much.' },
  mirrorskin: { name: 'Mirrorskin', line: 'There are three of them. There is one of them.', hp: 7600, sp: 0.42, gold: 150, r: 0.5, boss: 1, tip: 'Two are only reflections. They pop in the light.' },
  hollowjaw: { name: 'Hollowjaw', line: 'It has been eating the others.', hp: 9500, sp: 0.36, gold: 160, r: 0.6, boss: 1, armor: 4, tip: 'Swallows its own pack to heal. Thin them out first.' },
  crown: { name: 'The Wicker Crown', line: 'All the lanterns go out at once.', hp: 13500, sp: 0.33, gold: 200, r: 0.6, boss: 1, tip: 'Puts every lantern out, twice. Wicker burns.' },
};
export const kindOf = (k) => FOES[k] || BOSSES[k];

// [kind, how many, seconds apart, seconds in, which way in]
const G = 'grub', R = 'runner', S = 'shell', W = 'wisp', H = 'hound', M = 'moth', K = 'knave', A = 'shaman', F = 'ashfang', O = 'mole', L = 'gloam', N = 'mourner';
export const WAVES = {
  'low-road': [
    [[G, 7, 1.1, 0]], [[G, 8, 0.8, 0], [R, 4, 0.6, 5]], [[H, 3, 0.35, 0], [G, 8, 0.7, 2], [H, 3, 0.35, 8]], [[S, 3, 2.2, 0], [R, 8, 0.45, 3]], [[H, 6, 0.4, 0], [G, 10, 0.5, 3], [S, 2, 2, 5]], [['granny', 1, 1, 2], [G, 8, 1.2, 0], [R, 6, 0.6, 10]],
  ],
  'pine-cut': [
    [[G, 9, 0.7, 0], [R, 5, 0.5, 4]], [[W, 6, 0.8, 0], [G, 6, 0.8, 2]], [[M, 4, 0.8, 0], [H, 6, 0.4, 3]], [[S, 4, 1.6, 0], [W, 6, 0.6, 3]], [[M, 6, 0.6, 0], [R, 10, 0.35, 2], [S, 2, 2, 6]], [[A, 2, 3, 0], [G, 14, 0.45, 0], [H, 6, 0.4, 7]], [['palemoth', 1, 1, 3], [M, 5, 1.1, 0], [H, 6, 0.5, 9], [G, 8, 0.6, 6]],
  ],
  'keep-stair': [
    [[H, 6, 0.4, 0], [G, 8, 0.6, 2]], [[S, 4, 1.5, 0], [R, 8, 0.4, 2]], [[K, 3, 1.4, 0], [G, 12, 0.45, 1]], [[W, 8, 0.5, 0], [A, 2, 2.4, 2], [S, 3, 1.6, 4]], [[K, 4, 1.1, 0], [H, 9, 0.35, 3]], [[S, 7, 1.0, 0], [M, 6, 0.5, 4], [A, 2, 2, 5]], [[F, 3, 1.8, 0], [R, 14, 0.3, 1], [K, 3, 1, 6]], [['ironback', 1, 1, 2], [S, 4, 2.2, 0], [A, 2, 3, 6], [H, 9, 0.5, 12]],
  ],
  'river-ford': [
    [[G, 8, 0.6, 0, 0], [G, 8, 0.6, 1, 1]], [[H, 6, 0.4, 0, 1], [W, 6, 0.6, 2, 0]], [[S, 4, 1.4, 0, 0], [R, 10, 0.35, 3, 1]], [[F, 3, 1.5, 0, 1], [G, 12, 0.4, 0, 0], [M, 5, 0.6, 5, 0]], [[A, 3, 2, 0, 0], [H, 9, 0.35, 2, 1], [K, 4, 1, 4, 0]], [[S, 6, 1.0, 0, 1], [W, 10, 0.4, 2, 0]], [[F, 4, 1.2, 0, 0], [R, 14, 0.28, 1, 1], [A, 2, 2, 5, 1], [M, 6, 0.5, 6, 0]], [['mirefather', 1, 1, 2, 0], [H, 6, 0.5, 0, 1], [G, 12, 0.6, 6, 1], [S, 3, 2, 10, 0]],
  ],
  'ember-copse': [
    [[H, 9, 0.35, 0], [G, 8, 0.5, 3]], [[S, 5, 1.2, 0], [W, 8, 0.45, 2]], [[F, 4, 1.2, 0], [K, 4, 1, 2]], [[O, 4, 1.4, 0], [R, 14, 0.28, 2]], [[A, 3, 1.8, 0], [S, 6, 0.9, 1], [M, 6, 0.5, 6]], [[O, 5, 1.1, 0], [H, 12, 0.3, 3], [W, 8, 0.4, 6]], [[F, 5, 1, 0], [A, 3, 1.6, 2], [G, 20, 0.28, 3]], [['cinderhide', 1, 1, 2], [H, 9, 0.5, 0], [F, 3, 2, 9], [O, 4, 1.5, 12]],
  ],
  'glass-marsh': [
    [[W, 8, 0.5, 0], [G, 12, 0.4, 1]], [[O, 5, 1, 0], [R, 12, 0.3, 2]], [[L, 2, 3, 0], [H, 9, 0.35, 2]], [[S, 7, 0.9, 0], [M, 8, 0.4, 2], [K, 4, 1, 5]], [[L, 2, 3, 0], [F, 4, 1.1, 2], [W, 10, 0.4, 4]], [[A, 4, 1.4, 0], [O, 6, 0.9, 1], [G, 16, 0.3, 4]], [[L, 3, 2.2, 0], [S, 6, 0.9, 1], [H, 12, 0.3, 6]], [[M, 12, 0.35, 0], [F, 5, 0.9, 2], [K, 6, 0.8, 4], [A, 2, 2, 7]], [['mirrorskin', 1, 1, 2], [L, 2, 4, 6], [W, 12, 0.6, 0], [S, 4, 1.8, 12]],
  ],
  'ash-hollow': [
    [[G, 12, 0.4, 0, 0], [M, 6, 0.5, 2, 1]], [[F, 4, 1.1, 0, 1], [S, 5, 1.1, 1, 0]], [[N, 1, 1, 2, 0], [H, 12, 0.3, 0, 1], [G, 10, 0.4, 3, 0]], [[O, 6, 0.9, 0, 0], [K, 5, 0.9, 1, 1], [W, 8, 0.4, 5, 0]], [[N, 2, 3, 0, 1], [S, 8, 0.8, 1, 0], [A, 2, 2, 4, 1]], [[L, 3, 2, 0, 0], [R, 20, 0.22, 2, 1], [F, 4, 1, 5, 0]], [[M, 14, 0.3, 0, 1], [O, 6, 0.8, 1, 0], [A, 3, 1.4, 4, 0]], [[N, 2, 2.4, 0, 0], [F, 6, 0.8, 1, 1], [S, 8, 0.7, 3, 0], [H, 12, 0.3, 8, 1]], [['hollowjaw', 1, 1, 2, 0], [G, 14, 0.7, 0, 0], [N, 1, 1, 6, 0], [L, 2, 3, 8, 1], [F, 4, 1.4, 13, 1]],
  ],
  'wicker-span': [
    [[H, 12, 0.3, 0], [K, 4, 0.9, 2]], [[S, 7, 0.9, 0], [W, 10, 0.4, 1]], [[L, 2, 2.4, 0], [F, 5, 0.9, 1], [M, 8, 0.4, 5]], [[O, 8, 0.7, 0], [A, 3, 1.4, 2], [R, 16, 0.22, 4]], [[N, 2, 2, 0], [S, 9, 0.7, 1], [K, 6, 0.7, 5]], [[M, 16, 0.25, 0], [H, 15, 0.26, 2], [L, 2, 2, 6]], [[F, 7, 0.7, 0], [O, 6, 0.8, 1], [N, 2, 2, 4], [W, 12, 0.35, 6]], [[S, 12, 0.6, 0], [A, 4, 1.2, 2], [L, 3, 1.8, 5]], [[K, 10, 0.5, 0], [F, 6, 0.8, 2], [M, 14, 0.25, 4], [N, 3, 1.6, 6], [G, 24, 0.2, 5]], [['crown', 1, 1, 3], [H, 12, 0.5, 0], [F, 4, 1.4, 10], [A, 3, 2, 14], [L, 2, 3, 18], [S, 5, 1.6, 22]],
  ],
};
export const ROAD_HP = [1.15, 1.6, 2.0, 2.35, 2.9, 3.15, 3.7, 5.1];
export const ROAD_GOLD = [230, 270, 310, 380, 420, 500, 560, 650];
export const ROAD_OIL = [5, 3, 3, 4, 3, 3, 4, 4];

export const CHARMS = {
  purse: ['Copper purse', '+90 gold, right now.'], whet: ['Whetstone', 'Every tower hits 12% harder.'], oil: ['Horn oil', 'The Horn is ready twice as often.'], cold: ['Cold iron', 'Chill lasts half as long again.'], glass: ['Scout glass', 'Every tower reaches 10% farther.'], salt: ['Witch salt', 'Singers and bells work half as well.'], ember: ['Ember flask', 'Fire burns 35% hotter.'], adze: ['Keep adze', 'Upgrades cost 15% less.'], cord: ['Watch cord', 'A tower beside another fires 12% faster.'], flint: ['Gate flint', 'Each tower’s first shot of a wave hits three times as hard.'], wick: ['Lantern wick', 'Lanterns reach 25% farther.'], timber: ['Spare timber', '+4 flame, right now.'],
  can: ['Oil can', 'Keep one more lantern lit.'], net: ['Moth net', 'Moths and snuffers take twice as long to put a lantern out.'], boots: ['Good boots', 'Sera walks half again as fast.'], bell: ['Loud bell', 'Reactions hit 50% harder.'], bread: ['Night bread', 'Sera blocks one more foe and hits twice as hard.'], lucky: ['Lucky grub', 'One foe in eight drops triple gold.'],
};
export const CHARM_ORDER = Object.keys(CHARMS);
export const PERKS = [
  ['purse', 'Keep purse', '+20 gold at the start of a road', 3], ['wall', 'Stone wall', '+1 flame', 3], ['whet', 'Grindstone', 'Towers hit 4% harder', 3], ['rest', 'Sera’s supper', 'Sera hits 20% harder and gets up sooner', 3], ['reach', 'Hollow lens', 'Towers reach 3% farther', 3],
];
export const PERK_COST = [2, 4, 6];
export const OMENS = {
  wind: ['Bitter wind', 'Foes walk 10% slower, and towers work 8% slower.'], blood: ['Blood moon', 'Foes are 20% tougher and pay 30% more.'], hollow: ['Hollow moon', 'Towers hit 15% harder but see less in the dark.'], ash: ['Ash fall', 'Fire lasts twice as long. Lanterns reach 15% less.'], hurry: ['Hurry-home', 'Everything on the road moves 15% faster, and so does Sera.'], thin: ['Thin oil', 'One lantern fewer. Reactions hit twice as hard.'],
};
export const REACTIONS = { shatter: ['Shatter', 'Chill, then a heavy hit. Bursts over everything nearby.', '#aef0ff'], arc: ['Arc', 'Chill, then lightning. Jumps farther and stuns.', '#cfa8ff'], blaze: ['Blaze', 'Tar, then fire. The whole puddle goes up.', '#ff9a3a'], kindle: ['Kindle', 'Roots, then fire. Burns and spreads.', '#ffcf5a'], steam: ['Steam', 'Fire, then frost. A cloud that stops them dead.', '#dfeef5'] };
