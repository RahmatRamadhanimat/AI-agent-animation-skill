// Aksesori 3D prosedural untuk rig avatar bang-block-v1 (Z atas, depan -Y).
// S = 0.25m: kepala 0.3125 x 0.303 x 0.3125 (center z=0.156 di rig.neck),
// torso 0.50 x 0.25 x 0.50 (center z=0.25 di rig.hips).

export const ACCESSORIES = [
  { id: 'topi', label: 'Topi', slot: 'head', desc: 'Topi bisbol kasual' },
  { id: 'kupluk', label: 'Kupluk', slot: 'head', desc: 'Kupluk rajut hangat' },
  { id: 'peci', label: 'Peci', slot: 'head', desc: 'Peci hitam klasik' },
  { id: 'headphone', label: 'Headphone', slot: 'head', desc: 'Headphone studio' },
  { id: 'pita', label: 'Pita', slot: 'head', desc: 'Pita rambut samping' },
  { id: 'kacamata-hitam', label: 'Kacamata Hitam', slot: 'head', desc: 'Kacamata gelap gaya' },
  { id: 'kumis', label: 'Kumis', slot: 'head', desc: 'Kumis rapi karakter' },
  { id: 'syal', label: 'Syal', slot: 'torso', desc: 'Syal leher hangat' },
  { id: 'tas', label: 'Ransel', slot: 'torso', desc: 'Tas ransel di punggung' },
  { id: 'kucing', label: 'Set Kucing', slot: 'both', desc: 'Telinga, kumis tipis & ekor kucing' },
];

export const ACCESSORY_IDS = ACCESSORIES.map(a => a.id);

export const OUTFIT_PRESETS = [
  { id: 'senja', name: 'Senja', top: '#f25d29', pants: '#243450', shoes: '#fff0c1', badge: 'bolt' },
  { id: 'pandan', name: 'Pandan', top: '#008474', pants: '#423452', shoes: '#ffdaa1', badge: 'none' },
  { id: 'nila', name: 'Nila', top: '#5250a6', pants: '#212643', shoes: '#f3eef9', badge: 'bolt' },
  { id: 'sekolah', name: 'Sekolah', top: '#f8fafc', pants: '#991b1b', shoes: '#1f2937', badge: 'none' },
  { id: 'emak', name: 'Hangat', top: '#b91c1c', pants: '#581c87', shoes: '#fef3c7', badge: 'none' },
  { id: 'santai', name: 'Kasual', top: '#0ea5e9', pants: '#334155', shoes: '#f1f5f9', badge: 'none' },
  { id: 'oren', name: 'Kucing Oren', top: '#f97316', pants: '#ea580c', shoes: '#fff7ed', badge: 'none' },
  { id: 'malam', name: 'Gelap', top: '#1e293b', pants: '#0f172a', shoes: '#94a3b8', badge: 'bolt' },
];

function stdMat(T, color, roughness = 0.55, metalness = 0.05) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}

function addMesh(T, parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function clearAccessories(rig) {
  for (const node of [rig.neck, rig.hips]) {
    if (!node) continue;
    const old = node.children.filter(c => c.userData?.rexAcc);
    for (const grp of old) {
      grp.traverse(n => {
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          for (const m of [n.material].flat()) m.dispose();
        }
      });
      grp.removeFromParent();
    }
  }
}

