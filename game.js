// ---------- GAME STATE ----------
const defaultState = {
  name: 'Caleb',
  title: 'Pilgrim of Faith',
  gender: 'male',
  skin: '#c68642',
  hair: '#2c1b18',
  outfit: '#2563eb',
  accent: '#f5c542',
  aura: 'gold',
  coins: 250,
  xp: 0,
  level: 1,
  owned: [],
  completed: [],
  redeemedCodes: []
};
let state = Object.assign({}, defaultState, JSON.parse(localStorage.getItem('bq_save') || '{}'));
function saveState() {
  localStorage.setItem('bq_save', JSON.stringify(state));
  updateHUD();
}

const REALMS = [
  { name: 'Garden of Eden', sky: 0x38bdf8, fog: 0x7dd3fc, ground: 0x34a853, accent: 0xfde047 },
  { name: 'Jerusalem', sky: 0x60a5fa, fog: 0xfde68a, ground: 0xd6b98c, accent: 0xf5c542 },
  { name: 'The Red Sea', sky: 0x0ea5e9, fog: 0xbae6fd, ground: 0xc2a06b, accent: 0x38bdf8 },
  { name: 'Mount Sinai', sky: 0xfb923c, fog: 0xfdba74, ground: 0x9a6b4c, accent: 0xfef08a }
];
let realmIdx = 0;
let isNight = false;

const STORIES = [
  { id: 's1', title: 'Creation & Eden', ref: 'Genesis 1–2', cat: 'Old Testament', reward: 120, lesson: 'God created everything with purpose, beauty, and love.', npc: 'Adam', quote: 'Walk wisely in the garden the Lord has planted.' },
  { id: 's2', title: 'Noah & The Flood', ref: 'Genesis 6–9', cat: 'Old Testament', reward: 140, lesson: 'Faithful obedience preserves hope even in the biggest storm.', npc: 'Noah', quote: 'Trust the promise of the covenant in every season.' },
  { id: 's3', title: 'Moses & The Red Sea', ref: 'Exodus 14', cat: 'Old Testament', reward: 180, lesson: 'Stand firm and you will see the deliverance of the Lord.', npc: 'Moses', quote: 'The Lord will fight for you; you need only to be still.' },
  { id: 's4', title: 'David & Goliath', ref: '1 Samuel 17', cat: 'Old Testament', reward: 200, lesson: 'True courage comes from trusting God, not from human size.', npc: 'David', quote: 'I come against you in the name of the Lord Almighty.' },
  { id: 's5', title: 'Daniel in the Lions’ Den', ref: 'Daniel 6', cat: 'Old Testament', reward: 190, lesson: 'Consistent prayer and integrity stand strong under pressure.', npc: 'Daniel', quote: 'My God sent His angel, and He shut the mouths of the lions.' },
  { id: 's6', title: 'The Sermon on the Mount', ref: 'Matthew 5–7', cat: 'New Testament', reward: 220, lesson: 'Humility, mercy, and peacemaking shine like a city on a hill.', npc: 'Jesus', quote: 'Blessed are the peacemakers, for they will be called children of God.' },
  { id: 's7', title: 'The Resurrection', ref: 'Luke 24 / John 20', cat: 'New Testament', reward: 300, lesson: 'Light overcomes darkness and hope triumphs forever.', npc: 'Peter', quote: 'He is not here; He has risen!' }
];

const STORE_ITEMS = [
  { id: 'p_wings', name: 'Wings of Light', type: 'Power', rarity: 'celestial', price: 450, desc: 'Radiant golden aura inspired by celestial armor.' },
  { id: 'p_thunder', name: 'Thunder of Light', type: 'Power', rarity: 'epic', price: 320, desc: 'High-impact arena burst that breaks shadow shields.' },
  { id: 'o_royal', name: 'Royal Robe of Judah', type: 'Outfit', rarity: 'legendary', price: 380, desc: 'Deep crimson & gold royal garment.' },
  { id: 'o_celestial', name: 'Celestial Mantle', type: 'Outfit', rarity: 'celestial', price: 500, desc: 'Bright sapphire and pure white champion attire.' },
  { id: 'p_armor', name: 'Armour of God', type: 'Power', rarity: 'rare', price: 240, desc: 'Boosts defensive Shield of Faith in the arena.' },
  { id: 'p_heal', name: 'Healing Light II', type: 'Power', rarity: 'rare', price: 220, desc: 'Restores extra vitality during boss encounters.' }
];

