import * as THREE from "three";

const SAVE_KEY = "demak-cultural-adventure-3d-save-v9";
const WORLD_W = 96;

let scene, camera, renderer;
let player, npc;
let keys = {};
let touchState = { moveX: 0, moveY: 0, jump: false, interact: false };
let joystickActive = false;

let state = {
  zoneIndex: 0,
  collectedStars: [],
  xp: 0,
  zoneDone: [],
  zoneStage: {},
  encyclopediaUnlocked: [],
  started: false,
  paused: false,
  quizActive: false,
  rewardOpen: false,
  dialogOpen: false,
  pendingQuizAfterDialog: false,
  currentQuiz: null,
  quizStep: 0,
  quizCorrect: 0,
  finalBoss: false,
  currentZone: null,
  timerRunning: false,
  timeLeft: 0,
  timeLimit: 0,
  challengeStarted: false,
  zoneFailed: false,
};

let playerState = {
  x: -42,
  y: 1.2,
  z: 0,
  vx: 0,
  vy: 0,
  onGround: true,
  facing: 1,
  walkTime: 0,
};

let platforms = [];
let starsGroup;
let hazardsGroup;
let currentStarMeshes = [];
let movingPlatforms = [];
let rewardAnimId = null;
let lastInteract = false;

/* ---------- Util ---------- */
function $(id) {
  return document.getElementById(id);
}

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function playBeep(freq = 600, dur = 0.08) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!playBeep.ctx) playBeep.ctx = new Ctx();
    const ctx = playBeep.ctx;
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) {}
}

/* ---------- Save ---------- */
function saveProgress() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        zoneDone: state.zoneDone,
        zoneStage: state.zoneStage,
        collectedStars: state.collectedStars,
        encyclopediaUnlocked: state.encyclopediaUnlocked,
        xp: state.xp,
      }),
    );
  } catch (e) {}
}
function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    state.zoneDone = d.zoneDone || [];
    state.zoneStage = d.zoneStage || {};
    state.collectedStars = d.collectedStars || [];
    state.encyclopediaUnlocked = d.encyclopediaUnlocked || [];
    state.xp = d.xp || 0;
    updateHUD();
  } catch (e) {}
}
function hasSave() {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch (e) {
    return false;
  }
}
function resetProgress() {
  state.zoneDone = [];
  state.zoneStage = {};
  state.collectedStars = [];
  state.encyclopediaUnlocked = [];
  state.xp = 0;
  state.zoneIndex = 0;
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
  updateHUD();
}

/* ---------- HUD / Screen ---------- */
function showScreen(name) {
  const screens = [
    "menu",
    "map",
    "prolog",
    "quiz",
    "encyclopedia",
    "pause",
    "victory",
  ];
  screens.forEach((s) => {
    const el = $("screen-" + s);
    if (el) el.classList.add("hidden");
  });
  if (name) {
    const el = $("screen-" + name);
    if (el) el.classList.remove("hidden");
  }
  const ingame = $("ingame-hud");
  if (ingame) {
    if (name === null && state.started && !state.rewardOpen)
      ingame.classList.remove("hidden");
    else ingame.classList.add("hidden");
  }
}

function getTotalStars() {
  return window.TOTAL_STARS || 28;
}

function updateHUD() {
  const z = $("hud-zone"),
    s = $("hud-star"),
    x = $("hud-xp");
  if (z) z.textContent = `Zona ${Math.min(state.zoneDone.length + 1, 7)}/7`;
  if (s)
    s.textContent = `Bintang: ${state.collectedStars.length}/${getTotalStars()}`;
  if (x) x.textContent = `XP: ${state.xp}`;
  updateStarProgressBox();
}

