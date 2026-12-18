/* =========================================================
   For You, Kiana 💌
   Amplop → surat → bunga → galaksi + mini game.
   3D pakai three.js.
   ========================================================= */
import * as THREE from 'three';

await document.fonts.ready;

/* ---------- dasar: renderer, scene, kamera ---------- */
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const BG_PINK = new THREE.Color(0xffc9de);
const BG_SPACE = new THREE.Color(0x0b0320);
scene.background = BG_PINK.clone();

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(0, 0.2, 7);

scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const keyLight = new THREE.DirectionalLight(0xfff0f5, 2.4);
keyLight.position.set(3, 4, 6);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0xff9ecb, 1.6);
rimLight.position.set(-4, -2, 3);
scene.add(rimLight);

/* ---------- helper kecil ---------- */
const lerp = (a, b, k) => a + (b - a) * k;
const easeInOut = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeOutBack = k => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

const tweens = [];
function tween(dur, fn, { delay = 0, ease = easeInOut, done } = {}) {
  tweens.push({ t: -delay, dur, fn, ease, done });
}
function updateTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    if (tw.t < 0) continue;
    const k = Math.min(tw.t / tw.dur, 1);
    tw.fn(tw.ease(k), k);
    if (k >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
  }
}

const timers = [];
const after = (sec, fn) => timers.push({ t: sec, fn });
function updateTimers(dt) {
  for (let i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= dt;
    if (timers[i].t <= 0) { const fn = timers[i].fn; timers.splice(i, 1); fn(); }
  }
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function heartShape(size = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5 * size);
  s.bezierCurveTo(0.7 * size, 0.12 * size, 0.62 * size, 0.62 * size, 0.26 * size, 0.62 * size);
  s.bezierCurveTo(0.1 * size, 0.62 * size, 0, 0.45 * size, 0, 0.28 * size);
  s.bezierCurveTo(0, 0.45 * size, -0.1 * size, 0.62 * size, -0.26 * size, 0.62 * size);
  s.bezierCurveTo(-0.62 * size, 0.62 * size, -0.7 * size, 0.12 * size, 0, -0.5 * size);
  return s;
}

/* =========================================================
   1. AMPLOP
   ========================================================= */
const envelopeG = new THREE.Group();
scene.add(envelopeG);

const ENV_W = 3.4, ENV_H = 2.2, ENV_D = 0.16;

const body = new THREE.Mesh(
  new THREE.BoxGeometry(ENV_W, ENV_H, ENV_D),
  new THREE.MeshStandardMaterial({ color: 0xff8fb3, roughness: 0.55, metalness: 0.04 })
);
envelopeG.add(body);

// lipatan depan amplop (biar keliatan amplop banget)
const pocketShape = new THREE.Shape();
pocketShape.moveTo(-ENV_W / 2, ENV_H / 2);
pocketShape.lineTo(0, -ENV_H * 0.1);
pocketShape.lineTo(ENV_W / 2, ENV_H / 2);
pocketShape.closePath();
const pocket = new THREE.Mesh(
  new THREE.ShapeGeometry(pocketShape),
  new THREE.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.5, side: THREE.DoubleSide })
);
pocket.position.z = ENV_D / 2 + 0.001;
envelopeG.add(pocket);

// tutup amplop (flap) dengan engsel di atas
const flapPivot = new THREE.Group();
flapPivot.position.set(0, ENV_H / 2, ENV_D / 2 + 0.02);
envelopeG.add(flapPivot);

const flapShape = new THREE.Shape();
flapShape.moveTo(-ENV_W / 2, 0);
flapShape.lineTo(ENV_W / 2, 0);
flapShape.lineTo(0, -ENV_H * 0.78);
flapShape.closePath();
const flap = new THREE.Mesh(
  new THREE.ShapeGeometry(flapShape),
  new THREE.MeshStandardMaterial({ color: 0xff6fa5, roughness: 0.45, side: THREE.DoubleSide })
);
flapPivot.add(flap);