const SKIN_TONES = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3818'];
const HAIR_COLORS = ['#1a1110', '#3b2416', '#7b4b2a', '#d4a359', '#9ca3af'];
const OUTFIT_COLORS = ['#2563eb', '#dc2626', '#059669', '#7c3aed', '#f8fafc', '#d97706'];
const ACCENT_COLORS = ['#f5c542', '#38bdf8', '#f43f5e', '#34d399', '#e2e8f0'];

// ---------- THREE.JS SETUP (Stylized Fortnite-like Vibrant PBR) ----------
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
scene.background = new THREE.Color(REALMS[0].sky);
scene.fog = new THREE.FogExp2(REALMS[0].fog, 0.012);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 300);

// Lighting
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b82f6, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4cc, 1.85);
sunLight.position.set(22, 34, 18);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 120;
const sc = 35;
sunLight.shadow.camera.left = -sc; sunLight.shadow.camera.right = sc;
sunLight.shadow.camera.top = sc; sunLight.shadow.camera.bottom = -sc;
scene.add(sunLight);

// Sun visual orb
const sunOrb = new THREE.Mesh(
  new THREE.SphereGeometry(4, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xfff7cc })
);
sunOrb.position.set(45, 55, -75);
scene.add(sunOrb);

// Ground
const groundMat = new THREE.MeshStandardMaterial({ color: REALMS[0].ground, roughness: 0.78, metalness: 0.05 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(95, 64), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Stylized Environment Props
const worldGroup = new THREE.Group();
scene.add(worldGroup);

function buildWorldProps() {
  worldGroup.clear();
  const path = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.12, 68),
    new THREE.MeshStandardMaterial({ color: 0xe5d3a3, roughness: 0.85 })
  );
  path.position.set(0, 0.04, -10);
  path.receiveShadow = true;
  worldGroup.add(path);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1e5c8, roughness: 0.65 });
  [-4.2, 4.2].forEach(x => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 9, 12), stoneMat);
    pillar.position.set(x, 4.5, -18);
    pillar.castShadow = true; pillar.receiveShadow = true;
    worldGroup.add(pillar);
  });
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 1.6, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.35, metalness: 0.55 })
  );
  lintel.position.set(0, 9.6, -18);
  lintel.castShadow = true;
  worldGroup.add(lintel);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 });
  const positions = [
    [-12, -8], [13, -6], [-18, -22], [17, -20], [-14, 10], [15, 12], [-26, -4], [25, -9], [-9, -32], [11, -30]
  ];
  positions.forEach(([x, z], i) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 3.6, 8), trunkMat);
    trunk.position.y = 1.8; trunk.castShadow = true;
    g.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 1), i % 2 === 0 ? leafMat1 : leafMat2);
    crown.position.y = 4.6; crown.castShadow = true;
    g.add(crown);
    g.position.set(x, 0, z);
    worldGroup.add(g);
  });

  const mtnMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const h = 16 + (i % 4) * 8;
    const m = new THREE.Mesh(new THREE.ConeGeometry(14 + (i % 3) * 4, h, 7), mtnMat);
    m.position.set(Math.cos(ang) * 76, h / 2 - 1, Math.sin(ang) * 76);
    worldGroup.add(m);
  }
}
buildWorldProps();

// Floating Light Particles
const pCount = 140;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  pPos[i * 3] = (Math.random() - 0.5) * 70;
  pPos[i * 3 + 1] = 1 + Math.random() * 14;
  pPos[i * 3 + 2] = (Math.random() - 0.5) * 70;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ color: 0xffe680, size: 0.28, transparent: true, opacity: 0.85 })
);
scene.add(particles);