function updateStarProgressBox() {
  const el = $("star-progress");
  if (!el) return;
  const z = window.ZONES[state.zoneIndex];
  if (!z) {
    el.classList.add("hidden");
    return;
  }
  el.classList.remove("hidden");
  const total = z.starCount || z.id;
  const taken = currentStarMeshes.filter((s) => s.taken).length;
  if (!state.challengeStarted) {
    el.textContent = `★ Bintang Zona ${z.id}: bicara penjaga dulu`;
  } else {
    el.textContent = `★ Bintang Zona ${z.id}: ${taken}/${total}`;
  }
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function updateTimerDisplay() {
  const el = $("timer-box");
  if (!el) return;
  if (!state.timerRunning) {
    el.classList.add("hidden");
    el.classList.remove("warning");
    return;
  }
  el.classList.remove("hidden");
  el.textContent = `⏱ ${formatTime(state.timeLeft)}`;
  el.classList.toggle("warning", state.timeLeft <= 10);
}

function getStage(id) {
  return state.zoneStage[id] || 0;
}
function setStage(id, v) {
  state.zoneStage[id] = v;
  saveProgress();
  updateHUD();
}

function updateMissionLabel() {
  const z = window.ZONES[state.zoneIndex];
  const el = $("mission-label");
  if (!z || !el) return;
  const stage = getStage(z.id);
  let txt = z.stages[Math.min(stage, z.stages.length - 1)];
  if (state.timerRunning) {
    txt = `Waktu tersisa ${formatTime(state.timeLeft)} — ${txt}`;
  }
  el.textContent = `Tahap ${Math.min(stage + 1, 3)}/3: ${txt}`;
}

/* ---------- Map ---------- */
function zoneCollectedCount(z) {
  return state.collectedStars.filter((id) => id.startsWith(z.id + "-")).length;
}

function buildMap() {
  const grid = $("map-grid");
  if (!grid) return;
  grid.innerHTML = "";
  window.ZONES.forEach((z, idx) => {
    const prevId = idx > 0 ? window.ZONES[idx - 1].id : null;
    const locked = idx > 0 && !state.zoneDone.includes(prevId);
    const done = state.zoneDone.includes(z.id);
    const stage = getStage(z.id);
    const total = z.starCount || z.id;
    const taken = zoneCollectedCount(z);
    const limit = z.timeLimit || 60;
    const stageLabel = done
      ? `Selesai ★${total}`
      : stage === 0
        ? "Tahap 1: Temui NPC"
        : stage === 1
          ? `Tahap 2: Ambil ${total} Bintang (${taken}/${total})`
          : stage === 2
            ? "Tahap 3: Jawab Kuis"
            : "Tersedia";
    const card = document.createElement("button");
    card.type = "button";
    card.className =
      "zone-card" + (locked ? " locked" : "") + (done ? " done" : "");
    card.innerHTML = `
      <h3>Zona ${z.id} — ${z.name}</h3>
      <p>${z.location} · ${total} bintang · ⏱ ${limit}s</p>
      <span class="badge">${locked ? "Terkunci" : stageLabel}</span>
    `;
    if (!locked) card.addEventListener("click", () => enterZone(idx));
    grid.appendChild(card);
  });

  if (state.zoneDone.length === 7) {
    const boss = document.createElement("button");
    boss.type = "button";
    boss.className = "zone-card done";
    boss.innerHTML = `
      <h3>Final Boss — Ujian Pengetahuan Budaya</h3>
      <p>Kuis gabungan seluruh zona</p>
      <span class="badge">Tersedia</span>
    `;
    boss.addEventListener("click", () =>
      startQuiz(window.FINAL_BOSS_QUIZ, true, null),
    );
    grid.appendChild(boss);
  }
}

/* ---------- Three.js Setup ---------- */
function initThree() {
  const container = $("game");
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ccbd0);
  scene.fog = new THREE.Fog(0x8ccbd0, 42, 92);

  camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 220);
  camera.position.set(-38, 9, 18);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x4a6b4a, 0.95);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xfff3d6, 1.5);
  dir.position.set(-20, 34, 20);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  dir.shadow.camera.left = -50;
  dir.shadow.camera.right = 50;
  dir.shadow.camera.top = 30;
  dir.shadow.camera.bottom = -12;
  scene.add(dir);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD_W + 24, 30),
    new THREE.MeshStandardMaterial({ color: 0x5f8f5a, roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD_W + 12, 4.5),
    new THREE.MeshStandardMaterial({ color: 0xc8a95e, roughness: 0.9 }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.y = 0.02;
  path.receiveShadow = true;
  scene.add(path);

  for (let i = 0; i < 16; i++) {
    const r = 4 + Math.random() * 6;
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(r, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x4f7a4a : 0x6b9a63,
        roughness: 1,
      }),
    );
    hill.position.set(
      -WORLD_W / 2 + (i / 15) * WORLD_W,
      -0.2,
      -14 - Math.random() * 6,
    );
    scene.add(hill);
  }

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff0a8 }),
  );
  sun.position.set(30, 24, -34);
  scene.add(sun);

  for (let i = 0; i < 26; i++) {
    const tree = makeTree();
    tree.position.set(
      -WORLD_W / 2 + Math.random() * WORLD_W,
      0,
      -5 - Math.random() * 8,
    );
    tree.scale.setScalar(0.8 + Math.random() * 0.7);
    scene.add(tree);
  }

  for (let i = 0; i < window.ZONES.length; i++) {
    const b = makeHouse(i);
    b.position.set(-WORLD_W / 2 + 8 + i * 12.5, 0, -8);
    scene.add(b);
  }

  player = makePlayer();
  player.position.set(playerState.x, playerState.y, playerState.z);
  scene.add(player);

  npc = makeNPC();
  npc.position.set(38, 0, 2);
  scene.add(npc);

  starsGroup = new THREE.Group();
  starsGroup.visible = false;
  scene.add(starsGroup);

  hazardsGroup = new THREE.Group();
  hazardsGroup.visible = false;
  scene.add(hazardsGroup);

  platforms = [];

  window.addEventListener("resize", onResize);
  onResize();
}

function makeTree() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.3, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 1 }),
  );
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x2f6b3a,
    roughness: 1,
  });
  const l1 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.2, 10), leafMat);
  l1.position.y = 2.8;
  l1.castShadow = true;
  const l2 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 10), leafMat);
  l2.position.y = 4.1;
  l2.castShadow = true;
  g.add(trunk, l1, l2);
  return g;
}

