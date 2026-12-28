// Paint boxes: one for each wood, and the night itself in five hours.
export const THEMES = {
  wood: { grass: ['#4f6b34', '#2e4a2a', '#7d8a3f'], dirt: ['#a08a68', '#6a5746'], litter: '#b0672f', leaf: { leaf: '#2f5f4c', dark: '#143029', tip: '#6b9a6c' }, oak: { leaf: '#8a8a35', dark: '#3a4a20' }, tuft: '#7f9a45', flowers: ['#f2e6c8', '#e5b04a', '#a9b8ff'], shroom: { c: '#e2653a', glow: 0 }, border: ['fir', 'fir', 'fir', 'oak', 'birch'] },
  pine: { grass: ['#3d5f45', '#23423a', '#5f7f55'], dirt: ['#8f8070', '#5a4e48'], litter: '#8a5a35', leaf: { leaf: '#2b5f5a', dark: '#102c30', tip: '#77a694' }, oak: { leaf: '#6f8a4a', dark: '#2c4427' }, tuft: '#6d9160', flowers: ['#dff1f5', '#8fc3e6'], shroom: { c: '#69d7e8', glow: 0.55 }, border: ['fir'] },
  stone: { grass: ['#67713f', '#3f4c30', '#8d8a50'], dirt: ['#9c8468', '#6a5746'], litter: '#a8582c', leaf: { leaf: '#3f6246', dark: '#1a3226', tip: '#7d9a62' }, oak: { leaf: '#b0702c', dark: '#5a3318' }, tuft: '#98994f', flowers: ['#f2dfae', '#d86c4a'], shroom: { c: '#d9b25a', glow: 0 }, border: ['oak', 'fir', 'birch', 'oak'] },
  river: { grass: ['#4b7040', '#28503f', '#83964a'], dirt: ['#a58a5e', '#6c573c'], litter: '#c08a3a', leaf: { leaf: '#2d6456', dark: '#123430', tip: '#78a985' }, oak: { leaf: '#7f9a40', dark: '#335026' }, tuft: '#84a451', flowers: ['#fff3d2', '#c6a2f0', '#8fd0ea'], shroom: { c: '#e88f55', glow: 0 }, border: ['fir', 'birch', 'fir', 'oak'] },
  ember: { grass: ['#5e4a34', '#3a3029', '#7d5a35'], dirt: ['#8a5a3f', '#4f3429'], litter: '#e07030', leaf: { leaf: '#7a4a2c', dark: '#341f1c', tip: '#c0713a' }, oak: { leaf: '#d9742c', dark: '#6b2c18' }, tuft: '#a5713a', flowers: ['#ff9b4a'], shroom: { c: '#ff8a3a', glow: 0.7 }, border: ['dead', 'ember', 'fir', 'dead'] },
  marsh: { grass: ['#426a5c', '#25463f', '#6f9478'], dirt: ['#7f7a62', '#4c4a3e'], litter: '#5b7f6a', leaf: { leaf: '#2f6a66', dark: '#11302f', tip: '#8fc7b0' }, oak: { leaf: '#5f8f6d', dark: '#234a3c' }, tuft: '#7faa86', flowers: ['#c5f3ff', '#e7d6ff'], shroom: { c: '#6ff0d8', glow: 0.8 }, border: ['willow', 'fir', 'birch', 'willow'] },
  ash: { grass: ['#59524e', '#38343a', '#6f655c'], dirt: ['#7d6a60', '#453a3a'], litter: '#a04a2a', leaf: { leaf: '#4a4a50', dark: '#1f1f28', tip: '#7f7a80' }, oak: { leaf: '#6d5a50', dark: '#33282a' }, tuft: '#7d7268', flowers: ['#ff7a3a'], shroom: { c: '#ff6a3a', glow: 0.8 }, border: ['dead', 'dead', 'fir'] },
  wicker: { grass: ['#74743a', '#474f2b', '#b09540'], dirt: ['#b08c55', '#7a5a35'], litter: '#d98a32', leaf: { leaf: '#5d6d38', dark: '#2a3520', tip: '#a7a050' }, oak: { leaf: '#d9952f', dark: '#7a4418' }, tuft: '#c0a04a', flowers: ['#ffe9a8', '#e86f4a'], shroom: { c: '#e2653a', glow: 0 }, border: ['birch', 'oak', 'birch', 'fir'] },
};

// t: 0 dusk, .3 blue hour, .5 dead of night, .8 the grey, 1 sunrise
export const HOURS = [
  { t: 0.0, sun: '#ff9a5a', sunI: 2.3, dir: [-0.85, 0.56, -0.42], sky: '#9a8fc8', ground: '#5a4658', amb: 1.45, mist: '#86658a', rim: '#ffb07a', rimI: 0.42, field: 0.95, bloom: 0.75, tintA: '#fff0dc', exp: 1.08 },
  { t: 0.28, sun: '#8f8fe0', sunI: 1.05, dir: [-0.7, 0.72, -0.5], sky: '#5a6cb8', ground: '#2c2a48', amb: 1.1, mist: '#3d457e', rim: '#8aa4f0', rimI: 0.4, field: 1.5, bloom: 0.9, tintA: '#eef0ff', exp: 1.05 },
  { t: 0.5, sun: '#7fb0e8', sunI: 1.25, dir: [-0.45, 0.9, -0.55], sky: '#33508f', ground: '#131a30', amb: 1.0, mist: '#1d3258', rim: '#7fb4f5', rimI: 0.42, field: 1.95, bloom: 1.05, tintA: '#e6f0ff', exp: 1.05 },
  { t: 0.8, sun: '#8ab6cf', sunI: 0.9, dir: [0.35, 0.8, -0.6], sky: '#456a92', ground: '#1c2434', amb: 1.05, mist: '#33546f', rim: '#93c8e0', rimI: 0.4, field: 1.7, bloom: 0.95, tintA: '#eefaff', exp: 1.05 },
  { t: 1.0, sun: '#ffc27a', sunI: 2.5, dir: [0.9, 0.5, -0.35], sky: '#e8b8a8', ground: '#6a5048', amb: 1.15, mist: '#d99a86', rim: '#ffd9a0', rimI: 0.55, field: 0.7, bloom: 0.8, tintA: '#fff4e0', exp: 1.12 },
];