export function attachAccessories(T, rig, list = [], accColor = '#ef4444', actor = null) {
  clearAccessories(rig);
  if (!Array.isArray(list) || !list.length) return;

  const head = new T.Group();
  head.userData = { rexAcc: true };
  const body = new T.Group();
  body.userData = { rexAcc: true };
  const add = (parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => addMesh(T, parent, geo, mat, x, y, z, rx, ry, rz);

  const primary = accColor || '#ef4444';
  const dark = '#1e202b';
  const skin = actor?.skin || '#f4c7a1';
  const hair = actor?.hair?.color || '#36212a';

  for (const id of list) {
    if (id === 'topi') {
      const m = stdMat(T, primary, 0.6);
      const brim = stdMat(T, '#1f2433', 0.55);
      // Kubah topi menutupi rambut dengan rapi
      add(head, new T.BoxGeometry(0.405, 0.395, 0.165), m, 0, -0.005, 0.33);
      // Lidah topi menghadap depan (-Y)
      add(head, new T.BoxGeometry(0.36, 0.21, 0.03), brim, 0, -0.245, 0.265, 0.14, 0, 0);
      // Kancing atas
      add(head, new T.CylinderGeometry(0.03, 0.03, 0.025, 10), brim, 0, 0, 0.42, Math.PI / 2, 0, 0);
    } else if (id === 'kupluk') {
      const m = stdMat(T, primary, 0.85);
      const rim = stdMat(T, primary, 0.9);
      add(head, new T.BoxGeometry(0.41, 0.40, 0.175), m, 0, 0, 0.335);
      add(head, new T.BoxGeometry(0.425, 0.415, 0.08), rim, 0, 0, 0.275);
      add(head, new T.SphereGeometry(0.06, 12, 10), rim, 0, 0, 0.445);
    } else if (id === 'peci') {
      const m = stdMat(T, '#18181f', 0.82);
      add(head, new T.BoxGeometry(0.39, 0.38, 0.16), m, 0, 0, 0.335);
      add(head, new T.BoxGeometry(0.40, 0.39, 0.028), stdMat(T, '#333645', 0.6), 0, 0, 0.262);
    } else if (id === 'headphone') {
      const band = stdMat(T, '#242736', 0.38, 0.3);
      const cup = stdMat(T, primary, 0.35, 0.2);
      const pad = stdMat(T, '#14151d', 0.8);
      // Pita atas melingkari kepala
      add(head, new T.BoxGeometry(0.395, 0.068, 0.036), band, 0, 0, 0.365);
      add(head, new T.BoxGeometry(0.034, 0.068, 0.22), band, 0.188, 0, 0.26);
      add(head, new T.BoxGeometry(0.034, 0.068, 0.22), band, -0.188, 0, 0.26);
      // Earcup kiri & kanan
      for (const sx of [-1, 1]) {
        add(head, new T.CylinderGeometry(0.088, 0.088, 0.065, 16), cup, sx * 0.205, 0, 0.155, 0, 0, Math.PI / 2);
        add(head, new T.CylinderGeometry(0.072, 0.072, 0.025, 14), pad, sx * 0.172, 0, 0.155, 0, 0, Math.PI / 2);
      }
    } else if (id === 'pita') {
      const m = stdMat(T, primary, 0.5);
      add(head, new T.BoxGeometry(0.11, 0.045, 0.07), m, 0.14, -0.05, 0.34, 0, 0.25, -0.35);
      add(head, new T.BoxGeometry(0.11, 0.045, 0.07), m, 0.21, -0.01, 0.31, 0, -0.25, 0.35);
      add(head, new T.SphereGeometry(0.028, 10, 8), stdMat(T, '#fde047', 0.4), 0.175, -0.03, 0.325);
    } else if (id === 'kacamata-hitam') {
      const lens = stdMat(T, '#0f121a', 0.12, 0.75);
      const frame = stdMat(T, primary, 0.35, 0.2);
      // Frame depan
      add(head, new T.BoxGeometry(0.115, 0.026, 0.072), lens, -0.068, -0.168, 0.165);
      add(head, new T.BoxGeometry(0.115, 0.026, 0.072), lens, 0.068, -0.168, 0.165);
      add(head, new T.BoxGeometry(0.278, 0.022, 0.02), frame, 0, -0.171, 0.205);
      // Gagang samping
      add(head, new T.BoxGeometry(0.016, 0.18, 0.018), frame, -0.162, -0.08, 0.18);
      add(head, new T.BoxGeometry(0.016, 0.18, 0.018), frame, 0.162, -0.08, 0.18);
    } else if (id === 'kumis') {
      const m = stdMat(T, hair, 0.75);
      add(head, new T.BoxGeometry(0.12, 0.026, 0.032), m, 0, -0.162, 0.105);
      add(head, new T.BoxGeometry(0.04, 0.022, 0.028), m, -0.068, -0.158, 0.095, 0, 0, 0.35);
      add(head, new T.BoxGeometry(0.04, 0.022, 0.028), m, 0.068, -0.158, 0.095, 0, 0, -0.35);
    } else if (id === 'syal') {
      const m = stdMat(T, primary, 0.85);
      const stripe = stdMat(T, '#fff3c4', 0.85);
      add(body, new T.BoxGeometry(0.54, 0.30, 0.085), m, 0, 0, 0.495);
      add(body, new T.BoxGeometry(0.105, 0.048, 0.26), m, 0.11, -0.145, 0.36, 0.08, 0, -0.08);
      add(body, new T.BoxGeometry(0.108, 0.052, 0.035), stripe, 0.11, -0.15, 0.275, 0.08, 0, -0.08);
    } else if (id === 'tas') {
      const m = stdMat(T, primary, 0.72);
      const pocket = stdMat(T, '#242736', 0.65);
      // Badan ransel di punggung (+Y)
      add(body, new T.BoxGeometry(0.42, 0.18, 0.40), m, 0, 0.205, 0.28);
      add(body, new T.BoxGeometry(0.32, 0.07, 0.18), pocket, 0, 0.30, 0.20);
      // Tali bahu
      add(body, new T.BoxGeometry(0.065, 0.28, 0.04), pocket, -0.145, 0.01, 0.495);
      add(body, new T.BoxGeometry(0.065, 0.28, 0.04), pocket, 0.145, 0.01, 0.495);
    } else if (id === 'kucing') {
      const fur = stdMat(T, skin || '#f97316', 0.7);
      const inner = stdMat(T, '#fda4af', 0.75);
      const darkTip = stdMat(T, '#7c2d12', 0.8);
      const whisker = stdMat(T, '#fff7ed', 0.5);
      // Sepasang telinga kucing
      for (const sx of [-1, 1]) {
        add(head, new T.ConeGeometry(0.075, 0.16, 4), fur, sx * 0.11, -0.01, 0.355, Math.PI / 2, 0, -sx * 0.26);
        add(head, new T.ConeGeometry(0.042, 0.10, 4), inner, sx * 0.106, -0.032, 0.345, Math.PI / 2, 0, -sx * 0.26);
      }
      // Kumis tipis di kiri & kanan pipi
      for (const sx of [-1, 1]) {
        add(head, new T.BoxGeometry(0.11, 0.012, 0.01), whisker, sx * 0.18, -0.155, 0.125, 0, 0, sx * 0.14);
        add(head, new T.BoxGeometry(0.11, 0.012, 0.01), whisker, sx * 0.18, -0.155, 0.095, 0, 0, -sx * 0.12);
      }
      // Ekor kucing melengkung di punggung bawah (+Y)
      add(body, new T.CylinderGeometry(0.036, 0.044, 0.26, 8), fur, 0, 0.19, 0.11, -0.85, 0, 0);
      add(body, new T.CylinderGeometry(0.032, 0.036, 0.24, 8), fur, 0, 0.32, 0.29, -0.25, 0, 0);
      add(body, new T.SphereGeometry(0.038, 10, 8), darkTip, 0, 0.355, 0.415);
    }
  }

  // Bersihkan helper __T sebelum masuk graph scene (tetap aman di userData)
  if (head.children.length) rig.neck.add(head);
  if (body.children.length) rig.hips.add(body);
}