function makeHouse(idx) {
  const g = new THREE.Group();
  const z = window.ZONES[idx];
  const wallColor = 0xe8dcc0;
  const roofColor = z ? z.starColor : 0xd8b96b;
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(6, 3, 3.5),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.9 }),
  );
  base.position.y = 1.5;
  base.castShadow = true;
  base.receiveShadow = true;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 2.4, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.8 }),
  );
  roof.position.y = 4.2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 4, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xf2e6c8 }),
  );
  tower.position.set(-3.3, 2, 0.8);
  tower.castShadow = true;
  const towerTop = new THREE.Mesh(
    new THREE.ConeGeometry(0.8, 1.2, 4),
    new THREE.MeshStandardMaterial({ color: roofColor }),
  );
  towerTop.position.set(-3.3, 4.6, 0.8);
  towerTop.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.6, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x5a3b1f }),
  );
  door.position.set(0, 0.8, 1.78);
  g.add(base, roof, tower, towerTop, door);
  return g;
}

function makePlayer() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xc8a45a,
    roughness: 0.7,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc98a5b,
    roughness: 0.8,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a });
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.2, 6, 12),
    bodyMat,
  );
  torso.position.y = 1.5;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), skinMat);
  head.position.y = 2.65;
  head.castShadow = true;
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    darkMat,
  );
  hair.position.y = 2.72;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.32), darkMat);
  legL.position.set(-0.25, 0.45, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.25;
  const armL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.8, 4, 8),
    bodyMat,
  );
  armL.position.set(-0.7, 1.6, 0);
  armL.castShadow = true;
  const armR = armL.clone();
  armR.position.x = 0.7;
  g.add(torso, head, hair, legL, legR, armL, armR);
  g.userData = { legL, legR, armL, armR };
  return g;
}

function makeNPC() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1f4d4a,
    roughness: 0.8,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc98a5b,
    roughness: 0.8,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.62, 1.25, 6, 12),
    bodyMat,
  );
  torso.position.y = 1.55;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), skinMat);
  head.position.y = 2.7;
  head.castShadow = true;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 0.28, 16),
    darkMat,
  );
  cap.position.y = 3.12;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.32), darkMat);
  legL.position.set(-0.25, 0.45, 0);
  const legR = legL.clone();
  legR.position.x = 0.25;
  g.add(torso, head, cap, legL, legR);
  return g;
}

/* ---------- Level Objects ---------- */
function clearLevelObjects() {
  while (platforms.length) {
    const p = platforms.pop();
    if (p.mesh) {
      scene.remove(p.mesh);
      if (p.mesh.geometry) p.mesh.geometry.dispose();
    }
  }
  movingPlatforms = [];

  while (starsGroup.children.length) {
    const c = starsGroup.children[0];
    starsGroup.remove(c);
    c.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material && obj.material.map) obj.material.map.dispose();
    });
  }
  currentStarMeshes = [];
  starsGroup.visible = false;

  while (hazardsGroup.children.length) {
    const c = hazardsGroup.children[0];
    hazardsGroup.remove(c);
    if (c.geometry) c.geometry.dispose();
  }
  hazardsGroup.visible = false;
}

function addPlatform(x, y, w, opts = {}) {
  const h = opts.h || 0.55;
  const depth = opts.depth || 2.2;
  const color = opts.color || 0x8a6d3b;
  const geo = new THREE.BoxGeometry(w, h, depth);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, 0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const p = {
    mesh,
    x,
    y,
    w,
    h,
    depth,
    baseY: y,
    moving: !!opts.moving,
    moveAxis: opts.moveAxis || "y",
    moveRange: opts.moveRange || 0.5,
    moveSpeed: opts.moveSpeed || 2.6,
    phase: Math.random() * Math.PI * 2,
  };
  platforms.push(p);
  if (p.moving) movingPlatforms.push(p);
  return p;
}

function addHazard(x, y) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.16, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x3a2a1a }),
  );
  base.position.y = 0.08;
  g.add(base);
  for (let i = 0; i < 3; i++) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.4, 6),
      new THREE.MeshStandardMaterial({
        color: 0xd84a3a,
        emissive: 0x5a0a0a,
        emissiveIntensity: 0.3,
      }),
    );
    spike.position.set((i - 1) * 0.2, 0.32, 0);
    spike.castShadow = true;
    g.add(spike);
  }
  g.position.set(x, y, 0);
  hazardsGroup.add(g);
}

