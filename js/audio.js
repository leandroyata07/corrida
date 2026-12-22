// ====================================================================
// GERENCIADOR DE ÁUDIO E TRILHAS SONORAS (WEB AUDIO API PROCEDURAL)
// 100% sintetizado por código via Web Audio API (Zero arquivos MP3)
// ====================================================================

const _ = 0, T = -1, N = null;

const TITLE_THEME_SONG = {
  id: 'title',
  name: 'ARCADE APEX',
  type: 'synth',
  desc: 'Tema Oficial LH44: alta energia arcade dos anos 90, slap bass vibrante e sintetizadores triunfantes.',
  bpm: 134, swing: 0,
  lead: 'saw', bassType: 'funk',
  roots: [41, 43, 40, 45, 38, 43, 48, 46],
  chords: [
    [53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64],
    [50, 53, 57], [55, 59, 62], [60, 64, 67], [58, 62, 65]
  ],
  pad: 0.05,
  stab: '..x...x...x...x.', stabType: 'triangle', stabVol: 0.038,
  bass: [0, N, 12, N, 0, 0, 12, N, 0, N, 12, N, 0, 10, 12, N],
  drums: {
    k: 'x...x...x...x...',
    s: '....x.......x...',
    h: 'x.x.x.x.x.x.x.x.',
    o: '..x...x...x...x.',
    p: '..x...x.x...x...',
    c: '....x.......x...'
  },
  melody: [
    [72,T,76,T, 77,T,79,T, 81,T,84,T, 81,T,79,T],
    [79,T,77,T, 76,T,74,T, 77,T,79,T, 83,T,81,T],
    [83,T,79,T, 76,T,79,T, 83,T,86,T, 88,T,86,T],
    [84,T,81,T, 76,T,81,T, 84,T,88,T, 86,T,84,T],
    [77,T,81,T, 84,T,86,T, 88,T,86,T, 84,T,81,T],
    [79,T,83,T, 86,T,89,T, 91,T,89,T, 86,T,83,T],
    [88,T,84,T, 88,T,91,T, 95,T,91,T, 88,T,84,T],
    [86,T,84,T, 82,T,79,T, 82,T,84,T, 86,T,T,T]
  ]
};

const ENDING_VICTORY_SONG = {
  id: 'ending_victory',
  name: 'GLORY OF CHAMPIONS',
  type: 'synth',
  desc: 'Encerramento Épico e Triunfante dos Campeões.',
  bpm: 124, swing: 0,
  lead: 'saw', bassType: 'synth',
  roots: [48, 52, 53, 55, 48, 52, 53, 55],
  chords: [
    [60,64,67], [64,67,71], [65,69,72], [67,71,74],
    [60,64,67], [64,67,71], [65,69,72], [67,71,74]
  ],
  pad: 0.06,
  stab: 'x...x...x...x...', stabType: 'triangle', stabVol: 0.04,
  bass: [0,N,12,N, 0,N,7,N, 0,N,12,N, 0,N,7,N],
  drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
  melody: [
    [72,T,76,T, 79,T,84,T, 88,T,84,T, 79,T,76,T],
    [76,T,79,T, 83,T,88,T, 86,T,83,T, 79,T,76,T],
    [77,T,81,T, 84,T,89,T, 88,T,84,T, 81,T,77,T],
    [79,T,83,T, 86,T,91,T, 91,T,86,T, 83,T,79,T],
    [84,T,88,T, 91,T,96,T, 95,T,91,T, 88,T,84,T],
    [88,T,83,T, 86,T,91,T, 89,T,86,T, 83,T,81,T],
    [81,T,84,T, 88,T,89,T, 91,T,88,T, 84,T,81,T],
    [84,T,86,T, 88,T,91,T, 96,T,T,T,  96,T,T,T]
  ]
};

const ENDING_MOTIVATIONAL_SONG = {
  id: 'ending_motivational',
  name: 'SUNSET HORIZON',
  type: 'synth',
  desc: 'Encerramento Nostálgico, Quente e Motivacional.',
  bpm: 108, swing: 0,
  lead: 'pulse', bassType: 'synth',
  roots: [45, 41, 48, 43, 45, 41, 48, 43],
  chords: [
    [57,60,64], [53,57,60], [60,64,67], [55,59,62],
    [57,60,64], [53,57,60], [60,64,67], [55,59,62]
  ],
  pad: 0.07,
  stab: '..x.....x...x...', stabType: 'sine', stabVol: 0.03,
  bass: [0,N,0,N, 7,N,0,N, 0,N,0,N, 7,N,0,N],
  drums: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '........x.......' },
  melody: [
    [69,T,72,T, 76,T,79,T, 76,T,72,T, 69,T,T,T],
    [65,T,69,T, 72,T,77,T, 72,T,69,T, 65,T,T,T],
    [67,T,72,T, 76,T,79,T, 84,T,79,T, 76,T,72,T],
    [71,T,74,T, 79,T,83,T, 79,T,74,T, 71,T,T,T],
    [76,T,79,T, 81,T,84,T, 81,T,76,T, 72,T,69,T],
    [77,T,81,T, 84,T,89,T, 84,T,81,T, 77,T,72,T],
    [79,T,84,T, 88,T,91,T, 88,T,84,T, 79,T,76,T],
    [74,T,79,T, 83,T,86,T, 84,T,T,T,  84,T,T,T]
  ]
};