// segel hati
const seal = new THREE.Mesh(
  new THREE.ShapeGeometry(heartShape(0.55)),
  new THREE.MeshStandardMaterial({ color: 0xd6336c, roughness: 0.35, side: THREE.DoubleSide })
);
seal.position.set(0, -ENV_H * 0.6, 0.02);
flapPivot.add(seal);

// surat di dalam amplop
const letterTex = canvasTexture(512, 512, (g) => {
  g.fillStyle = '#fffdfa';
  g.beginPath(); g.roundRect(8, 8, 496, 496, 36); g.fill();
  g.strokeStyle = '#ffc2d6'; g.lineWidth = 6; g.setLineDash([14, 10]);
  g.beginPath(); g.roundRect(26, 26, 460, 460, 26); g.stroke();
  g.setLineDash([]);
  g.textAlign = 'center';
  g.fillStyle = '#e8447f';
  g.font = "120px 'Great Vibes', cursive";
  g.fillText('For You', 256, 210);
  g.font = "86px 'Great Vibes', cursive";
  g.fillStyle = '#ff6fa5';
  g.fillText('Kiana ♥', 256, 330);
  g.fillStyle = '#b06a88';
  g.font = "600 26px 'Quicksand', sans-serif";
  g.fillText('dari aku, yang selalu sayang kamu', 256, 420);
  // doodle bunga kecil
  for (const [fx, fy, fc] of [[80, 450, '#ffb3c9'], [432, 450, '#c9a8ff'], [256, 90, '#ffd166']]) {
    g.fillStyle = fc;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      g.beginPath();
      g.ellipse(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 7, 7, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#ffe066';
    g.beginPath(); g.arc(fx, fy, 5, 0, Math.PI * 2); g.fill();
  }
});

const letterG = new THREE.Group();
letterG.position.set(0, -0.2, 0.02); // di dalam amplop dulu
envelopeG.add(letterG);
const letter = new THREE.Mesh(
  new THREE.PlaneGeometry(2.45, 2.45),
  new THREE.MeshBasicMaterial({ map: letterTex, transparent: true })
);
letterG.add(letter);

// hati-hati kecil yang terbang di sekitar amplop
const heartTex = canvasTexture(64, 64, (g) => {
  g.translate(32, 30);
  g.fillStyle = '#ff5c8d';
  g.beginPath();
  g.moveTo(0, 22);
  g.bezierCurveTo(-30, -2, -16, -26, 0, -10);
  g.bezierCurveTo(16, -26, 30, -2, 0, 22);
  g.fill();
});
const heartMat = new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false });
const floatHearts = [];
for (let i = 0; i < 14; i++) {
  const s = new THREE.Sprite(heartMat);
  const a = Math.random() * Math.PI * 2;
  s.position.set(Math.cos(a) * (2.3 + Math.random() * 1.6), -1.6 + Math.random() * 3.2, (Math.random() - 0.5) * 1.6);
  s.scale.setScalar(0.1 + Math.random() * 0.14);
  s.userData = { vy: 0.15 + Math.random() * 0.3, phase: Math.random() * Math.PI * 2, sway: 0.4 + Math.random() };
  envelopeG.add(s);
  floatHearts.push(s);
}

/* =========================================================
   2. BUNGA-BUNGA
   ========================================================= */
const flowersG = new THREE.Group();
flowersG.visible = false;
scene.add(flowersG);

const FLOWER_COLORS = ['#ff7aa8', '#ffb3c9', '#ffd166', '#b388ff', '#7bdff2', '#ff9f68', '#c3f584', '#ff8fd8'];
const flowerTex = canvasTexture(128, 128, (g) => {
  g.translate(64, 64);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i * Math.PI * 2) / 5);
    g.beginPath();
    g.ellipse(0, -34, 17, 28, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, 15, 0, Math.PI * 2);
  g.fillStyle = '#ffe066'; g.fill();
  g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2);
  g.fillStyle = '#ffb703'; g.fill();
});
const flowerMats = FLOWER_COLORS.map(c => new THREE.SpriteMaterial({
  map: flowerTex, color: c, transparent: true, depthWrite: false,
}));

