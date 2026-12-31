// Penyimpanan lokal luring untuk autosave, pemulihan proyek, dan preferensi editor.
const DB_NAME = 'rex-studio-db';
const DB_VERSION = 1;
const STORE = 'snapshots';
const KEY_AUTO = 'autosave-latest';
const PREF_KEY = 'rex-studio-prefs-v31';

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Gagal membuka penyimpanan lokal'));
    } catch (e) {
      reject(e);
    }
  });
  return dbPromise;
}

export async function saveAutosave(project) {
  const payload = {
    savedAt: Date.now(),
    title: project.title,
    frames: project.frames,
    aspect: project.aspect || '16:9',
    project: JSON.stringify(project),
  };
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(payload, KEY_AUTO);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return payload.savedAt;
  } catch {
    // Cadangan untuk konteks tanpa IndexedDB (khusus proyek kecil <= 3.5 MB)
    try {
      if (payload.project.length < 3500000) {
        localStorage.setItem(KEY_AUTO, JSON.stringify(payload));
        return payload.savedAt;
      }
    } catch { /* abaikan bila kuota penuh */ }
    return null;
  }
}

export async function loadAutosave() {
  try {
    const db = await openDB();
    const rec = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(KEY_AUTO);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (rec && typeof rec.project === 'string') return rec;
  } catch { /* coba fallback localStorage */ }
  try {
    const raw = localStorage.getItem(KEY_AUTO);
    if (!raw) return null;
    const rec = JSON.parse(raw);
    return rec && typeof rec.project === 'string' ? rec : null;
  } catch {
    return null;
  }
}

export async function clearAutosave() {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(KEY_AUTO);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch { /* abaikan */ }
  try {
    localStorage.removeItem(KEY_AUTO);
  } catch { /* abaikan */ }
}

const DEFAULT_PREFS = {
  quality: 'high',
  grid: false,
  snap: true,
  guides: false,
};

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      quality: ['low', 'medium', 'high'].includes(parsed.quality) ? parsed.quality : 'high',
      grid: Boolean(parsed.grid),
      snap: parsed.snap !== false,
      guides: Boolean(parsed.guides),
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({ ...DEFAULT_PREFS, ...prefs }));
  } catch { /* abaikan bila penyimpanan diblokir */ }
}

export function formatTimeAgo(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}
