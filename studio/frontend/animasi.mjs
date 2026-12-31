// Perpustakaan gerakan (Animation Library) & mesin Smart Animation untuk Rex Studio v3.3.
// Seluruh pose terparameterisasi agar dapat di-blend halus antarkeyframe tanpa "snap" kaku.

export const ANIMATION_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'dasar', label: 'Dasar' },
  { id: 'aksi', label: 'Aksi' },
  { id: 'interaksi', label: 'Interaksi' },
  { id: 'komedi', label: 'Ekspresi & Komedi' },
];

export const ANIMATION_LIBRARY = [
  { id: 'diam', label: 'Diam', category: 'dasar', frames: 24, mood: 'ramah', desc: 'Berdiri santai dengan napas alami.' },
  { id: 'duduk', label: 'Duduk', category: 'dasar', frames: 48, mood: 'netral', desc: 'Posisi duduk rapi dengan tangan rileks.' },
  { id: 'pikir', label: 'Berpikir', category: 'dasar', frames: 36, mood: 'penasaran', desc: 'Tangan terangkat seperti sedang mikir keras.' },
  { id: 'menguap', label: 'Menguap', category: 'dasar', frames: 42, mood: 'netral', desc: 'Menggeliat malas sambil angkat kedua tangan.' },

  { id: 'jalan', label: 'Jalan', category: 'aksi', frames: 48, mood: 'ramah', desc: 'Siklus langkah santai seimbang.' },
  { id: 'lari', label: 'Lari', category: 'aksi', frames: 36, mood: 'kaget', desc: 'Lari cepat condong ke depan dengan ayunan lebar.' },
  { id: 'lompat', label: 'Lompat', category: 'aksi', frames: 24, mood: 'ramah', desc: 'Melompat ke atas dengan tangan terangkat.' },
  { id: 'tersandung', label: 'Tersandung', category: 'aksi', frames: 30, mood: 'kaget', desc: 'Gerakan terpeleset & oleng ke depan.' },

  { id: 'sapa', label: 'Sapa', category: 'interaksi', frames: 36, mood: 'ramah', desc: 'Melambaikan tangan kanan dengan ramah.' },
  { id: 'angguk', label: 'Angguk', category: 'interaksi', frames: 24, mood: 'ramah', desc: 'Mengangguk setuju saat mendengar.' },
  { id: 'geleng', label: 'Geleng', category: 'interaksi', frames: 24, mood: 'kesal', desc: 'Menggelengkan kepala tidak setuju.' },
  { id: 'tunjuk', label: 'Tunjuk', category: 'interaksi', frames: 30, mood: 'penasaran', desc: 'Menunjuk ke depan dengan tangan kanan.' },
  { id: 'tepuk', label: 'Tepuk Tangan', category: 'interaksi', frames: 36, mood: 'ramah', desc: 'Bertepuk tangan ceria di depan dada.' },

  { id: 'kaget', label: 'Kaget', category: 'komedi', frames: 24, mood: 'kaget', desc: 'Terperanjat mundur sedikit dengan tangan terbuka.' },
  { id: 'tertawa', label: 'Tertawa', category: 'komedi', frames: 36, mood: 'jahil', desc: 'Tertawa terbahak dengan guncangan bahu ceria.' },
  { id: 'sorak', label: 'Sorak', category: 'komedi', frames: 36, mood: 'ramah', desc: 'Selebrasi angkat kedua tangan ke atas.' },
];

export const ACTION_IDS = ANIMATION_LIBRARY.map(a => a.id);

export function getAnimMeta(id) {
  return ANIMATION_LIBRARY.find(a => a.id === id) || ANIMATION_LIBRARY[0];
}

const zeroWave = () => ({ forward: 0, outward: 0 });
const basePose = () => ({
  L: { angle: 0, lift: 0 },
  R: { angle: 0, lift: 0 },
  flight: 0,
  lean: 0,
  seat: 0,
  head: 0,
  nod: 0,
  breath: 1,
  waveL: zeroWave(),
  waveR: zeroWave(),
});