// ---------- 3D CHARACTER BUILDER ----------
function createStylizedHero(cfg) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair, roughness: 0.65 });
  const outfitMat = new THREE.MeshStandardMaterial({ color: cfg.outfit, roughness: 0.45, metalness: 0.12 });
  const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accent, roughness: 0.28, metalness: 0.72 });

  const scaleX = cfg.gender === 'female' ? 0.86 : 1.0;

  const legGeo = new THREE.CylinderGeometry(0.18, 0.15, 1.0, 10);
  const legL = new THREE.Mesh(legGeo, new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
  legL.position.set(-0.22 * scaleX, 0.5, 0); legL.castShadow = true;
  const legR = legL.clone(); legR.position.x = 0.22 * scaleX;
  g.add(legL, legR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scaleX, 0.38 * scaleX, 1.25, 12), outfitMat);
  torso.position.y = 1.58; torso.castShadow = true;
  g.add(torso);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.39 * scaleX, 0.08, 8, 20), accentMat);
  belt.rotation.x = Math.PI / 2; belt.position.y = 1.15;
  g.add(belt);

  [-0.55 * scaleX, 0.55 * scaleX].forEach(x => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), accentMat);
    pad.position.set(x, 2.08, 0); pad.castShadow = true;
    g.add(pad);
  });

  const armGeo = new THREE.CylinderGeometry(0.13, 0.11, 0.9, 10);
  const armL = new THREE.Mesh(armGeo, skinMat);
  armL.position.set(-0.6 * scaleX, 1.62, 0); armL.rotation.z = 0.16; armL.castShadow = true;
  const armR = armL.clone(); armR.position.x = 0.6 * scaleX; armR.rotation.z = -0.16;
  g.add(armL, armR);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 20), skinMat);
  head.position.y = 2.6; head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.425, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 2.65, -0.02);
  g.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.14, 0.14].forEach(x => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), eyeMat);
    e.position.set(x, 2.64, 0.35);
    g.add(e);
  });

  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.88 * scaleX, 1.5, 0.08), accentMat);
  cape.position.set(0, 1.48, -0.42); cape.rotation.x = 0.12; cape.castShadow = true;
  g.add(cape);

  if (cfg.aura && cfg.aura !== 'none') {
    const auraColor = cfg.aura === 'blue' ? 0x38bdf8 : (cfg.aura === 'white' ? 0xffffff : 0xf5c542);
    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.05, 8, 40),
      new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.78 })
    );
    auraRing.rotation.x = Math.PI / 2; auraRing.position.y = 0.12;
    g.add(auraRing);
  }

  g.userData = { armL, armR, legL, legR };
  return g;
}

let hero = createStylizedHero(state);
hero.position.set(0, 0, 2);
scene.add(hero);

function rebuildHero() {
  state.gender = document.getElementById('cc-gender').value;
  state.aura = document.getElementById('cc-aura').value;
  const oldPos = hero.position.clone();
  const oldRot = hero.rotation.y;
  scene.remove(hero);
  hero = createStylizedHero(state);
  hero.position.copy(oldPos);
  hero.rotation.y = oldRot;
  scene.add(hero);
  saveState();
}

// NPC in the World
const npcGroup = createStylizedHero({
  gender: 'male', skin: '#c68642', hair: '#4b5563', outfit: '#f8fafc', accent: '#38bdf8', aura: 'white'
});
npcGroup.position.set(0, 0, -10);
scene.add(npcGroup);

// Shadow Boss for Arena
const bossGroup = new THREE.Group();
const bossBody = new THREE.Mesh(
  new THREE.CylinderGeometry(0.95, 0.55, 3.2, 8),
  new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x4c1d95, emissiveIntensity: 0.45, roughness: 0.35 })
);
bossBody.position.y = 1.9; bossBody.castShadow = true;
const bossHead = new THREE.Mesh(
  new THREE.DodecahedronGeometry(0.75, 0),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0xef4444, emissiveIntensity: 0.55 })
);
bossHead.position.y = 3.9;
bossGroup.add(bossBody, bossHead);
bossGroup.position.set(4.5, 0, -4);
bossGroup.visible = false;
scene.add(bossGroup);