function makeStarMesh(number, color, small = false) {
  const shape = new THREE.Shape();
  const spikes = 5,
    outer = small ? 0.7 : 0.95,
    inner = small ? 0.32 : 0.42;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.06,
    bevelSegments: 2,
  });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.55,
    roughness: 0.25,
    emissive: color,
    emissiveIntensity: 0.28,
  });
  const star = new THREE.Mesh(geo, mat);
  star.castShadow = true;

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = "#173333";
  ctx.font = `bold ${small ? 84 : 92}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(number), 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const numPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(small ? 0.65 : 0.82, small ? 0.65 : 0.82),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
  );
  numPlane.position.z = 0.2;

  const group = new THREE.Group();
  group.add(star, numPlane);
  return group;
}

/**
 * Sebelum bicara penjaga: TIDAK ADA papan/platform apa pun.
 * Hanya tanah datar dan NPC.
 */
function buildZoneBase(z) {
  clearLevelObjects();
  // Tidak membuat platform apa pun di sini.
  // Hanya menyimpan data untuk challenge nanti.
  const total = z.starCount || z.id;
  z._challengeData = {
    startX: -30,
    gap: 5.0,
    total,
  };
  updateStarProgressBox();
}

/**
 * Dipanggil SETELAH pemain bicara dengan penjaga.
 * Di sini baru SEMUA papan dibuat: papan awal, papan pijakan bintang,
 * papan akhir, papan bergerak, dan duri ringan.
 */
function startZoneChallenge(z) {
  if (state.challengeStarted) return;
  state.challengeStarted = true;

  const total = z.starCount || z.id;
  const color = z.starColor || 0xffd700;
  const startX = -30;
  const gap = 5.0;
  const baseHeight = 2.0;

  starsGroup.visible = true;
  hazardsGroup.visible = false;

  // Papan awal (tempat pemain berdiri saat mulai)
  addPlatform(-38, 1.2, 5, { color: 0x8a6d3b });

  // Papan pijakan bintang
  const boards = [];
  for (let i = 0; i < total; i++) {
    const idx = i;
    const x = startX + idx * gap + (idx % 2 === 0 ? 0 : 1.0);
    const heightLevel = 1 + (idx % 2);
    let y = baseHeight + heightLevel * 1.15 + Math.min(z.id, 5) * 0.18;
    if (z.id >= 6 && idx === total - 1) y += 0.5;

    const isMoving = z.id >= 2 && idx % 2 === 1;
    const board = addPlatform(x, y, 3.4, {
      color: idx % 2 === 0 ? 0x9a7b44 : 0xb08a4f,
      moving: isMoving,
      moveAxis: "y",
      moveRange: 0.5,
      moveSpeed: 2.6,
      phase: Math.random() * Math.PI * 2,
    });
    boards.push(board);

    // Bintang di atas papan
    const starId = `${z.id}-${i + 1}`;
    const already = state.collectedStars.includes(starId);
    const starGroup = makeStarMesh(i + 1, color, total > 4);
    starGroup.position.set(x, y + 1.5, 0.4);
    starGroup.visible = !already;
    starsGroup.add(starGroup);

    currentStarMeshes.push({
      id: starId,
      mesh: starGroup,
      platformRef: board,
      offsetY: 1.5,
      taken: already,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Papan akhir dekat NPC
  const lastX = startX + total * gap + 3;
  addPlatform(lastX, 1.2, 5, { color: 0x8a6d3b });

  // Rintangan ringan: hanya zona 5-7, 1 buah di ujung papan tengah
  if (z.id >= 5 && boards.length) {
    const targetBoard = boards[Math.floor(boards.length / 2)];
    if (targetBoard) {
      addHazard(
        targetBoard.mesh.position.x + (targetBoard.w / 2 - 0.35),
        targetBoard.mesh.position.y + 0.28,
      );
      hazardsGroup.visible = true;
    }
  }

  // NPC tetap di ujung kanan
  npc.position.set(Math.min(WORLD_W / 2 - 6, lastX + 5), 0, 2);

  state.timeLimit = z.timeLimit || 60;
  state.timeLeft = state.timeLimit;
  state.timerRunning = true;
  state.zoneFailed = false;
  updateTimerDisplay();
  updateMissionLabel();
  updateStarProgressBox();

  playBeep(880, 0.1);
}

/* ---------- Zona ---------- */
function enterZone(idx) {
  state.zoneIndex = idx;
  const z = window.ZONES[idx];
  showScreen(null);

  scene.background = new THREE.Color(z.color || 0x8ccbd0);
  scene.fog.color.set(z.color || 0x8ccbd0);

  $("zone-label").textContent =
    `ZONA ${z.id} • ${z.name.toUpperCase()} — ${z.location}`;

  if (!state.zoneDone.includes(z.id)) {
    state.zoneStage[z.id] = 0;
  }

  playerState.x = -40;
  playerState.y = 1.2;
  playerState.z = 0;
  playerState.vx = 0;
  playerState.vy = 0;
  playerState.onGround = true;

  state.challengeStarted = false;
  state.timerRunning = false;
  state.timeLeft = 0;
  state.zoneFailed = false;

  // Tidak ada papan sama sekali sebelum bicara penjaga
  buildZoneBase(z);

  // NPC diletakkan di tanah datar dekat pemain agar mudah ditemui
  npc.position.set(-20, 0, 2);

  updateMissionLabel();
  updateTimerDisplay();
  updateStarProgressBox();

  state.started = true;
  state.paused = false;
  updateHUD();

  if (!state.encyclopediaUnlocked.includes(z.id)) {
    state.encyclopediaUnlocked.push(z.id);
    saveProgress();
  }
}

/* ---------- Reset Zona Gagal ---------- */
function failZoneTimeout() {
  state.timerRunning = false;
  state.zoneFailed = true;
  updateTimerDisplay();

  const z = window.ZONES[state.zoneIndex];
  if (!z) return;

  const prefix = z.id + "-";
  state.collectedStars = state.collectedStars.filter(
    (id) => !id.startsWith(prefix),
  );
  state.zoneStage[z.id] = 0;
  saveProgress();
  updateHUD();

  playBeep(180, 0.3);
  alert(
    `Waktu habis di Zona ${z.id} — ${z.name}!\n\n` +
      `Kamu harus mengulang zona ini dari awal: bicara lagi dengan ${z.npcName}, lalu ambil semua bintang sebelum waktu habis.`,
  );

  enterZone(state.zoneIndex);
}

/* ---------- Kuis ---------- */
function startQuiz(questions, isFinalBoss = false, zone = null) {
  state.quizActive = true;
  state.timerRunning = false;
  updateTimerDisplay();
  state.finalBoss = isFinalBoss;
  state.currentZone = zone;
  state.quizStep = 0;
  state.quizCorrect = 0;

  const shuffled = shuffleArray(questions).map((q) => {
    const pairs = q.options.map((opt, i) => ({
      opt,
      isCorrect: i === q.answer,
    }));
    const sp = shuffleArray(pairs);
    return {
      q: q.q,
      options: sp.map((p) => p.opt),
      answer: sp.findIndex((p) => p.isCorrect),
      explain: q.explain,
    };
  });
  state.currentQuiz = shuffled;
  showScreen("quiz");
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const q = state.currentQuiz[state.quizStep];
  $("quiz-progress").textContent =
    `Pertanyaan ${state.quizStep + 1} dari ${state.currentQuiz.length}`;
  $("quiz-question").textContent = q.q;
  const opts = $("quiz-options");
  opts.innerHTML = "";
  $("quiz-feedback").textContent = "";
  $("btn-quiz-next").classList.add("hidden");

  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${String.fromCharCode(65 + i)}. ${opt}`;
    btn.addEventListener("click", () => answerQuiz(i, btn));
    opts.appendChild(btn);
  });
}