// Menghitung pose prosedural untuk satu gerakan pada waktu `elapsed` (detik).
export function sampleAction(actionId, elapsed, seed = 1) {
  const p = basePose();
  const t = Math.max(0, elapsed);
  const s = seed * 0.73;

  switch (actionId) {
    case 'jalan': {
      const ph = Math.sin(t * 10.5);
      p.L.angle = 0.46 * ph;
      p.R.angle = -p.L.angle;
      p.L.lift = Math.max(0, ph) * 0.056;
      p.R.lift = Math.max(0, -ph) * 0.056;
      p.lean = -0.04;
      p.head = 0.03 * Math.sin(t * 5.25);
      break;
    }
    case 'lari': {
      const ph = Math.sin(t * 16);
      p.L.angle = 0.78 * ph;
      p.R.angle = -p.L.angle;
      p.L.lift = Math.max(0, ph) * 0.11;
      p.R.lift = Math.max(0, -ph) * 0.11;
      p.flight = Math.abs(ph) * 0.042;
      p.lean = -0.22;
      p.waveL = { forward: -0.35 * ph, outward: 0.14 };
      p.waveR = { forward: 0.35 * ph, outward: 0.14 };
      p.nod = 0.06;
      break;
    }
    case 'lompat': {
      const u = (t % 1.0);
      const air = Math.sin(Math.min(1, u * 1.15) * Math.PI);
      p.flight = air * 0.36;
      p.L.angle = -0.24 * air;
      p.R.angle = 0.18 * air;
      p.waveL = { forward: -0.35 * air, outward: 2.35 * air };
      p.waveR = { forward: -0.35 * air, outward: 2.35 * air };
      p.lean = -0.08 * air;
      p.nod = -0.1 * air;
      break;
    }
    case 'tersandung': {
      const u = Math.min(1, t / 0.9);
      const trip = Math.sin(u * Math.PI);
      p.lean = -0.58 * trip - 0.18 * u;
      p.L.angle = 0.65 * trip;
      p.R.angle = -0.45 * trip;
      p.L.lift = 0.08 * trip;
      p.waveL = { forward: -0.85 * trip, outward: 1.2 * trip };
      p.waveR = { forward: -1.05 * trip, outward: 1.45 * trip };
      p.flight = 0.06 * Math.sin(Math.min(1, u * 2) * Math.PI);
      p.nod = -0.22 * trip;
      break;
    }
    case 'duduk': {
      p.seat = 0.24;
      p.lean = 0.04;
      p.head = 0.05 * Math.sin(t * 1.6 + s);
      p.waveL = { forward: -0.12, outward: 0.05 };
      p.waveR = { forward: -0.12, outward: 0.05 };
      break;
    }
    case 'sapa': {
      const u = (t % 1.96) / 1.96;
      const w = Math.sin(Math.min(1, u) * Math.PI);
      p.waveR = {
        forward: -0.28 * w,
        outward: w * (2.22 + 0.26 * Math.sin(u * Math.PI * 6)),
      };
      p.head = -0.06 * w;
      break;
    }
    case 'angguk': {
      p.nod = 0.22 * Math.sin(t * 8.5);
      break;
    }
    case 'geleng': {
      p.head = 0.34 * Math.sin(t * 9.5);
      p.nod = 0.04;
      break;
    }
    case 'tunjuk': {
      const u = Math.min(1, t / 0.35);
      p.waveR = { forward: -1.45 * u, outward: 0.12 * u };
      p.lean = -0.05 * u;
      p.head = -0.08 * u;
      break;
    }
    case 'tepuk': {
      const clap = (Math.sin(t * 14) + 1) * 0.5;
      p.waveL = { forward: -1.12, outward: -0.18 + 0.22 * clap };
      p.waveR = { forward: -1.12, outward: -0.18 + 0.22 * clap };
      p.nod = 0.06 * clap;
      break;
    }
    case 'pikir': {
      p.waveR = { forward: -1.62, outward: -0.28 };
      p.waveL = { forward: -0.35, outward: 0.1 };
      p.head = 0.12 + 0.04 * Math.sin(t * 2);
      p.nod = 0.08;
      break;
    }
    case 'menguap': {
      const w = Math.sin(Math.min(1, (t % 1.8) / 1.8) * Math.PI);
      p.waveL = { forward: -0.3 * w, outward: 2.45 * w };
      p.waveR = { forward: -0.3 * w, outward: 2.45 * w };
      p.lean = 0.12 * w;
      p.nod = -0.2 * w;
      p.breath = 1.8;
      break;
    }
    case 'kaget': {
      const j = Math.exp(-t * 2.4) * Math.sin(Math.min(1, t * 8) * Math.PI * 0.5);
      p.lean = 0.14 * (0.4 + 0.6 * j);
      p.flight = 0.08 * Math.max(0, Math.sin(Math.min(1, t * 4.5) * Math.PI));
      p.waveL = { forward: -0.65, outward: 0.92 };
      p.waveR = { forward: -0.65, outward: 0.92 };
      p.nod = -0.14;
      break;
    }
    case 'tertawa': {
      const b = Math.sin(t * 13);
      p.lean = 0.12 + 0.07 * b;
      p.nod = -0.12 + 0.1 * b;
      p.waveL = { forward: -0.45, outward: 0.25 + 0.08 * b };
      p.waveR = { forward: -0.45, outward: 0.25 + 0.08 * b };
      p.flight = Math.max(0, b) * 0.018;
      break;
    }
    case 'sorak': {
      const bounce = Math.abs(Math.sin(t * 8.5));
      p.waveL = { forward: -0.22, outward: 2.55 + 0.18 * Math.sin(t * 10) };
      p.waveR = { forward: -0.22, outward: 2.55 - 0.18 * Math.sin(t * 10) };
      p.flight = bounce * 0.075;
      p.nod = -0.12;
      break;
    }
    case 'diam':
    default: {
      p.head = 0.055 * Math.sin(t * 1.85 + s);
      p.nod = 0.015 * Math.sin(t * 1.2 + s);
      break;
    }
  }
  return p;
}