function spawnFlowerBurst() {
  flowersG.visible = true;
  const halfFov = THREE.MathUtils.degToRad(27.5);
  for (let i = 0; i < 270; i++) {
    const mat = flowerMats[i % flowerMats.length];
    const sp = new THREE.Sprite(mat);
    sp.position.set(0, 0, 0);
    sp.scale.setScalar(0.001);
    flowersG.add(sp);

    const z = -6 + Math.random() * 9;
    const d = Math.max(camera.position.z - z, 1.5);
    const hh = Math.tan(halfFov) * d * 1.15;
    const hw = hh * camera.aspect * 1.15;
    const target = new THREE.Vector3((Math.random() * 2 - 1) * hw, (Math.random() * 2 - 1) * hh, z);
    const s = 0.14 + Math.random() * 0.4;

    tween(1.6, (k) => {
      sp.position.copy(target).multiplyScalar(k);
      sp.scale.setScalar(s * k);
    }, { delay: Math.random() * 0.9, ease: easeOut });
  }
}

/* =========================================================
   3. GALAKSI
   ========================================================= */
const galaxyG = new THREE.Group();
galaxyG.visible = false;
scene.add(galaxyG);

// bintang latar
{
  const N = 1600;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 35 + Math.random() * 55;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  galaxyG.add(new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.18, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false,
  })));
}

// pusaran galaksi
const galaxyPoints = (() => {
  const N = 9000;
  const positions = new Float32Array(N * 3);
  const colors = new Float32Array(N * 3);
  const cInner = new THREE.Color(0xffd9ec);
  const cMid = new THREE.Color(0xb388ff);
  const cOuter = new THREE.Color(0x4d5dff);
  for (let i = 0; i < N; i++) {
    const r = Math.pow(Math.random(), 0.65) * 7;
    const branch = i % 3;
    const angle = branch * ((Math.PI * 2) / 3) + r * 0.9 + (Math.random() - 0.5) * 0.6;
    const spread = Math.pow(Math.random(), 2) * (0.35 + r * 0.08);
    positions[i * 3] = Math.cos(angle) * r + (Math.random() - 0.5) * spread;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5 * (1 - r / 9);
    positions[i * 3 + 2] = Math.sin(angle) * r + (Math.random() - 0.5) * spread;
    const k = Math.min(r / 7, 1);
    const col = cInner.clone().lerp(cMid, Math.min(k * 2, 1));
    if (k > 0.5) col.lerp(cOuter, (k - 0.5) * 2);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.05, vertexColors: true, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  pts.rotation.x = -0.85;
  galaxyG.add(pts);
  return pts;
})();

// matahari kecil di tengah
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(0.42, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff1b8 })
);
galaxyG.add(sun);

const glowTex = canvasTexture(256, 256, (g) => {
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 240, 200, 1)');
  grad.addColorStop(0.3, 'rgba(255, 190, 220, 0.55)');
  grad.addColorStop(1, 'rgba(255, 150, 200, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
});
const glow = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9,
}));
glow.scale.set(3.4, 3.4, 1);
galaxyG.add(glow);
galaxyG.add(new THREE.PointLight(0xffd0e8, 60, 30));

// planet-planet + pesan manis
const PLANETS = [
  { name: 'Planet Senyum', color: 0xff9ec7, size: 0.34, orbit: 2.4, speed: 0.35, ring: false, emoji: '🩷',
    msg: 'Kiana, senyummu itu kekuatan. Di hari yang berat pun kamu masih bisa bikin dunia di sekitarmu ikut cerah. Jangan pernah berhenti senyum ya.' },
  { name: 'Planet Peluk', color: 0xffc38d, size: 0.28, orbit: 3.2, speed: 0.28, ring: false, emoji: '🤗',
    msg: 'Kiana, kalau capek kamu boleh istirahat. Nggak harus kuat terus. Peluk kecil dari semesta buat kamu yang udah berjuang hari ini.' },
  { name: 'Planet Mata', color: 0x8fd8ff, size: 0.4, orbit: 4.1, speed: 0.22, ring: true, emoji: '✨',
    msg: 'Kiana, matamu nyimpen banyak mimpi. Jangan takut lihat jauh ke depan: semua yang kamu bayangin itu bisa kamu raih, satu langkah kecil demi satu.' },
  { name: 'Planet Tawa', color: 0xc9a8ff, size: 0.3, orbit: 5.0, speed: 0.17, ring: false, emoji: '😆',
    msg: 'Kiana, ketawamu itu obat, buat orang lain dan buat kamu sendiri. Semoga hari-harimu selalu punya alasan buat ketawa lepas.' },
  { name: 'Planet Mimpi', color: 0xa8ffc9, size: 0.36, orbit: 5.9, speed: 0.13, ring: true, emoji: '🌙',
    msg: 'Kiana, mimpi-mimpimu itu bintang. Nggak semua harus langsung keliatan, yang penting kamu terus jalan. Percaya deh, kamu bakal sampai.' },
  { name: 'Planet Sayang', color: 0xffa8a8, size: 0.32, orbit: 6.8, speed: 0.1, ring: false, emoji: '💖',
    msg: 'Kiana, kamu berharga bukan karena apa yang kamu kasih ke orang lain, tapi karena kamu ya kamu. Kamu pantas disayang, termasuk sama dirimu sendiri.' },
];