// ---------- MODE & UI MANAGEMENT ----------
let currentMode = 'menu';
function switchMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('screen-' + mode);
  if (target) target.classList.add('active');
  document.getElementById('hud-top').classList.toggle('active', mode !== 'menu');

  bossGroup.visible = (mode === 'arena');
  npcGroup.visible = (mode === 'world' || mode === 'menu');

  if (mode === 'stories') renderStories();
  if (mode === 'store') renderStore();
  if (mode === 'arena') resetArena();
  if (mode === 'creator') { hero.position.set(0, 0, 2); }
  updateHUD();
}

function updateHUD() {
  document.getElementById('hud-name').textContent = state.name;
  document.getElementById('hud-lvl').textContent = state.level;
  document.getElementById('hud-coins').textContent = state.coins.toLocaleString();
  document.getElementById('arena-pname').textContent = state.name;
  document.getElementById('world-location').textContent = REALMS[realmIdx].name;
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { el.style.display = 'none'; }, 3200);
}

// ---------- CREATOR SWATCHES ----------
function renderSwatches(containerId, colors, key) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';
  colors.forEach(c => {
    const d = document.createElement('div');
    d.className = 'swatch' + (state[key] === c ? ' active' : '');
    d.style.background = c;
    d.onclick = () => {
      state[key] = c;
      renderSwatches(containerId, colors, key);
      rebuildHero();
    };
    el.appendChild(d);
  });
}
renderSwatches('cc-skin', SKIN_TONES, 'skin');
renderSwatches('cc-hair', HAIR_COLORS, 'hair');
renderSwatches('cc-outfit', OUTFIT_COLORS, 'outfit');
renderSwatches('cc-accent', ACCENT_COLORS, 'accent');

function updateHeroProfile() {
  state.name = document.getElementById('cc-name').value.trim() || 'Hero';
  state.title = document.getElementById('cc-title').value;
  saveState();
}
function saveAndPlay() {
  updateHeroProfile();
  toast('Hero saved! Entering ' + REALMS[realmIdx].name);
  switchMode('world');
}

// Creator Drag Rotate
let dragging = false, lastX = 0, heroRotOffset = 0;
window.addEventListener('pointerdown', e => {
  if (currentMode === 'creator' && e.clientX > 420) { dragging = true; lastX = e.clientX; }
});
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', e => {
  if (dragging && currentMode === 'creator') {
    heroRotOffset += (e.clientX - lastX) * 0.015;
    lastX = e.clientX;
  }
});

// ---------- WORLD CONTROLS ----------
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'e' && currentMode === 'world') interactNearby();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function cycleRealm() {
  realmIdx = (realmIdx + 1) % REALMS.length;
  const r = REALMS[realmIdx];
  scene.background = new THREE.Color(isNight ? 0x0b1120 : r.sky);
  scene.fog = new THREE.FogExp2(isNight ? 0x0b1120 : r.fog, 0.012);
  groundMat.color.setHex(r.ground);
  updateHUD();
  toast('Traveled to ' + r.name);
}

function toggleDayNight() {
  isNight = !isNight;
  const r = REALMS[realmIdx];
  scene.background = new THREE.Color(isNight ? 0x0b1120 : r.sky);
  scene.fog = new THREE.FogExp2(isNight ? 0x0b1120 : r.fog, isNight ? 0.018 : 0.012);
  sunLight.intensity = isNight ? 0.45 : 1.85;
  hemiLight.intensity = isNight ? 0.35 : 0.95;
  sunOrb.visible = !isNight;
}

// ---------- DIALOGUE & STORIES ----------
let activeStory = STORIES[0];
function interactNearby() {
  const dist = hero.position.distanceTo(npcGroup.position);
  if (dist > 4.5) return;
  activeStory = STORIES[realmIdx % STORIES.length];
  document.getElementById('dlg-speaker').textContent = activeStory.npc + ' — ' + activeStory.title;
  document.getElementById('dlg-text').textContent = '"' + activeStory.quote + '"';
  document.getElementById('dlg-verse').textContent = activeStory.ref + ' • Lesson: ' + activeStory.lesson;
  document.getElementById('dialogue-box').style.display = 'block';
}
function closeDialogue() {
  document.getElementById('dialogue-box').style.display = 'none';
}
function claimDialogueReward() {
  if (!state.completed.includes(activeStory.id)) {
    state.completed.push(activeStory.id);
    state.coins += activeStory.reward;
    state.xp += 100;
    if (state.xp >= state.level * 250) { state.level++; }
    saveState();
    toast('Mission Complete! +' + activeStory.reward + ' Coins');
  } else {
    toast('Story revisited! God’s Word endures forever.');
  }
  closeDialogue();
}

