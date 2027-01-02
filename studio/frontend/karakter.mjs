import {validateWardrobe} from './variasi.mjs';
import {dimensionsFor} from './adaptor.mjs';
// Perpustakaan karakter permanen (preset ikonik Indonesia + karakter kustom di penyimpanan lokal).
import {profile} from './profil.mjs';
import {validVoice} from './proyek.mjs';
import { OUTFIT_PRESETS } from './aksesori.mjs';

const LIB_DB = 'rex-studio-db';
const LIB_STORE = 'snapshots';
const LIB_KEY = 'character-library-v32';

const nowIso = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

export const BUILTIN_CHARACTERS = [
  {
    uid: 'builtin-jalu',
    name: 'Jalu',
    tag: 'Protagonis',
    bio: 'Anak gang yang ekspresif, suka kopi susu dan sering kena plot twist receh.',
    personality: 'Ramah, spontanan & gampang panik',
    habitAction: 'sapa',
    defaultMood: 'ramah',
    voiceProfile: { tone: 'Tenor muda', speed: 1.04, style: 'Akrab & cepat', note: 'Energi naik saat kaget' },
    accessories: [],
    accColor: '#ef4444',
    altOutfits: [
      { name: 'Senja', top: '#EF5627', pants: '#293452', shoes: '#FBF3D8', badge: 'bolt' },
      { name: 'Sekolah', top: '#f8fafc', pants: '#991b1b', shoes: '#1f2937', badge: 'none' },
    ],
    actor: {
      id: 'jalu', revision: 1, rig: 'bang-block-v1', seed: 21, scale: 1.04, skin: '#DA9262',
      hair: { color: '#36212A', top: 'messy', fringe: 'spiky', tie: 'none' },
      face: { brows: 'thick', freckles: true, glasses: 'none' },
      outfit: { top: '#EF5627', pants: '#293452', shoes: '#FBF3D8', badge: 'bolt' },
    },
    history: [{ rev: 1, at: 'v3.0', note: 'Desain awal Jalu di Kedai Sore' }],
    builtin: true,
  },
  {
    uid: 'builtin-nara',
    name: 'Nara',
    tag: 'Barista',
    bio: 'Penjaga kedai yang tenang, jenaka, dan ahli memberi harga kopi bikin melek.',
    personality: 'Tenang, cerdas & sedikit jahil',
    habitAction: 'angguk',
    defaultMood: 'jahil',
    voiceProfile: { tone: 'Alto jernih', speed: 0.98, style: 'Datar jenaka', note: 'Jeda singkat sebelum punchline' },
    accessories: [],
    accColor: '#14b8a6',
    altOutfits: [
      { name: 'Pandan', top: '#31A194', pants: '#423656', shoes: '#FFE3B0', badge: 'none' },
      { name: 'Nila', top: '#5250a6', pants: '#212643', shoes: '#f3eef9', badge: 'bolt' },
    ],
    actor: {
      id: 'nara', revision: 1, rig: 'bang-block-v1', seed: 52, scale: 0.99, skin: '#EAC19C',
      hair: { color: '#4B2A30', top: 'bun', fringe: 'side', tie: 'none' },
      face: { brows: 'thin', freckles: false, glasses: 'round' },
      outfit: { top: '#31A194', pants: '#423656', shoes: '#FFE3B0', badge: 'none' },
    },
    history: [{ rev: 1, at: 'v3.0', note: 'Desain awal Nara di Kedai Sore' }],
    builtin: true,
  },
  {
    uid: 'builtin-bagas',
    name: 'Bagas',
    tag: 'Pemeran Utama',
    bio: 'Si paling nekat dan gampang tersandung sandal saat buru-buru ke warung.',
    personality: 'Heboh, optimis & ceroboh',
    habitAction: 'jalan',
    defaultMood: 'ramah',
    voiceProfile: { tone: 'Tenor ceria', speed: 1.08, style: 'Cepat ekspresif', note: 'Cocok untuk komedi slapstick' },
    accessories: ['topi'],
    accColor: '#ef4444',
    altOutfits: [
      { name: 'Utama', top: '#2563eb', pants: '#1e293b', shoes: '#f8fafc', badge: 'bolt' },
      { name: 'Santai', top: '#f59e0b', pants: '#334155', shoes: '#fef3c7', badge: 'none' },
    ],
    actor: {
      id: 'bagas', revision: 1, rig: 'bang-block-v1', seed: 108, scale: 1.03, skin: '#D89B6B',
      hair: { color: '#271A1E', top: 'spiky', fringe: 'spiky', tie: 'none' },
      face: { brows: 'thick', freckles: false, glasses: 'none' },
      outfit: { top: '#2563eb', pants: '#1e293b', shoes: '#f8fafc', badge: 'bolt' },
    },
    history: [{ rev: 1, at: 'v3.2', note: 'Preset karakter Bagas' }],
    builtin: true,
  },
  {
    uid: 'builtin-raka',
    name: 'Raka',
    tag: 'Sahabat',
    bio: 'Sobat santai yang selalu pakai headphone dan jadi suara akal sehat di gang.',
    personality: 'Santai, logis & suka musik',
    habitAction: 'angguk',
    defaultMood: 'netral',
    voiceProfile: { tone: 'Bariton halus', speed: 0.96, style: 'Santai datar', note: 'Bicara tenang di tengah kekacauan' },
    accessories: ['headphone'],
    accColor: '#38bdf8',
    altOutfits: [
      { name: 'Studio', top: '#6d28d9', pants: '#18181b', shoes: '#e2e8f0', badge: 'none' },
      { name: 'Malam', top: '#1e293b', pants: '#0f172a', shoes: '#94a3b8', badge: 'bolt' },
    ],
    actor: {
      id: 'raka', revision: 1, rig: 'bang-block-v1', seed: 204, scale: 1.06, skin: '#E5B288',
      hair: { color: '#1F1B24', top: 'quiff', fringe: 'swoop', tie: 'none' },
      face: { brows: 'normal', freckles: false, glasses: 'none' },
      outfit: { top: '#6d28d9', pants: '#18181b', shoes: '#e2e8f0', badge: 'none' },
    },
    history: [{ rev: 1, at: 'v3.2', note: 'Preset karakter Raka' }],
    builtin: true,
  },
  {
    uid: 'builtin-dika',
    name: 'Dika',
    tag: 'Adik / Pelajar',
    bio: 'Anak rajin berkacamata kotak dengan ransel penuh ide aneh dan pertanyaan kritis.',
    personality: 'Penasaran, polos & cerewet',
    habitAction: 'sapa',
    defaultMood: 'penasaran',
    voiceProfile: { tone: 'Muda nyaring', speed: 1.1, style: 'Antusias', note: 'Sering bertanya "Emang bisa?"' },
    accessories: ['tas'],
    accColor: '#f59e0b',
    altOutfits: [
      { name: 'Sekolah', top: '#f8fafc', pants: '#991b1b', shoes: '#1f2937', badge: 'none' },
      { name: 'Main', top: '#10b981', pants: '#334155', shoes: '#fef9c3', badge: 'bolt' },
    ],
    actor: {
      id: 'dika', revision: 1, rig: 'bang-block-v1', seed: 311, scale: 0.92, skin: '#ECC49E',
      hair: { color: '#3B2314', top: 'curly', fringe: 'curtain', tie: 'none' },
      face: { brows: 'normal', freckles: true, glasses: 'square' },
      outfit: { top: '#f8fafc', pants: '#991b1b', shoes: '#1f2937', badge: 'none' },
    },
    history: [{ rev: 1, at: 'v3.2', note: 'Preset karakter Dika' }],
    builtin: true,
  },
  {
    uid: 'builtin-emak',
    name: 'Emak',
    tag: 'Legenda Rumah',
    bio: 'Penguasa dapur dan pengingat sandal terbaik sepanjang masa. Tegas tapi sayang.',
    personality: 'Tegas, perhatian & tak terbantahkan',
    habitAction: 'kaget',
    defaultMood: 'kesal',
    voiceProfile: { tone: 'Alto hangat', speed: 1.02, style: 'Berwibawa akrab', note: 'Naik satu oktaf saat memanggil Bagas' },
    accessories: ['syal'],
    accColor: '#f59e0b',
    altOutfits: [
      { name: 'Rumah', top: '#b91c1c', pants: '#581c87', shoes: '#fef3c7', badge: 'none' },
      { name: 'Pasar', top: '#0f766e', pants: '#3f3f46', shoes: '#fef08a', badge: 'none' },
    ],
    actor: {
      id: 'emak', revision: 1, rig: 'bang-block-v1', seed: 412, scale: 1.01, skin: '#DFAD84',
      hair: { color: '#2B1E1B', top: 'bun', fringe: 'side', tie: 'none' },
      face: { brows: 'thick', freckles: false, glasses: 'round' },
      outfit: { top: '#b91c1c', pants: '#581c87', shoes: '#fef3c7', badge: 'none' },
    },
    history: [{ rev: 1, at: 'v3.2', note: 'Preset karakter Emak' }],
    builtin: true,
  },
  {
    uid: 'builtin-kucing-oren',
    name: 'Kucing Oren',
    tag: 'Maskot Gang',
    bio: 'Penguasa teras minimarket yang selalu mengawasi drama manusia tanpa panik.',
    personality: 'Sombong, santai & gemas',
    habitAction: 'diam',
    defaultMood: 'jahil',
    voiceProfile: { tone: 'Bariton kucing', speed: 0.92, style: 'Keren santai', note: 'Selipan "meong" singkat' },
    accessories: ['kucing'],
    accColor: '#fb923c',
    altOutfits: [
      { name: 'Oren Asli', top: '#f97316', pants: '#ea580c', shoes: '#fff7ed', badge: 'none' },
      { name: 'Kemeja', top: '#facc15', pants: '#c2410c', shoes: '#fef3c7', badge: 'bolt' },
    ],
    actor: {
      id: 'kucing-oren', revision: 1, rig: 'bang-block-v1', seed: 777, scale: 0.64, skin: '#F97316',
      hair: { color: '#EA580C', top: 'flat', fringe: 'none', tie: 'none' },
      face: { brows: 'thick', freckles: true, glasses: 'none' },
      outfit: { top: '#f97316', pants: '#ea580c', shoes: '#fff7ed', badge: 'none' },
    },
    history: [{ rev: 1, at: 'v3.2', note: 'Preset maskot Kucing Oren' }],
    builtin: true,
  },
];

function openLibDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('No IDB'));
    try {
      const req = indexedDB.open(LIB_DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(LIB_STORE)) req.result.createObjectStore(LIB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function readCustomChars() {
  try {
    const db = await openLibDB();
    const list = await new Promise((resolve, reject) => {
      const tx = db.transaction(LIB_STORE, 'readonly');
      const req = tx.objectStore(LIB_STORE).get(LIB_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (Array.isArray(list)) return list;
  } catch { /* fallback localStorage */ }
  try {
    const raw = localStorage.getItem(LIB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeCustomChars(list) {
  try {
    const db = await openLibDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(LIB_STORE, 'readwrite');
      tx.objectStore(LIB_STORE).put(list, LIB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    try {
      localStorage.setItem(LIB_KEY, JSON.stringify(list));
      return true;
    } catch {
      return false;
    }
  }
}

export async function loadLibrary() {
  const custom = await readCustomChars();
  return [...BUILTIN_CHARACTERS.map(c => structuredClone(c)), ...custom];
}

export async function saveCharacter(entry, note = 'Pembaruan desain') {
  const custom = await readCustomChars();
  const clean = structuredClone(entry);
  clean.builtin = false;
  clean.updatedAt = Date.now();
  if (!clean.uid || clean.uid.startsWith('builtin-')) {
    clean.uid = 'char-' + crypto.getRandomValues(new Uint32Array(2)).join('');
  }
  const idx = custom.findIndex(c => c.uid === clean.uid);
  const prevRev = idx >= 0 ? (custom[idx].actor?.revision || 1) : (clean.actor?.revision || 0);
  clean.actor.revision = idx >= 0 ? prevRev + 1 : Math.max(1, prevRev);
  const hist = Array.isArray(clean.history) ? clean.history.slice(-19) : [];
  hist.push({ rev: clean.actor.revision, at: nowIso(), note });
  clean.history = hist;
  if (idx >= 0) custom[idx] = clean;
  else custom.push(clean);
  if(!await writeCustomChars(custom))throw Error('Penyimpanan penuh atau diblokir. Ekspor berkas karakter.');
  return clean;
}

export async function deleteCharacter(uid) {
  const custom = await readCustomChars();
  const next = custom.filter(c => c.uid !== uid);
  if(!await writeCustomChars(next))throw Error('Perubahan perpustakaan gagal disimpan.');
  return next;
}

export function exportCharacterJson(entry) {
  const data = { format: 'rex-char-1', ...structuredClone(entry), builtin: false };
  return JSON.stringify(data, null, 2);
}

export function parseCharacterJson(raw) {
  const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!data || typeof data !== 'object' || !data.actor || !data.name) {
    throw new Error('Format berkas karakter tidak valid.');
  }
  profile(data.actor);
  dimensionsFor(data.rigSpec);
  validateWardrobe(data.wardrobe);
  if(!validVoice(data.voiceProfile?.voiceId??''))throw Error('Voice ID karakter tidak valid.');
  return {
    uid: 'char-' + crypto.getRandomValues(new Uint32Array(2)).join(''),
    name: String(data.name).slice(0, 40),
    tag: String(data.tag || 'Kustom').slice(0, 28),
    bio: String(data.bio || '').slice(0, 220),
    personality: String(data.personality || '').slice(0, 120),
    habitAction: data.habitAction || 'diam',
    defaultMood: data.defaultMood || 'ramah',
    voiceProfile: {
      voiceId: String(data.voiceProfile?.voiceId || '').trim(),
      tone: String(data.voiceProfile?.tone || 'Natural'),
      speed: Number.isFinite(data.voiceProfile?.speed) ? data.voiceProfile.speed : 1,
      style: String(data.voiceProfile?.style || 'Santai'),
      note: String(data.voiceProfile?.note || ''),
    },
    accessories: Array.isArray(data.accessories) ? data.accessories : [],
    accColor: /^#[0-9a-f]{6}$/i.test(data.accColor || '') ? data.accColor : '#ef4444',
    altOutfits: Array.isArray(data.altOutfits) ? data.altOutfits : [],
    actor: structuredClone(data.actor),
    ...(data.wardrobe?{wardrobe:structuredClone(data.wardrobe)}:{}),
    ...(data.rigSpec?{rigSpec:structuredClone(data.rigSpec)}:{}),
    history: Array.isArray(data.history) ? data.history : [{ rev: 1, at: nowIso(), note: 'Diimpor dari JSON' }],
    builtin: false,
  };
}

export function randomizeLook(base) {
  const skins = ['#F5D0B0', '#EAC19C', '#DA9262', '#C68642', '#A66E38', '#8D5524'];
  const hairs = ['#1F1B24', '#36212A', '#4B2A30', '#5C3A21', '#78350F', '#9A3412', '#334155'];
  const tops = ['messy', 'flat', 'spiky', 'curly', 'quiff', 'mohawk', 'bun'];
  const fringes = ['none', 'straight', 'side', 'spiky', 'curtain', 'swoop'];
  const ties = ['none', 'ponytail', 'pigtails', 'braid'];
  const brows = ['normal', 'thick', 'thin', 'flat'];
  const glasses = ['none', 'none', 'round', 'square'];
  const accs = [[], ['topi'], ['kupluk'], ['peci'], ['headphone'], ['syal'], ['tas'], ['kacamata-hitam'], ['pita']];
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const preset = pick(OUTFIT_PRESETS);
  const next = structuredClone(base);
  next.actor.seed = 1 + Math.floor(Math.random() * 9999);
  next.actor.skin = pick(skins);
  next.actor.hair = { color: pick(hairs), top: pick(tops), fringe: pick(fringes), tie: pick(ties) };
  next.actor.face = { brows: pick(brows), freckles: Math.random() < 0.3, glasses: pick(glasses) };
  next.actor.outfit = { top: preset.top, pants: preset.pants, shoes: preset.shoes, badge: preset.badge };
  next.accessories = pick(accs);
  next.accColor = pick(['#ef4444', '#38bdf8', '#f59e0b', '#10b981', '#a855f7', '#ec4899']);
  return next;
}

export function charToObject(entry, objId, x = 0, y = 0, z = 0, yaw = 0) {
  const actor = structuredClone(entry.actor);
  actor.id = objId;
  return {
    id: objId,
    ...(entry.wardrobe?{wardrobe:structuredClone(entry.wardrobe)}:{}),
    ...(entry.rigSpec?{rigSpec:structuredClone(entry.rigSpec)}:{}),
    name: String(entry.name).slice(0, 40),
    type: 'tokoh',
    visible: true,
    keys: [{ f: 0, x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), yaw, action: entry.habitAction || 'diam', mood: entry.defaultMood || 'ramah' }],
    actor,
    accessories: Array.isArray(entry.accessories) ? [...entry.accessories] : [],
    accColor: entry.accColor || '#ef4444',
    characterMeta: {
      libUid: entry.uid || null,
      tag: entry.tag || 'Karakter',
      bio: entry.bio || '',
      personality: entry.personality || '',
      habitAction: entry.habitAction || 'diam',
      defaultMood: entry.defaultMood || 'ramah',
      voiceProfile: structuredClone(entry.voiceProfile || { tone: 'Natural', speed: 1, style: 'Santai', note: '' }),
      altOutfits: structuredClone(entry.altOutfits || []),
      history: structuredClone(entry.history || []),
    },
  };
}