function makeLabel(text) {
  const tex = canvasTexture(512, 128, (g) => {
    g.fillStyle = 'rgba(30, 10, 45, 0.72)';
    g.beginPath(); g.roundRect(6, 22, 500, 84, 42); g.fill();
    g.strokeStyle = 'rgba(255, 180, 215, 0.8)'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(6, 22, 500, 84, 42); g.stroke();
    g.fillStyle = '#ffe4f1';
    g.font = "700 44px 'Quicksand', sans-serif";
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 66);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.7, 0.425, 1);
  return sp;
}

const planetSystem = new THREE.Group();
planetSystem.rotation.x = -0.42;
galaxyG.add(planetSystem);

const planets = [];
const planetMeshes = [];
const planetLabels = [];
PLANETS.forEach((p, idx) => {
  const pivot = new THREE.Group();
  pivot.rotation.y = Math.random() * Math.PI * 2;
  planetSystem.add(pivot);

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(p.size, 40, 40),
    new THREE.MeshStandardMaterial({
      color: p.color, roughness: 0.5, metalness: 0.1,
      emissive: p.color, emissiveIntensity: 0.3,
    })
  );
  mesh.position.x = p.orbit;
  mesh.userData.index = idx;
  pivot.add(mesh);
  planetMeshes.push(mesh);

  if (p.ring) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(p.size * 1.4, p.size * 2.0, 48),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    ring.rotation.x = Math.PI / 2 - 0.35;
    ring.rotation.z = 0.2;
    mesh.add(ring);
  }

  const label = makeLabel(p.name);
  label.position.set(p.orbit, p.size + 0.45, 0);
  label.userData.index = idx;
  pivot.add(label);
  planetLabels.push(label);

  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * p.orbit, 0, Math.sin(a) * p.orbit));
  }
  const orbitLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08 })
  );
  planetSystem.add(orbitLine);

  planets.push({ ...p, pivot, mesh, label, phase: Math.random() * Math.PI * 2 });
});

/* =========================================================
   MUSIK
   ========================================================= */
let actx = null, master = null, musicBoxOn = false;
let nextNoteTime = 0, noteIndex = 0, musicScheduler = 0;

const BPM = 96;
const EIGHTH = 60 / BPM / 2;
const PROGRESSION = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7
];
const MELODY = [0, 2, 3, 2, 1, 3, 2, 4]; // index 4 = oktaf atas
let melodyBus = null;

function initAudio() {
  if (actx) { actx.resume(); return; }
  actx = new (window.AudioContext || window.webkitAudioContext)();
  master = actx.createGain();
  master.gain.value = 0.35;
  master.connect(actx.destination);

  // echo lembut biar musiknya hangat & dreamy
  melodyBus = actx.createGain();
  melodyBus.connect(master);
  const delay = actx.createDelay();
  delay.delayTime.value = EIGHTH * 1.5;
  const feedback = actx.createGain();
  feedback.gain.value = 0.22;
  const wet = actx.createGain();
  wet.gain.value = 0.28;
  melodyBus.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(master);

  nextNoteTime = actx.currentTime + 0.1;
  musicBoxOn = true;
  musicScheduler = setInterval(scheduleMusic, 250);
  tryLoadSong();
}