const SONGS = [
  {
    id: 'song1',
    name: 'ONE SECOND AHEAD',
    type: 'synth',
    desc: 'Fase 1 - Brasil GP: ritmo eletrizante de ultrapassagens e pura velocidade.',
    bpm: 148, swing: 0,
    lead: 'saw', bassType: 'rock',
    roots: [40, 48, 45, 50, 40, 48, 50, 47],
    chords: [
      [52,59,64], [48,55,60], [45,52,57], [50,57,62],
      [52,59,64], [48,55,60], [50,57,62], [47,54,59]
    ],
    pad: 0.04,
    stab: '..x...x...x...x.', stabType: 'sawtooth', stabVol: 0.035,
    bass: [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 0, 12, 0, 12],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
    melody: [
      [76,T,76,T, 79,T,81,T, 83,T,84,T, 83,T,81,T],
      [79,T,76,T, 72,T,76,T, 79,T,T,T,  81,T,79,T],
      [77,T,76,T, 74,T,77,T, 81,T,T,T,  84,T,83,T],
      [81,T,79,T, 78,T,81,T, 86,T,85,T, 83,T,81,T],
      [83,T,79,T, 76,T,79,T, 83,T,84,T, 86,T,84,T],
      [84,T,83,T, 81,T,79,T, 76,T,79,T, 81,T,84,T],
      [86,T,84,T, 83,T,81,T, 83,T,86,T, 88,T,86,T],
      [83,T,79,T, 76,T,74,T, 71,T,74,T, 76,T,T,T]
    ]
  },
  {
    id: 'song2',
    name: 'LAST TURN GLORY',
    type: 'synth',
    desc: 'Fase 2 - Serra Brasileira: adrenalina pura nas curvas de subida.',
    bpm: 142, swing: 0,
    lead: 'saw', bassType: 'funk',
    roots: [45, 41, 43, 40, 41, 38, 40, 45],
    chords: [
      [57,60,64], [53,57,60], [55,59,62], [52,55,59],
      [53,57,60], [50,53,57], [52,56,59], [57,60,64]
    ],
    pad: 0.05,
    stab: '....x.......x...', stabType: 'triangle', stabVol: 0.04,
    bass: [0, N, 0, N, 12, N, 0, 0, N, 12, N, 0, N, 12, 10, N],
    drums: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...', p: '..x...x.x...x...' },
    melody: [
      [69,T,72,T, 76,T,79,T, 81,T,79,T, 76,T,72,T],
      [77,T,76,T, 74,T,72,T, 74,T,77,T, 81,T,T,T],
      [79,T,77,T, 76,T,74,T, 76,T,79,T, 83,T,T,T],
      [76,T,74,T, 72,T,71,T, 72,T,76,T, 79,T,76,T],
      [81,T,79,T, 77,T,76,T, 77,T,81,T, 84,T,T,T],
      [79,T,77,T, 76,T,74,T, 76,T,79,T, 81,T,77,T],
      [76,T,74,T, 72,T,71,T, 72,T,74,T, 76,T,79,T],
      [81,T,76,T, 72,T,69,T, 64,T,69,T, 72,T,76,T]
    ]
  },
  {
    id: 'song3',
    name: 'FINAL LAP HERO',
    type: 'synth',
    desc: 'Fase 3 - Noite Urbana: duelo decisivo sob os holofotes do título.',
    bpm: 154, swing: 0,
    lead: 'saw', bassType: 'synth',
    roots: [38, 34, 36, 43, 38, 34, 41, 45],
    chords: [
      [50,57,62], [46,53,58], [48,55,60], [55,58,62],
      [50,57,62], [46,53,58], [53,57,60], [57,61,64]
    ],
    pad: 0.04,
    stab: 'x...x...x...x...', stabType: 'sawtooth', stabVol: 0.045,
    bass: [0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 12, 0, 0, 12, 10, 12],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' },
    melody: [
      [74,T,77,T, 81,T,86,T, 85,T,81,T, 77,T,74,T],
      [70,T,74,T, 77,T,82,T, 81,T,77,T, 74,T,70,T],
      [72,T,76,T, 79,T,84,T, 83,T,79,T, 76,T,72,T],
      [79,T,81,T, 82,T,84,T, 86,T,84,T, 82,T,81,T],
      [86,T,85,T, 81,T,77,T, 81,T,85,T, 86,T,89,T],
      [88,T,86,T, 82,T,77,T, 82,T,86,T, 88,T,90,T],
      [89,T,86,T, 84,T,81,T, 84,T,86,T, 89,T,93,T],
      [93,T,91,T, 89,T,86,T, 85,T,81,T, 77,T,74,T]
    ]
  },
  {
    id: 'turbo',
    name: 'TURBO HIGHWAY',
    type: 'synth',
    desc: 'Rock sintetizado clássico de pé embaixo (Top Gear).',
    bpm: 150, swing: 0,
    lead: 'saw', bassType: 'rock',
    roots: [40, 40, 36, 38, 40, 43, 36, 38],
    chords: [[52,59,64],[52,59,64],[48,55,60],[50,57,62],[52,59,64],[55,62,67],[48,55,60],[50,57,62]],
    pad: 0,
    stab: '....x.....x.....', stabType: 'sawtooth', stabVol: 0.03,
    bass: [0,N,0,N, 0,N,12,N, 0,N,0,N, 0,N,12,N],
    drums: { k: 'x.....x.x.x...x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' },
    melody: [
      [71,T,76,T, _,76,79,T, 76,T,74,T, 71,T,T,T],
      [71,T,76,T, _,76,79,T, 83,T,81,T, 79,T,76,T],
      [72,T,79,T, _,79,84,T, 79,T,76,T, 72,T,T,T],
      [74,T,78,T, _,78,81,T, 78,T,74,T, 69,71,74,78],
      [71,T,76,T, _,76,79,T, 76,T,74,T, 71,T,T,T],
      [74,T,79,T, _,79,83,T, 79,T,74,T, 71,T,74,T],
      [76,T,79,T, _,84,T,83, 79,T,76,T, 72,T,67,T],
      [74,T,78,T, _,81,T,78, 74,T,81,T, 86,T,85,T]
    ]
  },
  {
    id: 'nitro',
    name: 'NITRO OVERDRIVE',
    type: 'synth',
    desc: 'Eurobeat frenético: aceleração insana com pedal colado no fundo.',
    bpm: 156, swing: 0,
    lead: 'saw', bassType: 'rock',
    roots: [45, 41, 48, 43, 45, 41, 43, 47],
    chords: [
      [57,60,64], [53,57,60], [60,64,67], [55,59,62],
      [57,60,64], [53,57,60], [55,59,62], [59,62,65]
    ],
    pad: 0.04,
    stab: '..x...x...x...x.', stabType: 'sawtooth', stabVol: 0.035,
    bass: [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 0, 12, 0, 12],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
    melody: [
      [81,T,81,T, 84,T,86,T, 88,T,86,T, 84,T,81,T],
      [84,T,81,T, 77,T,81,T, 84,T,T,T,  86,T,84,T],
      [84,T,86,T, 88,T,91,T, 93,T,91,T, 88,T,84,T],
      [86,T,84,T, 83,T,84,T, 86,T,T,T,  88,T,86,T],
      [88,T,86,T, 84,T,81,T, 84,T,88,T, 91,T,88,T],
      [89,T,88,T, 86,T,84,T, 81,T,84,T, 86,T,89,T],
      [91,T,89,T, 88,T,86,T, 88,T,91,T, 93,T,91,T],
      [93,T,91,T, 88,T,86,T, 83,T,86,T, 88,T,T,T]
    ]
  },
  {
    id: 'neon',
    name: 'NEON CIRCUIT',
    type: 'synth',
    desc: 'Synthwave noturno: corrida urbana veloz entre arranha-céus iluminados.',
    bpm: 152, swing: 0,
    lead: 'pulse', bassType: 'synth',
    roots: [38, 41, 45, 43, 38, 41, 46, 45],
    chords: [
      [50,57,62], [53,57,60], [57,60,64], [55,59,62],
      [50,57,62], [53,57,60], [58,62,65], [57,61,64]
    ],
    pad: 0.05,
    stab: 'x...x...x...x...', stabType: 'triangle', stabVol: 0.04,
    bass: [0, N, 0, 12, 0, N, 0, 12, 0, N, 0, 12, 0, 12, 10, N],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '....x.......x...' },
    melody: [
      [74,T,77,T, 81,T,86,T, 85,T,81,T, 77,T,74,T],
      [77,T,81,T, 84,T,89,T, 88,T,84,T, 81,T,77,T],
      [81,T,84,T, 88,T,93,T, 91,T,88,T, 84,T,81,T],
      [79,T,83,T, 86,T,91,T, 89,T,86,T, 83,T,79,T],
      [86,T,84,T, 81,T,77,T, 81,T,86,T, 88,T,86,T],
      [88,T,86,T, 84,T,81,T, 84,T,88,T, 89,T,88,T],
      [89,T,91,T, 93,T,96,T, 94,T,91,T, 89,T,86,T],
      [88,T,84,T, 81,T,77,T, 74,T,77,T, 81,T,T,T]
    ]
  },
  {
    id: 'redline',
    name: 'REDLINE CHASE',
    type: 'synth',
    desc: 'Rock industrial feroz: no conta-giros vermelho em busca da liderança.',
    bpm: 158, swing: 0,
    lead: 'saw', bassType: 'rock',
    roots: [40, 43, 45, 47, 40, 45, 43, 42],
    chords: [
      [52,59,64], [55,59,62], [57,60,64], [59,62,67],
      [52,59,64], [57,60,64], [55,59,62], [54,57,62]
    ],
    pad: 0.04,
    stab: '....x.......x.x.', stabType: 'sawtooth', stabVol: 0.038,
    bass: [0, 12, 0, 12, 0, 0, 12, 0, 0, 12, 0, 12, 0, 12, 10, 12],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' },
    melody: [
      [76,T,79,T, 81,T,84,T, 88,T,84,T, 81,T,79,T],
      [79,T,83,T, 86,T,91,T, 88,T,86,T, 83,T,79,T],
      [81,T,84,T, 88,T,93,T, 91,T,88,T, 84,T,81,T],
      [83,T,86,T, 89,T,95,T, 93,T,89,T, 86,T,83,T],
      [88,T,84,T, 81,T,79,T, 81,T,84,T, 88,T,91,T],
      [93,T,91,T, 88,T,84,T, 88,T,93,T, 95,T,93,T],
      [91,T,88,T, 86,T,83,T, 86,T,91,T, 93,T,91,T],
      [88,T,84,T, 81,T,76,T, 74,T,76,T, 79,T,T,T]
    ]
  },
  {
    id: 'apex',
    name: 'APEX PREDATOR',
    type: 'synth',
    desc: 'Funk-metal rápido: ataque cirúrgico no ponto de tangência da curva.',
    bpm: 150, swing: 0,
    lead: 'saw', bassType: 'funk',
    roots: [43, 46, 38, 41, 43, 46, 45, 41],
    chords: [
      [55,58,62], [58,62,65], [50,57,62], [53,57,60],
      [55,58,62], [58,62,65], [57,60,64], [53,57,60]
    ],
    pad: 0.05,
    stab: '..x...x...x...x.', stabType: 'triangle', stabVol: 0.042,
    bass: [0, N, 0, N, 12, N, 0, 0, N, 12, N, 0, N, 12, 10, N],
    drums: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', p: '..x...x.x...x...' },
    melody: [
      [75,T,79,T, 82,T,87,T, 86,T,82,T, 79,T,75,T],
      [78,T,82,T, 85,T,90,T, 89,T,85,T, 82,T,78,T],
      [74,T,77,T, 81,T,86,T, 84,T,81,T, 77,T,74,T],
      [77,T,81,T, 84,T,89,T, 88,T,84,T, 81,T,77,T],
      [82,T,86,T, 87,T,90,T, 92,T,90,T, 87,T,82,T],
      [85,T,89,T, 90,T,93,T, 94,T,93,T, 89,T,85,T],
      [87,T,90,T, 92,T,95,T, 94,T,92,T, 90,T,87,T],
      [89,T,86,T, 82,T,79,T, 75,T,79,T, 82,T,T,T]
    ]
  },
  {
    id: 'thunder',
    name: 'THUNDER ALLEY',
    type: 'synth',
    desc: 'Heavy Metal sinfônico: chuva, relâmpagos e velocidade sem limites.',
    bpm: 154, swing: 0,
    lead: 'saw', bassType: 'rock',
    roots: [47, 43, 40, 45, 47, 43, 45, 46],
    chords: [
      [59,62,66], [55,59,62], [52,55,59], [57,60,64],
      [59,62,66], [55,59,62], [57,61,64], [58,62,65]
    ],
    pad: 0.06,
    stab: 'x...x...x...x...', stabType: 'sawtooth', stabVol: 0.045,
    bass: [0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 12, 0, 0, 12, 10, 12],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
    melody: [
      [71,T,74,T, 78,T,83,T, 81,T,78,T, 74,T,71,T],
      [75,T,79,T, 83,T,87,T, 86,T,83,T, 79,T,75,T],
      [72,T,76,T, 79,T,84,T, 83,T,79,T, 76,T,72,T],
      [77,T,81,T, 84,T,89,T, 88,T,84,T, 81,T,77,T],
      [83,T,86,T, 90,T,95,T, 93,T,90,T, 86,T,83,T],
      [87,T,90,T, 93,T,98,T, 96,T,93,T, 90,T,87,T],
      [89,T,93,T, 95,T,99,T, 98,T,95,T, 93,T,89,T],
      [95,T,93,T, 90,T,86,T, 83,T,86,T, 90,T,T,T]
    ]
  },
  {
    id: 'burnout',
    name: 'BURNOUT FEVER',
    type: 'synth',
    desc: 'Arcade Rush a 160 BPM: fumaça de pneu e rotação máxima no asfalto.',
    bpm: 160, swing: 0,
    lead: 'pulse', bassType: 'synth',
    roots: [48, 51, 44, 46, 48, 51, 46, 47],
    chords: [
      [60,63,67], [63,67,70], [56,60,63], [58,62,65],
      [60,63,67], [63,67,70], [58,62,65], [59,62,65]
    ],
    pad: 0.04,
    stab: '..x.....x...x.x.', stabType: 'sawtooth', stabVol: 0.04,
    bass: [0, 12, 0, 12, 0, 12, 0, 12, 0, 12, 0, 12, 0, 0, 12, 12],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' },
    melody: [
      [72,T,75,T, 79,T,84,T, 87,T,84,T, 79,T,75,T],
      [75,T,79,T, 82,T,87,T, 90,T,87,T, 82,T,79,T],
      [68,T,72,T, 75,T,80,T, 83,T,80,T, 75,T,72,T],
      [70,T,74,T, 77,T,82,T, 85,T,82,T, 77,T,74,T],
      [84,T,87,T, 91,T,96,T, 95,T,91,T, 87,T,84,T],
      [87,T,91,T, 94,T,99,T, 98,T,94,T, 91,T,87,T],
      [89,T,92,T, 96,T,101,T, 99,T,96,T, 92,T,89,T],
      [96,T,94,T, 91,T,87,T, 84,T,87,T, 91,T,T,T]
    ]
  },
  {
    id: 'mp3_beyond',
    name: 'BEYOND FINAL BEND',
    type: 'file',
    file: 'musics/Beyond_the_Final_Bend.mp3',
    desc: 'Trilha MP3: Beyond the Final Bend (64 kbps streaming).'
  },
  {
    id: 'mp3_final_turn',
    name: 'FINAL TURN PURSUIT',
    type: 'file',
    file: 'musics/Final_Turn_Pursuit.mp3',
    desc: 'Trilha MP3: Final Turn Pursuit (64 kbps streaming).'
  },
  {
    id: 'mp3_midnight',
    name: 'MIDNIGHT MARKERS',
    type: 'file',
    file: 'musics/Midnight_Mile_Markers.mp3',
    desc: 'Trilha MP3: Midnight Mile Markers (64 kbps streaming).'
  },
  {
    id: 'mp3_one_more',
    name: 'ONE MORE RUN',
    type: 'file',
    file: 'musics/One_More_Run.mp3',
    desc: 'Trilha MP3: One More Run (64 kbps streaming).'
  },
  {
    id: 'mp3_guardrail',
    name: 'PASSING GUARDRAIL',
    type: 'file',
    file: 'musics/Passing_the_Guardrail.mp3',
    desc: 'Trilha MP3: Passing the Guardrail (64 kbps streaming).'
  },
  {
    id: 'mp3_redline_hor',
    name: 'REDLINE HORIZON',
    type: 'file',
    file: 'musics/Redline_Horizon.mp3',
    desc: 'Trilha MP3: Redline Horizon (64 kbps streaming).'
  },
  {
    id: 'mp3_redline_pur',
    name: 'REDLINE PURSUIT',
    type: 'file',
    file: 'musics/Redline_Pursuit.mp3',
    desc: 'Trilha MP3: Redline Pursuit (64 kbps streaming).'
  },
  {
    id: 'mp3_redline_vic',
    name: 'REDLINE VICTORY',
    type: 'file',
    file: 'musics/Redline_Victory_Lap.mp3',
    desc: 'Trilha MP3: Redline Victory Lap (64 kbps streaming).'
  },
  {
    id: 'mp3_final_corner',
    name: 'THE FINAL CORNER',
    type: 'file',
    file: 'musics/The_Final_Corner.mp3',
    desc: 'Trilha MP3: The Final Corner (64 kbps streaming).'
  },
  {
    id: 'mp3_rearview',
    name: 'VICTORY REARVIEW',
    type: 'file',
    file: 'musics/Victory_in_the_Rearview.mp3',
    desc: 'Trilha MP3: Victory in the Rearview (64 kbps streaming).'
  }
];