function renderStories() {
  const grid = document.getElementById('stories-grid');
  grid.innerHTML = STORIES.map(s => {
    const done = state.completed.includes(s.id);
    return `
      <div class="card">
        <span class="tag ${s.cat === 'New Testament' ? 'rare' : ''}">${s.cat}</span>
        <h4>${s.title}</h4>
        <p><b>${s.ref}</b> — ${s.lesson}</p>
        <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;">
          <span class="gold-text">+${s.reward} Coins</span>
          <button class="btn btn-sm ${done ? '' : 'btn-primary'}" onclick="completeStory('${s.id}')">${done ? 'Completed' : 'Play Story'}</button>
        </div>
      </div>`;
  }).join('');
}
function completeStory(id) {
  const s = STORIES.find(x => x.id === id);
  if (!s) return;
  activeStory = s;
  document.getElementById('dlg-speaker').textContent = s.npc + ' — ' + s.title;
  document.getElementById('dlg-text').textContent = '"' + s.quote + '"';
  document.getElementById('dlg-verse').textContent = s.ref + ' • Lesson: ' + s.lesson;
  document.getElementById('dialogue-box').style.display = 'block';
}

// ---------- STORE ----------
function renderStore() {
  const grid = document.getElementById('store-grid');
  grid.innerHTML = STORE_ITEMS.map(item => {
    const owned = state.owned.includes(item.id);
    return `
      <div class="card">
        <span class="tag ${item.rarity}">${item.rarity}</span>
        <h4>${item.name}</h4>
        <p>${item.desc}</p>
        <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;">
          <span class="gold-text">${item.price} Coins</span>
          <button class="btn btn-sm ${owned ? '' : 'btn-primary'}" onclick="buyItem('${item.id}')" ${owned ? 'disabled' : ''}>
            ${owned ? 'Owned' : 'Buy'}
          </button>
        </div>
      </div>`;
  }).join('');
}
function buyItem(id) {
  const item = STORE_ITEMS.find(x => x.id === id);
  if (!item || state.owned.includes(id)) return;
  if (state.coins < item.price) return toast('Not enough coins! Redeem GODISTHEBEST for 1,000 coins.');
  state.coins -= item.price;
  state.owned.push(id);
  if (item.id === 'o_royal') { state.outfit = '#991b1b'; state.accent = '#f5c542'; rebuildHero(); }
  if (item.id === 'o_celestial') { state.outfit = '#f8fafc'; state.accent = '#38bdf8'; state.aura = 'white'; rebuildHero(); }
  saveState();
  renderStore();
  toast('Unlocked ' + item.name + '!');
}

// ---------- PROMO CODE ----------
function openPromo() { document.getElementById('screen-promo').classList.add('active'); }
function closePromo() { document.getElementById('screen-promo').classList.remove('active'); }
function redeemPromo() {
  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  if (code === 'GODISTHEBEST') {
    if (state.redeemedCodes.includes(code)) return toast('This code has already been redeemed.');
    state.redeemedCodes.push(code);
    state.coins += 1000;
    saveState();
    closePromo();
    toast('God Is The Best! You have received 1,000 coins!');
  } else {
    toast('Invalid promo code. Please try again.');
  }
}

