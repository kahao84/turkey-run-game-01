// Gobble Dash — tuning, palettes and zone data. One clear job: every number
// the game balances on lives here, so tuning never means hunting through logic.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600; // y of the ground line, in canvas pixels
export const TURKEY_X = 300; // the turkey's fixed screen x while the world scrolls

export const PLAYER = {
  width: 64,
  height: 78,
  duckHeight: 46,
  gravity: 2600,
  jumpVelocity: -880,
  doubleFlapVelocity: -720,
  maxFall: 1200,
  baseSpeed: 340,
  maxSpeed: 560,
  dashSpeed: 780,
  dashTime: 0.45,
  dashCooldown: 1.6,
  staminaMax: 100,
  staminaDrain: 55,
  staminaRegen: 22,
  invulnerableTime: 1.4,
};

export const FARMER = {
  width: 76,
  height: 118,
  startGap: 190, // px behind the turkey at run start
  catchGap: 26, // gap <= this means caught
  approachPerHit: 55, // px the farmer gains when the turkey is hit
  approachPerSecond: 4, // slow creep, so stalling is punished
  recoverPerCorn: 14, // px the farmer loses per corn eaten
  recoverPerSecond: 12, // breathing room while running clean
  searchTime: 1.9, // seconds the farmer searches while the turkey hides
  maxGap: 340,
};

export const RUN = {
  startLives: 3,
  cornScore: 25,
  distanceScorePerMetre: 2,
  escapeDistance: 1500, // metres to the Freedom Forest
  zoneBounds: [0, 500, 1000], // farmyard, barn, kitchen
  spawnStartInterval: 1.25,
  spawnMinInterval: 0.42,
  knifeFallSpeed: 520,
  comboWindow: 4, // seconds to keep a corn combo alive
};

// One palette per zone, so the run visibly travels from farmyard to kitchen.
export const ZONES = [
  {
    name: 'FARMYARD',
    skyTop: '#ff9a3d',
    skyMid: '#ffc46b',
    skyBottom: '#ffe3a1',
    sun: '#fff3c4',
    hillFar: '#c98a4b',
    hillNear: '#a96f35',
    ground: '#8a5a2b',
    groundTop: '#b07a3e',
    accent: '#7a4a1f',
  },
  {
    name: 'THE BARN',
    skyTop: '#7b4a8a',
    skyMid: '#c96a5e',
    skyBottom: '#f2a35e',
    sun: '#ffd9a0',
    hillFar: '#6b3a52',
    hillNear: '#54302f',
    ground: '#5d3a24',
    groundTop: '#7d5233',
    accent: '#3d2417',
  },
  {
    name: 'THE KITCHEN',
    skyTop: '#8a2f23',
    skyMid: '#c65a2e',
    skyBottom: '#f2a35e',
    sun: '#ffe9b0',
    hillFar: '#5e2418',
    hillNear: '#47201a',
    ground: '#6b3a22',
    groundTop: '#93552f',
    accent: '#2f160f',
  },
];

export const KEYS = {
  jump: ['ArrowUp', 'KeyW', 'Space'],
  duck: ['ArrowDown', 'KeyS'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyX'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  restart: ['KeyR', 'Enter'],
  pause: ['KeyP', 'Escape'],
  mute: ['KeyM'],
};