const lerp = (a, b, t) => a + (b - a) * t;
const smooth01 = r => {
  const x = Math.max(0, Math.min(1, r));
  return x * x * (3 - 2 * x);
};

// Interpolasi halus antara dua pose prosedural agar transisi tidak patah.
export function blendPoses(a, b, r) {
  const t = smooth01(r);
  return {
    L: { angle: lerp(a.L.angle, b.L.angle, t), lift: lerp(a.L.lift, b.L.lift, t) },
    R: { angle: lerp(a.R.angle, b.R.angle, t), lift: lerp(a.R.lift, b.R.lift, t) },
    flight: lerp(a.flight, b.flight, t),
    lean: lerp(a.lean, b.lean, t),
    seat: lerp(a.seat, b.seat, t),
    head: lerp(a.head, b.head, t),
    nod: lerp(a.nod, b.nod, t),
    breath: lerp(a.breath, b.breath, t),
    waveL: { forward: lerp(a.waveL.forward, b.waveL.forward, t), outward: lerp(a.waveL.outward, b.waveL.outward, t) },
    waveR: { forward: lerp(a.waveR.forward, b.waveR.forward, t), outward: lerp(a.waveR.outward, b.waveR.outward, t) },
  };
}

// Menghitung sudut toleh kepala agar karakter otomatis menatap lawan bicara.
export function computeSmartLookAt(selfPose, speakerPose, maxRad = 0.56) {
  if (!speakerPose) return 0;
  const dx = speakerPose.x - selfPose.x;
  const dy = speakerPose.y - selfPose.y;
  if (Math.hypot(dx, dy) < 0.08) return 0;
  const worldYawToSpeaker = Math.atan2(dx, -dy);
  const selfYaw = (selfPose.yaw || 0) * Math.PI / 180;
  const diff = Math.atan2(Math.sin(worldYawToSpeaker - selfYaw), Math.cos(worldYawToSpeaker - selfYaw));
  return Math.max(-maxRad, Math.min(maxRad, diff));
}

// Daftar frame kedipan alami yang bervariasi menurut seed karakter & durasi proyek.
export function smartBlinkFrames(seed, totalFrames) {
  const frames = [];
  let f = 22 + (Math.abs(seed || 1) * 13) % 28;
  let step = 0;
  while (f < totalFrames) {
    frames.push(f);
    f += 56 + ((Math.abs(seed || 1) * 7 + step * 19) % 34);
    step++;
  }
  return frames;
}