function answerQuiz(index, btn) {
  const q = state.currentQuiz[state.quizStep];
  const opts = document.querySelectorAll("#quiz-options button");
  opts.forEach((b) => (b.disabled = true));

  if (index === q.answer) {
    btn.classList.add("correct");
    state.quizCorrect++;
    state.xp += 20;
    playBeep(880, 0.1);
    $("quiz-feedback").textContent = "Benar! " + q.explain;
  } else {
    btn.classList.add("wrong");
    if (opts[q.answer]) opts[q.answer].classList.add("correct");
    playBeep(220, 0.15);
    $("quiz-feedback").textContent = "Belum tepat. " + q.explain;
  }
  $("btn-quiz-next").classList.remove("hidden");
  updateHUD();
  saveProgress();
}

function nextQuizStep() {
  state.quizStep++;
  if (state.quizStep >= state.currentQuiz.length) finishQuiz();
  else renderQuizQuestion();
}

function finishQuiz() {
  state.quizActive = false;
  $("btn-quiz-next").classList.add("hidden");

  if (state.finalBoss) {
    showRewardAnimation();
    return;
  }

  const z = state.currentZone;
  const passed = state.quizCorrect >= Math.ceil(state.currentQuiz.length / 2);
  if (passed) {
    if (!state.zoneDone.includes(z.id)) {
      state.zoneDone.push(z.id);
      state.xp += 50;
    }
    state.zoneStage[z.id] = 3;
    saveProgress();
    updateHUD();
    showScreen("map");
    buildMap();
  } else {
    const prefix = z.id + "-";
    state.collectedStars = state.collectedStars.filter(
      (id) => !id.startsWith(prefix),
    );
    state.zoneStage[z.id] = 0;
    saveProgress();
    updateHUD();
    showScreen(null);
    enterZone(state.zoneIndex);
    alert("Kuis belum lulus. Kamu harus mengulang zona ini dari awal!");
  }
}