function scheduleMusic() {
  if (!actx || !musicBoxOn) return;
  while (nextNoteTime < actx.currentTime + 0.5) {
    const bar = Math.floor(noteIndex / 8) % PROGRESSION.length;
    const step = noteIndex % 8;
    const chord = PROGRESSION[bar];

    // melodi utama
    const idx = MELODY[step];
    const freq = idx === 4 ? chord[0] * 2 : chord[idx];
    playNote(freq, nextNoteTime, 0.85, 0.07, 'triangle', melodyBus);
    if (step % 4 === 2) playNote(chord[2] * 2, nextNoteTime + EIGHTH / 2, 0.5, 0.018, 'sine', melodyBus);

    // bass di ketukan 1 & 3
    if (step === 0 || step === 4) playNote(chord[0] / 2, nextNoteTime, 1.5, 0.05, 'sine', master);

    // pad akord lembut tiap ganti bar
    if (step === 0) {
      playNote(chord[1], nextNoteTime, 3.0, 0.02, 'triangle', master);
      playNote(chord[2], nextNoteTime, 3.0, 0.016, 'triangle', master);
    }

    nextNoteTime += EIGHTH;
    noteIndex++;
  }
}

function playNote(freq, t, dur, vol, type = 'triangle', dest = master) {
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// Kalau kamu taruh lagu sendiri di file "song.mp3" (sebelah index.html),
// lagu itu yang dipakai mulai dari detik CHORUS_AT (bagian reff).
// Kalau tidak ada, musik kotak-kotak kecil di atas yang main (lagu asli, bukan lagu orang).
const CHORUS_AT = 45;
let songEl = null;
let songReady = false;

function tryLoadSong() {
  fetch('song.mp3', { method: 'HEAD' })
    .then(r => {
      if (!r.ok) return;
      songEl = new Audio('song.mp3');
      songEl.loop = true;
      songEl.preload = 'auto';
      songReady = true;
    })
    .catch(() => {});
}

function playChorus() {
  if (!songReady || !songEl) return;
  musicBoxOn = false;
  songEl.currentTime = CHORUS_AT;
  songEl.volume = 0.6;
  songEl.muted = muted;
  songEl.play().catch(() => { musicBoxOn = true; });
}

let muted = false;
const muteBtn = document.getElementById('muteBtn');
muteBtn.addEventListener('click', () => {
  muted = !muted;
  muteBtn.textContent = muted ? '🔇' : '🔊';
  if (master) master.gain.value = muted ? 0 : 0.35;
  if (songEl) songEl.muted = muted;
});

/* =========================================================
   INTERAKSI & ALUR CERITA
   ========================================================= */
const hint = document.getElementById('hint');
const galaxyTitle = document.getElementById('galaxyTitle');
const gameBtn = document.getElementById('gameBtn');
const planetCard = document.getElementById('planetCard');
const planetName = document.getElementById('planetName');
const planetMsg = document.getElementById('planetMsg');

let phase = 'envelope';

function openEnvelope() {
  if (phase !== 'envelope') return;
  phase = 'opening';
  hint.classList.add('hidden');
  initAudio();

  tween(1.2, (k) => { flapPivot.rotation.x = -2.6 * k; });
  // surat keluar ke arah penonton (bukan ke atas), jadi nggak nabrak tutup amplop
  tween(1.4, (k) => {
    letterG.position.y = lerp(-0.2, 0.1, k);
    letterG.position.z = lerp(0.02, 1.55, k);
    letterG.rotation.x = lerp(0, -0.06, k);
  }, { delay: 0.6 });
  tween(2.2, (k) => { camera.position.z = lerp(7, 5.6, k); });

  after(4.0, startFlowers);
}

function startFlowers() {
  if (phase !== 'opening') return;
  phase = 'flowers';
  spawnFlowerBurst();
  tween(1.0, (k) => {
    envelopeG.scale.setScalar(Math.max(lerp(1, 0.001, k), 0.001));
    envelopeG.position.z = -k * 4;
  }, { done: () => { envelopeG.visible = false; } });
  after(4.2, startGalaxy);
}

function startGalaxy() {
  if (phase !== 'flowers') return;
  phase = 'galaxy';
  galaxyG.visible = true;
  galaxyTitle.classList.add('show');
  gameBtn.classList.remove('hidden');
  galaxyG.scale.setScalar(0.8);
  tween(3.0, (k) => {
    scene.background.lerpColors(BG_PINK, BG_SPACE, k);
    flowerMats.forEach(m => { m.opacity = 1 - k; });
    galaxyG.scale.setScalar(lerp(0.8, 1, k));
    camera.position.z = lerp(5.6, 13, k);
  }, { done: () => { flowersG.visible = false; } });
  playChorus();
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clickables = [...planetMeshes, ...planetLabels];
let hovered = -1;

function setPointer(e) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
}

function isGameOpen() {
  return !document.getElementById('gameOverlay').classList.contains('hidden');
}

window.addEventListener('pointermove', (e) => {
  if (phase !== 'galaxy' || isGameOpen()) return;
  setPointer(e);
  const hits = raycaster.intersectObjects(clickables);
  hovered = hits.length ? hits[0].object.userData.index : -1;
  document.body.style.cursor = hovered >= 0 ? 'pointer' : 'default';
});

window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || e.target.closest('.card') || isGameOpen()) return;
  if (phase === 'envelope') { openEnvelope(); return; }
  if (phase === 'galaxy') {
    setPointer(e);
    const hits = raycaster.intersectObjects(clickables);
    if (hits.length) showPlanet(hits[0].object.userData.index);
  }
});