// ---------- FIGHTING ARENA ----------
let pHP = 100, pEN = 100, bHP = 100, shieldActive = false;
function resetArena() {
  pHP = 100; pEN = 100; bHP = 100; shieldActive = false;
  hero.position.set(-4.5, 0, -4);
  hero.rotation.y = Math.PI / 2;
  bossGroup.position.set(4.5, 0, -4);
  updateArenaBars('Battle begins! Stand firm in faith.');
}
function updateArenaBars(msg) {
  document.getElementById('hp-player').style.width = Math.max(0, pHP) + '%';
  document.getElementById('en-player').style.width = Math.max(0, pEN) + '%';
  document.getElementById('hp-boss').style.width = Math.max(0, bHP) + '%';
  document.getElementById('arena-log').textContent = msg;
}
function arenaMove(type) {
  if (pHP <= 0 || bHP <= 0) return;
  let msg = '';
  if (type === 'light') {
    bHP -= 14; pEN = Math.min(100, pEN + 12);
    msg = 'You fired Light Blast (-14 Boss HP)!';
  } else if (type === 'shield') {
    shieldActive = true; pEN = Math.min(100, pEN + 18);
    msg = 'Shield of Faith activated! Next attack reduced.';
  } else if (type === 'strike') {
    if (pEN < 25) return toast('Not enough energy!');
    pEN -= 25; bHP -= 26;
    msg = 'SPIRIT STRIKE! Powerful blow (-26 Boss HP)!';
  } else if (type === 'heal') {
    if (pEN < 35) return toast('Not enough energy!');
    pEN -= 35; pHP = Math.min(100, pHP + 30);
    msg = 'Healing Light restored +30 HP!';
  }
  if (bHP <= 0) {
    state.coins += 250; state.xp += 150; saveState();
    updateArenaBars('VICTORY! Light overcomes darkness (+250 Coins)');
    toast('Victory in The Devil’s Challenge! +250 Coins');
    return;
  }
  const dmg = shieldActive ? 6 : 16;
  shieldActive = false;
  pHP -= dmg;
  if (pHP <= 0) {
    updateArenaBars('Defeated — rise again with courage!');
  } else {
    updateArenaBars(msg + ' Adversary hits for -' + dmg + ' HP.');
  }
}

// ---------- MAIN ANIMATION LOOP ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();

  particles.rotation.y = t * 0.03;

  if (currentMode === 'menu') {
    camera.position.set(Math.sin(t * 0.18) * 14, 6.5, Math.cos(t * 0.18) * 14);
    camera.lookAt(0, 2.2, -5);
  } else if (currentMode === 'creator') {
    camera.position.set(2.2, 2.1, 7.2);
    camera.lookAt(-0.7, 1.65, 2);
    hero.rotation.y = heroRotOffset + Math.sin(t * 0.4) * 0.12;
  } else if (currentMode === 'arena') {
    camera.position.set(0, 4.8, 9.5);
    camera.lookAt(0, 1.8, -4);
    bossGroup.position.y = Math.sin(t * 2.5) * 0.25;
  } else if (currentMode === 'world') {
    let moveX = 0, moveZ = 0;
    if (keys['w'] || keys['arrowup']) moveZ -= 1;
    if (keys['s'] || keys['arrowdown']) moveZ += 1;
    if (keys['a'] || keys['arrowleft']) moveX -= 1;
    if (keys['d'] || keys['arrowright']) moveX += 1;
    const speed = keys['shift'] ? 12 : 7;
    if (moveX || moveZ) {
      const len = Math.hypot(moveX, moveZ);
      hero.position.x += (moveX / len) * speed * dt;
      hero.position.z += (moveZ / len) * speed * dt;
      hero.rotation.y = Math.atan2(moveX, moveZ);
      const swing = Math.sin(t * 11) * 0.55;
      hero.userData.legL.rotation.x = swing;
      hero.userData.legR.rotation.x = -swing;
      hero.userData.armL.rotation.x = -swing * 0.7;
      hero.userData.armR.rotation.x = swing * 0.7;
    } else {
      hero.userData.legL.rotation.x *= 0.85;
      hero.userData.legR.rotation.x *= 0.85;
    }
    const targetCam = new THREE.Vector3(hero.position.x, hero.position.y + 5.2, hero.position.z + 10.5);
    camera.position.lerp(targetCam, 0.08);
    camera.lookAt(hero.position.x, hero.position.y + 1.8, hero.position.z - 2);

    const dist = hero.position.distanceTo(npcGroup.position);
    document.getElementById('world-prompt').style.display = dist < 4.5 ? 'block' : 'none';
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHUD();
animate();