/* ---------- Reward ---------- */
function showRewardAnimation() {
  state.rewardOpen = true;
  const layer = $("reward-layer");
  $("reward-sub").textContent =
    `Kamu mengumpulkan ${state.collectedStars.length} bintang warisan budaya dan lulus Ujian Pengetahuan Budaya.`;
  layer.classList.remove("hidden");
  showScreen(null);
  startRewardParticles();
  playBeep(1318, 0.15);
  setTimeout(() => playBeep(1568, 0.2), 180);
}
function hideRewardAnimation() {
  state.rewardOpen = false;
  $("reward-layer").classList.add("hidden");
  stopRewardParticles();
}
function startRewardParticles() {
  const canvas = $("reward-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const W = () => canvas.width / dpr;
  const H = () => canvas.height / dpr;
  const colors = [
    "#ffd700",
    "#ffe58a",
    "#fff3c4",
    "#d8b96b",
    "#6fcf97",
    "#8ab8f0",
  ];
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: Math.random() * W(),
      y: Math.random() * -H(),
      r: 2 + Math.random() * 4,
      vy: 1 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 1.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.1,
      star: Math.random() > 0.4,
    });
  }
  const drawStar = (x, y, r, rot) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a2) * r * 0.45, Math.sin(a2) * r * 0.45);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  const loop = () => {
    if (!state.rewardOpen) return;
    ctx.clearRect(0, 0, W(), H());
    stars.forEach((s) => {
      s.y += s.vy;
      s.x += s.vx;
      s.rot += s.vr;
      if (s.y > H() + 10) {
        s.y = -10;
        s.x = Math.random() * W();
      }
      if (s.x < -10) s.x = W() + 10;
      if (s.x > W() + 10) s.x = -10;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.85;
      if (s.star) drawStar(s.x, s.y, s.r * 1.8, s.rot);
      else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
    rewardAnimId = requestAnimationFrame(loop);
  };
  loop();
}
function stopRewardParticles() {
  if (rewardAnimId) {
    cancelAnimationFrame(rewardAnimId);
    rewardAnimId = null;
  }
}

/* ---------- Dialog & Tahap ---------- */
function openDialog() {
  const z = window.ZONES[state.zoneIndex];
  state.dialogOpen = true;
  const stage = getStage(z.id);
  const total = z.starCount || z.id;

  let text = `${z.npcName}:\n\n${z.npcDialogue}`;
  if (stage === 0) {
    text += `\n\nTahap 1 selesai! Semua papan dan bintang sekarang muncul. Kamu punya waktu ${z.timeLimit || 60} detik untuk mengambil ${total} bintang!`;
    setStage(z.id, 1);
    startZoneChallenge(z);
  } else if (stage === 1) {
    const taken = currentStarMeshes.filter((s) => s.taken).length;
    text += `\n\nBintang terkumpul: ${taken}/${total}. Waktu tersisa: ${formatTime(state.timeLeft)}.`;
  } else if (stage === 2) {
    text += `\n\nSemua bintang sudah terkumpul. Ayo selesaikan kuis!`;
    state.pendingQuizAfterDialog = true;
  } else {
    text += `\n\nZona ini sudah selesai. Terima kasih!`;
  }
  updateMissionLabel();
  alert(text + `\n\n(Tutup pesan ini untuk melanjutkan)`);
  state.dialogOpen = false;
  if (state.pendingQuizAfterDialog) {
    state.pendingQuizAfterDialog = false;
    startQuiz(z.quiz, false, z);
  }
}

/* ---------- Update Fisika & Gameplay ---------- */
function updateGame(dt, elapsed) {
  if (!player) return;

  if (state.paused || state.quizActive || !state.started || state.rewardOpen) {
    renderer.render(scene, camera);
    return;
  }

  if (state.timerRunning && !state.dialogOpen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateTimerDisplay();
      failZoneTimeout();
      renderer.render(scene, camera);
      return;
    }
    updateTimerDisplay();
    if (Math.floor(state.timeLeft) !== Math.floor(state.timeLeft + dt)) {
      updateMissionLabel();
    }
  }

  movingPlatforms.forEach((p) => {
    if (!p.mesh.visible) return;
    const t = elapsed * p.moveSpeed + p.phase;
    if (p.moveAxis === "y") {
      p.mesh.position.y = p.baseY + Math.sin(t) * p.moveRange;
    } else {
      p.mesh.position.x = p.x + Math.sin(t) * p.moveRange;
    }
  });

  let moveX = 0;
  if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
  if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;
  if (Math.abs(touchState.moveX) > 0.15) moveX = touchState.moveX;

  const speed = 7.4;
  playerState.vx = moveX * speed;
  playerState.x += playerState.vx * dt;
  playerState.x = THREE.MathUtils.clamp(
    playerState.x,
    -WORLD_W / 2 + 2,
    WORLD_W / 2 - 2,
  );

  if (moveX !== 0) {
    playerState.facing = moveX > 0 ? 1 : -1;
    playerState.walkTime += dt * 10;
  } else {
    playerState.walkTime = 0;
  }

  const jumpPressed =
    keys["Space"] || keys["ArrowUp"] || keys["KeyW"] || touchState.jump;
  if (jumpPressed && playerState.onGround) {
    playerState.vy = 10.4;
    playerState.onGround = false;
    playBeep(420, 0.06);
  }
  touchState.jump = false;

  playerState.vy -= 27 * dt;
  playerState.y += playerState.vy * dt;

  let landed = false;
  const playerHalfW = 0.45;
  const playerBottom = playerState.y - 1.1;

  if (playerState.y <= 1.2 && playerState.vy <= 0) {
    playerState.y = 1.2;
    playerState.vy = 0;
    playerState.onGround = true;
    landed = true;
  }

  for (const p of platforms) {
    if (!p.mesh.visible) continue;
    const px = p.mesh.position.x;
    const py = p.mesh.position.y;
    const top = py + p.h / 2;
    const withinX = Math.abs(playerState.x - px) <= p.w / 2 + playerHalfW;

    if (withinX && playerState.vy <= 0) {
      const prevBottom = playerBottom - playerState.vy * dt;
      if (playerBottom <= top + 0.35 && prevBottom >= top - 0.6) {
        playerState.y = top + 1.1;
        playerState.vy = 0;
        playerState.onGround = true;
        landed = true;
        if (p.moving && p.moveAxis === "x") {
          playerState.x += (p.mesh.position.x - p.x) * dt * 2;
        }
        break;
      }
    }
  }

  if (!landed) {
    playerState.onGround = false;
  }

  player.position.set(playerState.x, playerState.y - 1.2, playerState.z);
  player.rotation.y = playerState.facing > 0 ? Math.PI / 2 : -Math.PI / 2;

  const ud = player.userData;
  if (ud) {
    const swing =
      playerState.onGround && moveX !== 0
        ? Math.sin(playerState.walkTime) * 0.5
        : 0;
    ud.legL.rotation.x = swing;
    ud.legR.rotation.x = -swing;
    ud.armL.rotation.x = -swing * 0.8;
    ud.armR.rotation.x = swing * 0.8;
  }

  if (state.challengeStarted && hazardsGroup.visible) {
    const onGroundNearHazard = hazardsGroup.children.some((h) => {
      const dx = Math.abs(playerState.x - h.position.x);
      const dy = Math.abs(playerState.y - 1.2 - (h.position.y - 0.28));
      return dx < 0.4 && dy < 0.5;
    });
    if (onGroundNearHazard && playerState.onGround) {
      playerState.x -= playerState.facing * 0.8;
      playBeep(160, 0.12);
    }
  }

  if (state.challengeStarted) {
    currentStarMeshes.forEach((s) => {
      if (s.taken) return;
      const pos = s.mesh.position;
      const dist = Math.hypot(
        playerState.x - pos.x,
        playerState.y - 1.2 - pos.y,
      );
      if (dist < 1.7) {
        s.taken = true;
        s.mesh.visible = false;
        if (!state.collectedStars.includes(s.id)) {
          state.collectedStars.push(s.id);
          state.xp += 10;
          saveProgress();
          updateHUD();
          playBeep(880, 0.1);
        }
      }
    });
  }

  currentStarMeshes.forEach((s) => {
    if (s.taken) return;
    if (!s.mesh.visible) return;
    s.mesh.rotation.y += dt * 1.8;
    const p = s.platformRef;
    if (p && p.mesh.visible) {
      const py = p.mesh.position.y;
      const px = p.mesh.position.x;
      s.mesh.position.y =
        py + s.offsetY + Math.sin(elapsed * 2.4 + s.phase) * 0.2;
      s.mesh.position.x = px;
    }
  });

  const z = window.ZONES[state.zoneIndex];
  const total = z.starCount || z.id;
  const takenCount = currentStarMeshes.filter((s) => s.taken).length;
  const stageNow = getStage(z.id);

  if (
    state.challengeStarted &&
    stageNow === 1 &&
    takenCount >= total &&
    total > 0
  ) {
    state.timerRunning = false;
    updateTimerDisplay();
    setStage(z.id, 2);
    updateMissionLabel();
    playBeep(1046, 0.15);
    setTimeout(() => {
      if (!state.quizActive && state.zoneIndex === z.id - 1) {
        startQuiz(z.quiz, false, z);
      }
    }, 350);
  }

  const targetX = playerState.x;
  camera.position.x +=
    (targetX - 2.2 - camera.position.x) * Math.min(1, dt * 6);
  camera.position.y += (9.8 - camera.position.y) * Math.min(1, dt * 4);
  camera.position.z += (18 - camera.position.z) * Math.min(1, dt * 4);
  camera.lookAt(targetX + 2.2, 2.4, 0);

  const nearNpc = Math.hypot(playerState.x - npc.position.x, 0) < 3.2;
  const hintEl = $("hint");
  if (hintEl)
    hintEl.classList.toggle("hidden", !(nearNpc && !state.dialogOpen));

  const interactNow = !!(keys["KeyE"] || touchState.interact);
  if (nearNpc && interactNow && !lastInteract && !state.dialogOpen) {
    openDialog();
  }
  lastInteract = interactNow;
  touchState.interact = false;

  renderer.render(scene, camera);
}