function showPlanet(i) {
  const p = PLANETS[i];
  planetName.textContent = `${p.name} ${p.emoji}`;
  planetMsg.textContent = p.msg;
  planetCard.classList.remove('hidden');
}
document.getElementById('planetClose').addEventListener('click', () => planetCard.classList.add('hidden'));

/* =========================================================
   MINI GAME
   ========================================================= */
const gameOverlay = document.getElementById('gameOverlay');
const gameCanvas = document.getElementById('gameCanvas');
const gctx = gameCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const gameWin = document.getElementById('gameWin');

const game = { running: false, raf: 0, score: 0, target: 10, items: [], playerX: 0, spawnT: 0, last: 0 };
const EMOJIS = ['💖', '⭐', '🌙', '💫', '🩷', '✨'];
let gameStars = [];

function resizeGame() {
  gameCanvas.width = window.innerWidth;
  gameCanvas.height = window.innerHeight;
  gameStars = Array.from({ length: 120 }, () => ({
    x: Math.random() * gameCanvas.width,
    y: Math.random() * gameCanvas.height,
    r: Math.random() * 1.6 + 0.4,
    a: Math.random(),
  }));
}

function openGame() {
  gameOverlay.classList.remove('hidden');
  gameWin.classList.add('hidden');
  resizeGame();
  game.score = 0;
  game.items = [];
  game.spawnT = 0.4;
  game.last = performance.now();
  game.playerX = gameCanvas.width / 2;
  game.running = true;
  scoreEl.textContent = '0';
  game.raf = requestAnimationFrame(gameLoop);
}

function closeGame() {
  game.running = false;
  cancelAnimationFrame(game.raf);
  gameOverlay.classList.add('hidden');
}

gameBtn.addEventListener('click', openGame);
document.getElementById('gameClose').addEventListener('click', closeGame);
document.getElementById('gameAgain').addEventListener('click', openGame);

gameCanvas.addEventListener('pointermove', (e) => {
  const r = gameCanvas.getBoundingClientRect();
  game.playerX = e.clientX - r.left;
});
gameCanvas.addEventListener('pointerdown', (e) => {
  const r = gameCanvas.getBoundingClientRect();
  game.playerX = e.clientX - r.left;
});

function gameLoop(now) {
  if (!game.running) return;
  const dt = Math.min((now - game.last) / 1000, 0.05);
  game.last = now;
  updateGame(dt);
  drawGame();
  game.raf = requestAnimationFrame(gameLoop);
}