class AudioManager {
  constructor() {
    this.ctx = null;
    this._enabled = true;
    this.engineOsc = null;
    this.engineGain = null;
    this.skidGain = null;
    this.skidSrc = null;
    this.turboGain = null;
    this._musicPlaying = false;
    this.musicInterval = null;
    this.step = 0;
    this.titleStep = 0;
    this.endingStep = 0;
    this.songIndex = 0;
    this.musicBus = null;
    this.noiseBuf = null;
    this.nextNoteTime = 0;
    this.audioElements = {};
    this.titleAudio = null;
    this.titlePlaying = false;
    this.musicVolume = 0.60;
    this.sfxVolume = 0.80;
    this.musicEnabled = true;
    this.sfxBus = null;
    try {
      const savedMusic = localStorage.getItem('lh44_music_enabled');
      if (savedMusic !== null) {
        this.musicEnabled = (savedMusic === 'true');
      }
      const savedMVol = localStorage.getItem('lh44_music_volume');
      if (savedMVol !== null) {
        this.musicVolume = Math.max(0, Math.min(1.0, parseFloat(savedMVol)));
      }
      const savedSVol = localStorage.getItem('lh44_sfx_volume');
      if (savedSVol !== null) {
        this.sfxVolume = Math.max(0, Math.min(1.0, parseFloat(savedSVol)));
      }
    } catch (_) {}
  }