/* ---------- Resize ---------- */
function onResize() {
  if (!renderer || !camera) return;
  const container = $("game");
  const w = container.clientWidth;
  const h = container.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

/* ---------- Kontrol Sentuh ---------- */
function setupTouchControls() {
  const isTouch =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches;
  const tc = $("touch-controls");
  if (!tc) return;
  if (isTouch) tc.classList.remove("hidden");
  else tc.classList.add("hidden");

  const base = $("joystick-base");
  const knob = $("joystick-knob");
  if (!base || !knob) return;

  const R = 42;
  let centerX = 0,
    centerY = 0,
    activeId = null;

  const setKnob = (dx, dy) => {
    const len = Math.hypot(dx, dy);
    const max = R;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    touchState.moveX = dx / max;
    touchState.moveY = -dy / max;
  };

  const resetKnob = () => {
    knob.style.transform = "translate(-50%, -50%)";
    touchState.moveX = 0;
    touchState.moveY = 0;
    activeId = null;
    joystickActive = false;
  };

  const start = (e) => {
    const t = e.changedTouches ? e.changedTouches[0] : e;
    activeId = t.identifier !== undefined ? t.identifier : "mouse";
    const rect = base.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
    joystickActive = true;
    move(t);
    e.preventDefault();
  };
  const move = (e) => {
    if (!joystickActive) return;
    let t;
    if (e.changedTouches) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeId) {
          t = e.changedTouches[i];
          break;
        }
      }
      if (!t) return;
    } else t = e;
    setKnob(t.clientX - centerX, t.clientY - centerY);
    e.preventDefault();
  };
  const end = (e) => {
    if (e.changedTouches) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeId) {
          resetKnob();
          break;
        }
      }
    } else resetKnob();
  };

  base.addEventListener("touchstart", start, { passive: false });
  base.addEventListener("touchmove", move, { passive: false });
  base.addEventListener("touchend", end, { passive: false });
  base.addEventListener("touchcancel", end, { passive: false });
  base.addEventListener("mousedown", start);
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", end);

  const bindAction = (id, onDown) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        onDown();
      },
      { passive: false },
    );
    el.addEventListener("mousedown", (e) => {
      e.preventDefault();
      onDown();
    });
  };
  bindAction("btn-jump", () => {
    touchState.jump = true;
  });
  bindAction("btn-interact", () => {
    touchState.interact = true;
  });
}