function updateGame(dt) {
  game.spawnT -= dt;
  if (game.spawnT <= 0) {
    game.spawnT = Math.max(0.3, 0.72 - game.score * 0.03);
    game.items.push({
      x: 40 + Math.random() * (gameCanvas.width - 80),
      y: -30,
      vy: 110 + Math.random() * 130 + game.score * 14,
      e: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      s: 26 + Math.random() * 16,
    });
  }

  const catchY = gameCanvas.height - 100;
  const catchW = 95;
  for (let i = game.items.length - 1; i >= 0; i--) {
    const it = game.items[i];
    it.y += it.vy * dt;
    if (it.y > catchY && it.y < catchY + 60 && Math.abs(it.x - game.playerX) < catchW / 2) {
      game.items.splice(i, 1);
      game.score++;
      scoreEl.textContent = game.score;
      if (game.score >= game.target) { winGame(); return; }
    } else if (it.y > gameCanvas.height + 40) {
      game.items.splice(i, 1);
    }
  }
}

function drawGame() {
  const w = gameCanvas.width, h = gameCanvas.height;
  const grad = gctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1b0b33');
  grad.addColorStop(1, '#3b1454');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, w, h);

  const t = performance.now() / 1000;
  for (const s of gameStars) {
    gctx.globalAlpha = 0.4 + Math.sin(t * 2 + s.a * 10) * 0.3;
    gctx.fillStyle = '#fff';
    gctx.beginPath();
    gctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    gctx.fill();
  }
  gctx.globalAlpha = 1;

  gctx.textAlign = 'center';
  gctx.textBaseline = 'middle';
  for (const it of game.items) {
    gctx.font = `${it.s}px serif`;
    gctx.fillText(it.e, it.x, it.y);
  }

  // UFO penangkap
  gctx.save();
  gctx.shadowColor = '#ff8fd8';
  gctx.shadowBlur = 22;
  gctx.font = '58px serif';
  gctx.fillText('🛸', game.playerX, h - 60);
  gctx.restore();
}

function winGame() {
  game.running = false;
  cancelAnimationFrame(game.raf);
  gameWin.classList.remove('hidden');
}

/* =========================================================
   LOOP UTAMA
   ========================================================= */
const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;

  updateTweens(dt);
  updateTimers(dt);

  // amplop goyang-goyang lucu
  if (envelopeG.visible && phase !== 'flowers') {
    const sway = phase === 'envelope' ? 1 : 0.15;
    envelopeG.position.y = Math.sin(time * 1.4) * 0.06;
    envelopeG.rotation.z = Math.sin(time * 0.9) * 0.02 * sway;
    envelopeG.rotation.y = Math.sin(time * 0.6) * 0.08 * sway;
  }

  // hati kecil melayang
  for (const hh of floatHearts) {
    hh.position.y += hh.userData.vy * dt;
    hh.position.x += Math.sin(time * 1.3 + hh.userData.phase) * dt * 0.12 * hh.userData.sway;
    if (hh.position.y > 2.3) hh.position.y = -2.3;
  }

  if (galaxyG.visible) {
    galaxyPoints.rotation.z += dt * 0.02;
    sun.rotation.y += dt * 0.2;
    glow.material.opacity = 0.85 + Math.sin(time * 3) * 0.1;

    planets.forEach((p, i) => {
      p.pivot.rotation.y += dt * p.speed * 0.35;
      p.mesh.rotation.y += dt * 0.4;
      p.label.position.y = p.size + 0.45 + Math.sin(time * 2 + p.phase) * 0.05;
      const target = hovered === i ? 1.25 : 1;
      const s = lerp(p.mesh.scale.x, target, 0.12);
      p.mesh.scale.setScalar(s);
    });

    camera.position.x = Math.sin(time * 0.12) * 0.7;
    camera.position.y = 0.3 + Math.cos(time * 0.1) * 0.25;
    camera.lookAt(0, 0, 0);
  } else {
    camera.position.x = lerp(camera.position.x, 0, 0.05);
    camera.position.y = lerp(camera.position.y, 0.2, 0.05);
    camera.lookAt(0, 0, 0);
  }

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (isGameOpen()) resizeGame();
});