  get enabled() {
    return this._enabled;
  }
  set enabled(val) {
    this._enabled = !!val;
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setValueAtTime(this._enabled ? this.sfxVolume : 0, this.ctx.currentTime);
    }
    if (this.titleAudio) {
      this.titleAudio.volume = (this._enabled && this.musicEnabled) ? this.musicVolume : 0;
      if (!this._enabled) {
        try { this.titleAudio.pause(); } catch (_) {}
      }
    }
    this.syncMusicPlayback();
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1.0, val));
    try {
      localStorage.setItem('lh44_music_volume', this.musicVolume.toFixed(2));
    } catch (_) {}
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setValueAtTime((this.musicEnabled && this._enabled) ? this.musicVolume * 0.40 : 0, this.ctx.currentTime);
    }
    for (const id in this.audioElements) {
      const a = this.audioElements[id];
      if (a) a.volume = (this._enabled && this.musicEnabled) ? this.musicVolume : 0;
    }
    if (this.titleAudio) {
      this.titleAudio.volume = (this._enabled && this.musicEnabled) ? this.musicVolume : 0;
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1.0, val));
    try {
      localStorage.setItem('lh44_sfx_volume', this.sfxVolume.toFixed(2));
    } catch (_) {}
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setValueAtTime(this._enabled ? this.sfxVolume : 0, this.ctx.currentTime);
    }
  }

  setMusicEnabled(val) {
    this.musicEnabled = !!val;
    try {
      localStorage.setItem('lh44_music_enabled', this.musicEnabled ? 'true' : 'false');
    } catch (_) {}
    if (!this.musicEnabled) {
      this.pauseAllFileMusic(false);
      if (this.titleAudio) {
        try { this.titleAudio.pause(); } catch (_) {}
      }
      if (this.musicBus && this.ctx) {
        this.musicBus.gain.setValueAtTime(0, this.ctx.currentTime);
      }
    } else {
      if (this.musicBus && this.ctx && this._enabled) {
        this.musicBus.gain.setValueAtTime(this.musicVolume * 0.40, this.ctx.currentTime);
      }
      this.syncMusicPlayback();
    }
  }

  toggleMusic() {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  playCountdownBeep(isGo = false) {
    if (!this._enabled) return;
    if (isGo) {
      this.playBeep(880, 0.22);
    } else {
      this.playBeep(440, 0.08);
    }
  }

  _triggerAudioElementUnlock() {
    try {
      if (!this._unlockAudioEl) {
        this._unlockAudioEl = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAP8A/w==');
      }
      const p = this._unlockAudioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().then(() => {
              this.nextNoteTime = this.ctx.currentTime + 0.05;
            }).catch(() => {});
          }
        }).catch(() => {});
      }
    } catch (_) {}
  }

  unlockAudio(forceStartTitle = true) {
    if (!this._enabled) return;
    if (!this.ctx) this.init();
    this._triggerAudioElementUnlock();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (this.musicBus) {
          this.musicBus.gain.setValueAtTime(this._enabled ? 0.38 : 0, this.ctx.currentTime);
        }
        this.nextNoteTime = this.ctx.currentTime + 0.05;
        const g = window.game || window.gameInstance;
        const isMenu = !g || (g.state === 'MENU' || g.state === 'MODE_SELECT' || g.state === 'DIFFICULTY_SELECT' || g.state === 'TRACK_SELECT' || g.state === 'CAR_SELECT' || g.state === 'COLOR_SELECT' || g.state === 'NAME_INPUT');
        if (forceStartTitle && isMenu && !this._musicPlaying && !this.titlePlaying) {
          this.playTitleMusic();
        }
      }).catch(() => {});
      return;
    }

    const g = window.game || window.gameInstance;
    const isMenu = !g || (g.state === 'MENU' || g.state === 'MODE_SELECT' || g.state === 'DIFFICULTY_SELECT' || g.state === 'TRACK_SELECT' || g.state === 'CAR_SELECT' || g.state === 'COLOR_SELECT' || g.state === 'NAME_INPUT');
    if (forceStartTitle && isMenu && !this.titlePlaying && !this._musicPlaying) {
      this.playTitleMusic();
    }
  }

  playTitleMusic() {
    if (!this._enabled || !this.musicEnabled) return;
    if (this.titlePlaying) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          this.nextNoteTime = this.ctx.currentTime + 0.05;
        }).catch(() => {});
      }
      return;
    }
    if (this._musicPlaying) return;

    const g = window.game || window.gameInstance;
    if (g && (g.state === 'RACING' || g.state === 'COUNTDOWN' || g.state === 'PAUSED' || g.state === 'RESUME_COUNTDOWN')) {
      return;
    }

    if (this.endingPlaying) {
      this.stopEndingMusic();
    }

    if (!this.ctx) this.init();
    this.titlePlaying = true;
    this.titleStep = 0;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (this.musicBus) {
          this.musicBus.gain.setValueAtTime(this._enabled ? 0.38 : 0, this.ctx.currentTime);
        }
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }).catch(() => {});
    } else if (this.ctx && this.ctx.state === 'running') {
      if (this.musicBus) {
        this.musicBus.gain.setValueAtTime(this._enabled ? 0.38 : 0, this.ctx.currentTime);
      }
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }
    this.startMusic();
  }

  playEndingMusic(isTop3 = true) {
    this.stopTitleMusic();
    this.musicPlaying = false;
    if (!this._enabled || !this.musicEnabled) return;
    this.endingPlaying = true;
    this.endingSongType = isTop3 ? 'victory' : 'motivational';
    this.endingStep = 0;
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (this.musicBus) {
          this.musicBus.gain.setValueAtTime(this._enabled ? 0.38 : 0, this.ctx.currentTime);
        }
      }).catch(() => {});
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }
    this.startMusic();
  }

  stopEndingMusic() {
    this.endingPlaying = false;
    this.endingStep = 0;
  }

  stopTitleMusic() {
    this.titlePlaying = false;
    this.titleStep = 0;
    if (this.titleAudio) {
      try {
        this.titleAudio.pause();
        this.titleAudio.currentTime = 0;
      } catch (_) {}
    }
  }

  get musicPlaying() {
    return this._musicPlaying;
  }
  set musicPlaying(val) {
    this._musicPlaying = !!val;
    if (this._musicPlaying) {
      this.titlePlaying = false;
      this.endingPlaying = false;
    }
    this.syncMusicPlayback();
  }

  getFileAudio(song) {
    if (!song || song.type !== 'file' || !song.file) return null;
    if (!this.audioElements[song.id]) {
      try {
        const audio = new Audio();
        audio.src = encodeURI(song.file);
        audio.loop = true;
        audio.preload = 'none';
        audio.volume = this._enabled ? this.musicVolume : 0;
        audio.addEventListener('error', () => {
          // Fallback silencioso caso o MP3 falhe offline
          try { audio.pause(); } catch (_) {}
        });
        this.audioElements[song.id] = audio;
      } catch (_) {}
    }
    return this.audioElements[song.id] || null;
  }

  initAudioElements() {
    // Carregamento sob demanda em getFileAudio() para não baixar os MP3s na abertura do jogo
  }

  pauseAllFileMusic(resetTime = false) {
    for (const id in this.audioElements) {
      const a = this.audioElements[id];
      if (a) {
        try {
          a.pause();
          if (resetTime) a.currentTime = 0;
        } catch (_) {}
      }
    }
  }

  syncMusicPlayback() {
    const song = SONGS[this.songIndex];
    if (!this._enabled || !this._musicPlaying || !this.musicEnabled) {
      this.pauseAllFileMusic(false);
      return;
    }

    if (!song) return;

    if (song.type === 'file') {
      const curAudio = this.getFileAudio(song);
      for (const id in this.audioElements) {
        const a = this.audioElements[id];
        if (a && a !== curAudio) {
          try {
            a.pause();
            a.currentTime = 0;
          } catch (_) {}
        }
      }
      if (curAudio) {
        curAudio.loop = true;
        curAudio.volume = (this._enabled && this.musicEnabled) ? this.musicVolume : 0;
        const p = curAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    } else {
      // Synth song (TURBO HIGHWAY): pausa qualquer áudio MP3
      this.pauseAllFileMusic(false);
    }
  }

  restartMusic() {
    this.step = 0;
    if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.08;
    const song = SONGS[this.songIndex];
    if (song && song.type === 'file') {
      const a = this.getFileAudio(song);
      if (a) {
        try { a.currentTime = 0; } catch (_) {}
      }
    }
    this.syncMusicPlayback();
  }

  initNoiseBuffer() {
    if (this.noiseBuf || !this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = noiseBuffer;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this._triggerAudioElementUnlock();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Auto-recuperação do contexto de áudio em mobile / aba minimizada
    const resumeAudio = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('focus', resumeAudio);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') resumeAudio();
    });

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.setValueAtTime(this.musicEnabled ? this.musicVolume * 0.40 : 0, this.ctx.currentTime);
    this.musicBus.connect(this.ctx.destination);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.setValueAtTime(this._enabled ? this.sfxVolume : 0, this.ctx.currentTime);
    this.sfxBus.connect(this.ctx.destination);

    // Buffer de dados em memória para percussão/bateria (zero nós ativos/zero ruído em menus)
    this.initNoiseBuffer();

    this.initAudioElements();
    this.startMusic();
  }

  startRaceEffects() {
    if (!this.ctx || !this._enabled) return;
    if (this.engineOsc) return;

    const t = this.ctx.currentTime;
    const dest = this.sfxBus || this.ctx.destination;

    // 1. Motor do carro (Sawtooth/Triangle com filtro lowpass modulado por RPM e modelo do carro)
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0, t);

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(520, t);

    this.engineOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(dest);
    this.engineOsc.start(t);

    // 2. Frenagem / derrapagem (Ruído filtrado em bandpass)
    this.initNoiseBuffer();
    if (this.noiseBuf) {
      this.skidSrc = this.ctx.createBufferSource();
      this.skidSrc.buffer = this.noiseBuf;
      this.skidSrc.loop = true;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1450, t);
      noiseFilter.Q.setValueAtTime(2.8, t);

      this.skidGain = this.ctx.createGain();
      this.skidGain.gain.setValueAtTime(0, t);

      this.skidSrc.connect(noiseFilter);
      noiseFilter.connect(this.skidGain);
      this.skidGain.connect(dest);
      this.skidSrc.start(t);
    }

    // 3. Nitro / Turbo (Onda senoidal 800Hz)
    this.turboOsc = this.ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.setValueAtTime(0, t);
    this.turboOsc.frequency.setValueAtTime(800, t);
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(dest);
    this.turboOsc.start(t);

    // 4. Vibração de Zebra (58Hz grave) e Chiado de Asfalto Molhado (ruído filtrado)
    this.rumbleOsc = this.ctx.createOscillator();
    this.rumbleOsc.type = 'triangle';
    this.rumbleOsc.frequency.setValueAtTime(58, t);
    this.rumbleGain = this.ctx.createGain();
    this.rumbleGain.gain.setValueAtTime(0, t);
    this.rumbleOsc.connect(this.rumbleGain);
    this.rumbleGain.connect(dest);
    this.rumbleOsc.start(t);

    if (this.noiseBuf) {
      this.rainSrc = this.ctx.createBufferSource();
      this.rainSrc.buffer = this.noiseBuf;
      this.rainSrc.loop = true;

      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'highpass';
      rainFilter.frequency.setValueAtTime(2200, t);

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.setValueAtTime(0, t);

      this.rainSrc.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(dest);
      this.rainSrc.start(t);
    }
  }

  stopRaceEffects() {
    if (this.engineOsc) {
      try { this.engineOsc.stop(); this.engineOsc.disconnect(); } catch (_) {}
      this.engineOsc = null;
    }
    if (this.engineGain) {
      try { this.engineGain.disconnect(); } catch (_) {}
      this.engineGain = null;
    }
    if (this.engineFilter) {
      try { this.engineFilter.disconnect(); } catch (_) {}
      this.engineFilter = null;
    }
    if (this.skidSrc) {
      try { this.skidSrc.stop(); this.skidSrc.disconnect(); } catch (_) {}
      this.skidSrc = null;
    }
    if (this.skidGain) {
      try { this.skidGain.disconnect(); } catch (_) {}
      this.skidGain = null;
    }
    if (this.turboOsc) {
      try { this.turboOsc.stop(); this.turboOsc.disconnect(); } catch (_) {}
      this.turboOsc = null;
    }
    if (this.turboGain) {
      try { this.turboGain.disconnect(); } catch (_) {}
      this.turboGain = null;
    }
    if (this.rumbleOsc) {
      try { this.rumbleOsc.stop(); this.rumbleOsc.disconnect(); } catch (_) {}
      this.rumbleOsc = null;
    }
    if (this.rumbleGain) {
      try { this.rumbleGain.disconnect(); } catch (_) {}
      this.rumbleGain = null;
    }
    if (this.rainSrc) {
      try { this.rainSrc.stop(); this.rainSrc.disconnect(); } catch (_) {}
      this.rainSrc = null;
    }
    if (this.rainGain) {
      try { this.rainGain.disconnect(); } catch (_) {}
      this.rainGain = null;
    }
  }

  silenceEffects() {
    this.stopRaceEffects();
  }

  updateEngineRpm(rpm, isAccelerating, isNitro, carId = 'default', inTunnel = false) {
    if (!this.ctx || !this._enabled) return;
    if (!this.engineOsc) this.startRaceEffects();
    if (!this.engineOsc || !this.engineGain) return;
    const t = this.ctx.currentTime;

    let baseFreq = 42;
    let maxFreqOffset = 165;
    let filterBase = 520;
    let filterScale = 900;
    let oscType = 'sawtooth';

    if (carId === 'uno') {
      // Uno Mille: agudo, áspero, ronco estridente e rápido (8V italiano)
      baseFreq = 52;
      maxFreqOffset = 210;
      filterBase = 720;
      filterScale = 1400;
      oscType = 'sawtooth';
    } else if (carId === 'fusca' || carId === 'brasilia' || carId === 'kombi') {
      // Boxer refrigerado a ar: batida cadenciada, mais grave e encorpada
      baseFreq = 34;
      maxFreqOffset = 135;
      filterBase = 410;
      filterScale = 680;
      oscType = 'triangle';
    } else if (carId === 'opala' || carId === 'santana' || carId === 'rural') {
      // 6 Cilindros / Motores grandes: ronco forte e encorpado com graves potentes
      baseFreq = 36;
      maxFreqOffset = 155;
      filterBase = 580;
      filterScale = 1150;
      oscType = 'sawtooth';
    } else {
      // Hatches modernos (Gol, HB20, Corsa, 206, Civic, etc): 4 cilindros equilibrado
      baseFreq = 42;
      maxFreqOffset = 170;
      filterBase = 540;
      filterScale = 950;
      oscType = 'sawtooth';
    }

    if (this.engineOsc.type !== oscType) {
      this.engineOsc.type = oscType;
    }

    const targetFreq = baseFreq + (rpm / 7600) * maxFreqOffset + (isAccelerating ? 22 : 0) + (isNitro ? 48 : 0);
    this.engineOsc.frequency.setTargetAtTime(targetFreq, t, 0.04);

    if (this.engineFilter) {
      const baseFilt = filterBase + (rpm / 7600) * filterScale + (isAccelerating ? 150 : 0);
      const targetFilter = inTunnel ? Math.max(260, baseFilt * 0.62) : baseFilt;
      this.engineFilter.frequency.setTargetAtTime(targetFilter, t, 0.05);
      this.engineFilter.Q.setTargetAtTime(inTunnel ? 4.2 : 1.0, t, 0.06);
    }

    const targetGain = this._enabled ? ((0.07 + (rpm / 7600) * 0.11) * (inTunnel ? 1.18 : 1.0)) : 0;
    this.engineGain.gain.setTargetAtTime(targetGain, t, 0.04);
  }

  setSkid(isSkidding) {
    if (!this.ctx || !this._enabled) return;
    if (isSkidding && !this.skidGain) this.startRaceEffects();
    if (!this.skidGain) return;
    const t = this.ctx.currentTime;
    this.skidGain.gain.setTargetAtTime(this._enabled && isSkidding ? 0.14 : 0, t, 0.03);
  }

  setSurfaceFx(onRumble, rainFactor = 0, speedRatio = 0) {
    if (!this.ctx || !this._enabled) return;
    const t = this.ctx.currentTime;
    if (this.rumbleGain) {
      const targetRumble = (onRumble && speedRatio > 0.15) ? (0.075 * Math.min(1.0, speedRatio)) : 0;
      this.rumbleGain.gain.setTargetAtTime(targetRumble, t, 0.025);
    }
    if (this.rainGain) {
      const targetRain = (rainFactor > 0.05 && speedRatio > 0.1) ? (0.045 * rainFactor * Math.min(1.0, speedRatio)) : 0;
      this.rainGain.gain.setTargetAtTime(targetRain, t, 0.06);
    }
  }

  triggerNitroSound() {
    if (!this.ctx || !this._enabled) return;
    if (!this.turboGain) this.startRaceEffects();
    if (!this.turboGain) return;
    const t = this.ctx.currentTime;
    this.turboGain.gain.cancelScheduledValues(t);
    this.turboGain.gain.setValueAtTime(0.18, t);
    this.turboGain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    this.turboGain.gain.setTargetAtTime(0, t + 1.2, 0.02);
  }

  playWhoosh(intensity = 1.0) {
    if (!this.ctx || !this._enabled || this.ctx.state !== 'running') return;
    this.initNoiseBuffer();
    if (!this.noiseBuf) return;
    try {
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.4, t);
      filter.frequency.setValueAtTime(260, t);
      filter.frequency.exponentialRampToValueAtTime(2800, t + 0.16);
      filter.frequency.exponentialRampToValueAtTime(340, t + 0.44);

      const gain = this.ctx.createGain();
      const peakVol = Math.max(0.04, Math.min(0.24, 0.16 * intensity));
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peakVol, t + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus || this.ctx.destination);
      src.start(t, Math.random() * 1.5, 0.48);
    } catch (_) {}
  }

  playThunder() {
    if (!this.ctx || !this._enabled || this.ctx.state !== 'running') return;
    this.initNoiseBuffer();
    if (!this.noiseBuf) return;
    try {
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, t);
      filter.frequency.exponentialRampToValueAtTime(42, t + 1.5);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus || this.ctx.destination);
      src.start(t);
      src.stop(t + 1.65);
    } catch (_) {}
  }

  playCrash() {
    if (!this.ctx || !this._enabled || this.ctx.state !== 'running') return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.22);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxBus || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    } catch (_) {}
  }

  playBeep(freq = 440, duration = 0.1) {
    if (!this.ctx || !this._enabled || this.ctx.state !== 'running') return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(this.sfxBus || this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch (_) {}
  }

  // ------------------------------------------------------------------
  // SINTETIZADOR DE TRILHAS (ESTILO OUT RUN / TOP GEAR)
  // ------------------------------------------------------------------
  m2f(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  voice(type, freq, t, dur, vol, o) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      const ctx = this.ctx;
      const pick = (v, d) => (v !== undefined ? v : d);
      const a = pick(o.a, 0.005), d = pick(o.d, 0.08), s = pick(o.s, 0.7), r = pick(o.r, 0.08);
      const osc = ctx.createOscillator();
      osc.type = type;
      const curT = ctx.currentTime;
      const startT = (t < curT) ? curT : t;
      osc.frequency.setValueAtTime(freq, startT);
      if (o.detune) osc.detune.setValueAtTime(o.detune, startT);

      const g = ctx.createGain();
      const end = startT + Math.max(dur, a + d);
      g.gain.setValueAtTime(0.0001, startT);
      g.gain.linearRampToValueAtTime(vol, startT + a);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, vol * s), startT + a + d);
      g.gain.setValueAtTime(Math.max(0.0002, vol * s), end);
      g.gain.linearRampToValueAtTime(0.0001, end + r);

      let node = osc;
      if (o.cutoff) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        const sweep = o.sweep || 1;
        f.frequency.setValueAtTime(o.cutoff * sweep, startT);
        if (sweep !== 1) f.frequency.exponentialRampToValueAtTime(o.cutoff, startT + (o.sweepT || 0.12));
        f.Q.value = o.q || 0.7;
        osc.connect(f);
        node = f;
      }
      node.connect(g);
      g.connect(this.musicBus);

      if (o.vib && dur > 0.18) {
        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        lfo.frequency.value = 5.4;
        lg.gain.value = o.vib;
        lfo.connect(lg);
        lg.connect(osc.frequency);
        lfo.start(startT + 0.12);
        lfo.stop(end + r + 0.02);
      }
      osc.start(startT);
      osc.stop(end + r + 0.03);
    } catch (_) {}
  }

  marimba(freq, t, vol) {
    this.voice('sine', freq, t, 0, vol, { a: 0.002, d: 0.34, s: 0.02, r: 0.03 });
    this.voice('sine', freq * 2.0, t, 0, vol * 0.42, { a: 0.002, d: 0.16, s: 0.02, r: 0.02 });
    this.voice('triangle', freq * 4.01, t, 0, vol * 0.16, { a: 0.001, d: 0.07, s: 0.02, r: 0.02 });
  }

  noiseHit(t, dur, vol, ftype, freq, q) {
    if (!this.noiseBuf) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = ftype;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q || 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicBus);
    src.start(t, Math.random() * 1.4, dur + 0.05);
  }

  kick(t, v) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(158, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.95 * v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
    o.connect(g);
    g.connect(this.musicBus);
    o.start(t);
    o.stop(t + 0.3);
  }

  snare(t, v) {
    this.noiseHit(t, 0.15, 0.55 * v, 'bandpass', 1900, 0.9);
    this.voice('triangle', 205, t, 0, 0.34 * v, { a: 0.001, d: 0.08, s: 0.02, r: 0.02 });
  }

  hat(t, v, open) {
    this.noiseHit(t, open ? 0.16 : 0.035, (open ? 0.10 : 0.065) * v, 'highpass', 8400, 0.9);
  }

  clap(t, v) {
    this.noiseHit(t, 0.05, 0.36 * v, 'bandpass', 1500, 1.1);
    this.noiseHit(t + 0.012, 0.05, 0.34 * v, 'bandpass', 1500, 1.1);
    this.noiseHit(t + 0.026, 0.19, 0.30 * v, 'bandpass', 1300, 1.0);
  }

  conga(t, f, v) {
    this.voice('sine', f, t, 0, 0.30 * v, { a: 0.001, d: 0.10, s: 0.02, r: 0.02 });
    this.voice('triangle', f * 1.5, t, 0, 0.10 * v, { a: 0.001, d: 0.04, s: 0.02, r: 0.02 });
  }

  padChord(notes, t, dur, vol) {
    for (let i = 0; i < notes.length; i++) {
      const f = this.m2f(notes[i] - 12);
      this.voice('sawtooth', f, t, dur * 0.94, vol / notes.length, { a: 0.28, d: 0.25, s: 0.8, r: 0.4, cutoff: 1300, detune: -8 });
      this.voice('sawtooth', f, t, dur * 0.94, vol / notes.length, { a: 0.28, d: 0.25, s: 0.8, r: 0.4, cutoff: 1300, detune: 8 });
    }
  }

  playLead(song, midi, t, dur) {
    if (!song || song.type !== 'synth') return;
    const f = this.m2f(midi);
    switch (song.lead) {
      case 'marimba':
        this.marimba(f, t, 0.27);
        break;
      case 'saw':
        this.voice('sawtooth', f, t, dur * 0.96, 0.075, { a: 0.008, d: 0.07, s: 0.8, r: 0.07, cutoff: 3300, vib: 6, detune: -7 });
        this.voice('sawtooth', f, t, dur * 0.96, 0.075, { a: 0.008, d: 0.07, s: 0.8, r: 0.07, cutoff: 3300, vib: 6, detune: 7 });
        break;
      case 'pulse':
        this.voice('square', f, t, dur * 0.9, 0.065, { a: 0.004, d: 0.05, s: 0.62, r: 0.05, cutoff: 2900, vib: 4 });
        this.voice('square', f * 2, t, dur * 0.9, 0.018, { a: 0.004, d: 0.05, s: 0.4, r: 0.04, cutoff: 3600 });
        break;
      default:
        this.voice('sawtooth', f, t, dur, 0.07, { a: 0.02, d: 0.16, s: 0.7, r: 0.22, cutoff: 2100, sweep: 1.9, sweepT: 0.25, vib: 5, detune: -6 });
        this.voice('sawtooth', f, t, dur, 0.07, { a: 0.02, d: 0.16, s: 0.7, r: 0.22, cutoff: 2100, sweep: 1.9, sweepT: 0.25, vib: 5, detune: 6 });
    }
  }

  playBass(song, midi, t, sd) {
    if (!song || song.type !== 'synth') return;
    const f = this.m2f(midi);
    let dur = sd * 1.7, cutoff = 560, q = 2;
    let oscType = 'sawtooth';
    if (song.bassType === 'rock') { dur = sd * 1.8; cutoff = 820; q = 1.5; }
    else if (song.bassType === 'synth') { dur = sd * 0.95; cutoff = 520; q = 1.2; oscType = 'triangle'; }
    else if (song.bassType === 'funk') { dur = sd * 0.85; cutoff = 650; q = 2; }
    this.voice(oscType, f, t, dur, 0.18, { a: 0.003, d: 0.1, s: 0.65, r: 0.04, cutoff: cutoff, sweep: 1.5, sweepT: 0.08, q: q });
    this.voice('sine', f, t, dur, 0.16, { a: 0.003, d: 0.08, s: 0.8, r: 0.04 });
  }

  playMusicStep(song, step, t, sd) {
    if (!song || song.type !== 'synth' || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const bar = Math.floor(step / 16) % 8;
      const s = step % 16;
      const tt = t + ((s % 2 === 1) ? sd * song.swing : 0);
      const hit = (str) => !!str && str.charAt(s) !== '.' && str.charAt(s) !== '';
      const dr = song.drums;

      if (s === 0 && song.pad) this.padChord(song.chords[bar], tt, sd * 16, song.pad);

      const bp = song.bass[s];
      if (bp !== null && bp !== undefined) this.playBass(song, song.roots[bar] + bp, tt, sd);

      const row = song.melody[bar];
      const n = row[s];
      if (n > 0) {
        let len = 1;
        while (s + len < 16 && row[s + len] === -1) len++;
        this.playLead(song, n, tt, len * sd);
      }

      if (hit(dr.k)) this.kick(tt, 1);
      if (hit(dr.s)) this.snare(tt, 1);
      if (hit(dr.c)) this.clap(tt, 0.9);
      if (hit(dr.h)) this.hat(tt, (s % 4 === 0) ? 1 : ((s % 2 === 0) ? 0.72 : 0.45), false);
      if (hit(dr.o)) this.hat(tt, 1, true);
      if (hit(dr.p)) this.conga(tt, (s % 3 === 0) ? 330 : 247, 1);

      if (song.stab && hit(song.stab)) {
        const ch = song.chords[bar];
        const st = song.stabType || 'triangle';
        for (let i = 0; i < ch.length; i++) {
          this.voice(st, this.m2f(ch[i]), tt, sd * 0.8, song.stabVol || 0.04, { a: 0.003, d: 0.05, s: 0.4, r: 0.05, cutoff: 2300 });
        }
      }

      if (song.arp) {
        const ch = song.chords[bar];
        const idx = song.arp[s];
        this.voice('sawtooth', this.m2f(ch[idx % ch.length] + 12), tt, sd * 0.85, 0.055, { a: 0.003, d: 0.06, s: 0.3, r: 0.05, cutoff: 2400, sweep: 2.2, sweepT: 0.07 });
      }
    } catch (_) {}
  }

  startMusic() {
    if (!this.ctx) return;
    if (!this.musicInterval) {
      this.nextNoteTime = this.ctx.currentTime + 0.08;
      this.musicInterval = setInterval(() => this.musicScheduler(), 25);
    }
  }

  setSong(i) {
    const prevIndex = this.songIndex;
    this.songIndex = ((i % SONGS.length) + SONGS.length) % SONGS.length;
    this.step = 0;
    if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.12;
    if (prevIndex !== this.songIndex) {
      this.pauseAllFileMusic(true);
    }
    this.syncMusicPlayback();
  }

  musicScheduler() {
    if (!this.ctx || !this.musicBus || this.ctx.state !== 'running' || !this._enabled || !this.musicEnabled) return;
    const now = this.ctx.currentTime;

    // Música de Encerramento (Vitória/Pódio ou Motivacional)
    if (this._enabled && this.endingPlaying) {
      if (this.nextNoteTime < now - 0.25) this.nextNoteTime = now + 0.05;
      const song = (this.endingSongType === 'motivational') ? ENDING_MOTIVATIONAL_SONG : ENDING_VICTORY_SONG;
      const stepDur = 60 / song.bpm / 4;
      while (this.nextNoteTime < now + 0.14) {
        this.playMusicStep(song, this.endingStep, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.endingStep++;
      }
      return;
    }

    // Música de Abertura / Menu sintetizada por código Web Audio API
    if (this._enabled && this.titlePlaying) {
      if (this._musicPlaying) {
        this.titlePlaying = false;
        return;
      }
      const g = window.game || window.gameInstance;
      if (g && (g.state === 'RACING' || g.state === 'COUNTDOWN' || g.state === 'PAUSED' || g.state === 'RESUME_COUNTDOWN')) {
        this.titlePlaying = false;
        return;
      }

      if (this.nextNoteTime < now - 0.25) this.nextNoteTime = now + 0.05;
      const song = TITLE_THEME_SONG;
      const stepDur = 60 / song.bpm / 4;
      while (this.nextNoteTime < now + 0.14) {
        this.playMusicStep(song, this.titleStep, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.titleStep++;
      }
      return;
    }

    if (!this._enabled || !this._musicPlaying) {
      this.nextNoteTime = now + 0.1;
      return;
    }
    const song = SONGS[this.songIndex];
    if (!song || song.type !== 'synth') {
      this.nextNoteTime = now + 0.1;
      return;
    }
    if (this.nextNoteTime < now - 0.25) this.nextNoteTime = now + 0.05;
    const stepDur = 60 / song.bpm / 4;
    while (this.nextNoteTime < now + 0.14) {
      this.playMusicStep(song, this.step, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.step++;
    }
  }
}