/* ---------- UI Global ---------- */
function bindUI() {
  const on = (id, fn) => {
    const el = $(id);
    if (el) el.addEventListener("click", fn);
  };
  on("btn-new-game", () => {
    resetProgress();
    showScreen("prolog");
  });
  on("btn-continue", () => {
    if (hasSave()) {
      showScreen("map");
      buildMap();
    } else
      alert(
        "Belum ada progres tersimpan. Mulai petualangan baru terlebih dahulu.",
      );
  });
  on("btn-howto", () => {
    alert(
      "Cara Bermain:\n\n" +
        "1. Pilih zona di Peta Petualangan.\n" +
        "2. Temui penjaga budaya setempat (tekan E / tombol aksi). Sebelum itu TIDAK ADA papan/platform apa pun yang tampil.\n" +
        "3. Setelah berbicara, semua papan pijakan, bintang, dan papan bergerak muncul. Timer mulai.\n" +
        "4. Ambil semua bintang sesuai jumlah zona sebelum waktu habis. Zona 1–4: 60 detik, Zona 5–7: 90 detik.\n" +
        "5. Papan bergerak naik-turun cepat namun jaraknya kecil.\n" +
        "6. Rintangan ringan hanya ada di Zona 5–7 (1 rintangan kecil di ujung papan).\n" +
        "7. Setelah semua bintang terkumpul, jawab kuis.\n" +
        "8. Jika waktu habis atau kuis gagal, kamu mengulang zona tersebut dari awal.\n" +
        "9. Selesaikan 7 zona untuk membuka Final Boss Kuis Budaya.\n" +
        "10. Raih gelar Penjaga Warisan Budaya Demak.\n\n" +
        "Desktop: A/D atau ←/→, Spasi/↑ lompat, E interaksi, Esc jeda.\n" +
        "HP/Tablet: joystick kiri, tombol ⤒ lompat, tombol E interaksi.",
    );
  });
  on("btn-map-close", () => showScreen("menu"));
  on("btn-prolog-next", () => {
    showScreen("map");
    buildMap();
  });
  on("btn-encyclopedia", () => {
    openEncyclopedia();
    showScreen("encyclopedia");
  });
  on("btn-encyclopedia-close", () => showScreen("menu"));
  on("btn-pause", () => togglePause(true));
  on("btn-restart", () => {
    if (confirm("Ulangi permainan dari awal?")) {
      resetProgress();
      showScreen("prolog");
    }
  });
  on("btn-resume", () => togglePause(false));
  on("btn-pause-map", () => {
    togglePause(false);
    showScreen("map");
    buildMap();
  });
  on("btn-pause-encyclopedia", () => {
    openEncyclopedia();
    showScreen("encyclopedia");
  });
  on("btn-pause-menu", () => {
    togglePause(false);
    showScreen("menu");
  });
  on("btn-victory-menu", () => showScreen("menu"));
  on("btn-quiz-next", () => nextQuizStep());
  on("btn-reward-close", () => {
    hideRewardAnimation();
    showVictory();
  });
}

function openEncyclopedia() {
  const content = $("encyclopedia-content");
  if (!content) return;
  content.innerHTML = window.ENCYCLOPEDIA.map(
    (item) => `<h3>${item.title}</h3><p>${item.body}</p>`,
  ).join("");
}

function togglePause(force) {
  if (force === undefined) force = !state.paused;
  state.paused = force;
  if (state.paused) showScreen("pause");
  else showScreen(null);
}

function showVictory() {
  $("victory-text").textContent =
    "Kamu berhasil mengumpulkan seluruh bintang budaya dan membuka gerbang pengetahuan Demak!";
  $("victory-stats").innerHTML = `
    <div>🏅 Gelar: <b>Penjaga Warisan Budaya Demak</b></div>
    <div>⭐ Bintang: <b>${state.collectedStars.length}/${getTotalStars()}</b></div>
    <div>🧿 XP: <b>${state.xp}</b></div>
    <div>✅ Zona selesai: <b>${state.zoneDone.length}/7</b></div>
  `;
  showScreen("victory");
  playBeep(1046, 0.2);
}

/* ---------- Keyboard ---------- */
function bindKeyboard() {
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Escape" && state.started) togglePause();
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
        e.code,
      )
    )
      e.preventDefault();
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });
}

/* ---------- Main ---------- */
function main() {
  if (window.ZONES) {
    window.ZONES.forEach((z, i) => {
      if (typeof z.starCount !== "number") z.starCount = z.id || i + 1;
      if (!z.starColor) z.starColor = 0xffd700;
      if (typeof z.timeLimit !== "number") z.timeLimit = z.id <= 4 ? 60 : 90;
    });
  }

  initThree();
  bindKeyboard();
  bindUI();
  setupTouchControls();
  loadProgress();
  showScreen("menu");
  updateHUD();

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(dt, now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  console.log(
    "[Demak 3D] Versi 3D v9 aktif — tidak ada papan sebelum bicara penjaga.",
  );
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", main);
} else {
  main();
}
