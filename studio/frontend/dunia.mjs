// World Builder v3.4: lingkungan 3D, properti ekstra, dan template tata dunia siap pakai.
// Seluruh geometri memakai ruang set meter (Z ke atas, depan -Y).

export const WORLD_SETS = [
  'Kedai Sore',
  'Gang Melati',
  'Jalan Raya',
  'Taman Kota',
  'Kamar Kos',
  'Lapangan',
  'Kosong',
];

export const EXTRA_PROPS = [
  { id: 'sandal', label: 'Sandal Jepit', group: 'properti' },
  { id: 'gerobak', label: 'Gerobak PKL', group: 'kendaraan' },
  { id: 'kursi-plastik', label: 'Kursi Plastik', group: 'perabot' },
  { id: 'pagar', label: 'Pagar', group: 'bangunan' },
  { id: 'tiang', label: 'Tiang Listrik', group: 'lingkungan' },
  { id: 'tempat-sampah', label: 'Tempat Sampah', group: 'lingkungan' },
  { id: 'kasur', label: 'Kasur Kos', group: 'perabot' },
  { id: 'tv', label: 'TV & Meja', group: 'perabot' },
  { id: 'jendela', label: 'Jendela', group: 'bangunan' },
  { id: 'pintu', label: 'Pintu', group: 'bangunan' },
];

export const EXTRA_PROP_IDS = EXTRA_PROPS.map(p => p.id);

// Hanya tampilkan kontrol cat untuk material yang memang bisa diganti.
export const PAINT_DEFAULTS = Object.freeze({
  warung:'#087770', kos:'#efab55', angkot:'#089d86', skuter:'#df422c',
  sandal:'#0284c7', gerobak:'#0ea5e9', 'kursi-plastik':'#2563eb',
  pagar:'#78350f', tiang:'#64748b', 'tempat-sampah':'#16a34a',
  kasur:'#3b82f6', tv:'#1e293b', jendela:'#92400e', pintu:'#9a3412',
});

export const WORLD_TEMPLATES = [
  {
    id: 'warung-bagas',
    name: 'Warung & Sandal',
    set: 'Gang Melati',
    look: 'Sore',
    desc: 'Warung Sari, meja, sandal jepit, skuter & pohon.',
    items: [
      { type: 'warung', name: 'Warung Sari', x: -0.2, y: 3.1, z: 0, yaw: 0, paint: '#0f766e' },
      { type: 'meja', name: 'Meja Warung', x: -0.6, y: 1.0, z: 0, yaw: 0 },
      { type: 'kursi-plastik', name: 'Kursi Biru', x: -1.79, y: 1.0, z: 0, yaw: 90, paint: '#2563eb' },
      { type: 'kursi-plastik', name: 'Kursi Merah', x: 0.57, y: 1.0, z: 0, yaw: -90, paint: '#dc2626' },
      { type: 'sandal', name: 'Sandal Jepit', x: 0.15, y: -0.35, z: 0, yaw: 28, paint: '#0284c7' },
      { type: 'skuter', name: 'Skuter', x: 2.85, y: 1.5, z: 0, yaw: -35, paint: '#ef4444' },
      { type: 'tempat-sampah', name: 'Tong Sampah', x: 2.3, y: 2.6, z: 0, yaw: 0, paint: '#16a34a' },
    ],
  },
  {
    id: 'gang-sore',
    name: 'Gang Sore',
    set: 'Jalan Raya',
    look: 'Sore',
    desc: 'Kos Melati, Warung, angkot, gerobak & lampu.',
    items: [
      { type: 'kos', name: 'Kos Melati', x: -2.6, y: 3.8, z: 0, yaw: 0, paint: '#f59e0b' },
      { type: 'warung', name: 'Warung Ujung', x: 2.5, y: 3.9, z: 0, yaw: 0, paint: '#0d9488' },
      { type: 'angkot', name: 'Angkot Biru', x: 3.95, y: -0.45, z: 0, yaw: -12, paint: '#0284c7' },
      { type: 'gerobak', name: 'Gerobak Bakso', x: -1.9, y: 1.4, z: 0, yaw: 12, paint: '#dc2626' },
      { type: 'tiang', name: 'Tiang Listrik', x: -0.48, y: 2.45, z: 0, yaw: 0 },
      { type: 'pagar', name: 'Pagar Gang', x: -5.1, y: 2.9, z: 0, yaw: 0, paint: '#78350f' },
    ],
  },
  {
    id: 'taman-santai',
    name: 'Taman Santai',
    set: 'Taman Kota',
    look: 'Cerah',
    desc: 'Bangku taman, pohon, pot bunga & tong sampah.',
    items: [
      { type: 'bangku', name: 'Bangku Kiri', x: -1.4, y: 1.4, z: 0, yaw: 10 },
      { type: 'bangku', name: 'Bangku Kanan', x: 1.5, y: 1.4, z: 0, yaw: -10 },
      { type: 'pot', name: 'Pot Tengah', x: 0, y: 2.1, z: 0, yaw: 0 },
      { type: 'tempat-sampah', name: 'Tong Taman', x: 2.6, y: 1.8, z: 0, yaw: 0, paint: '#15803d' },
      { type: 'lampu', name: 'Lampu Taman', x: -2.6, y: 2.1, z: 0, yaw: 0 },
    ],
  },
  {
    id: 'kamar-kos',
    name: 'Kamar Kos',
    set: 'Kamar Kos',
    look: 'Malam',
    desc: 'Kasur, TV, rak buku, meja belajar & sandal.',
    items: [
      { type: 'kasur', name: 'Kasur Kos', x: -1.55, y: 1.65, z: 0, yaw: 0, paint: '#3b82f6' },
      { type: 'meja', name: 'Meja Belajar', x: 1.45, y: 1.85, z: 0, yaw: 0 },
      { type: 'tv', name: 'TV Kamar', x: 0.05, y: 2.1, z: 0, yaw: 0, paint: '#1e293b' },
      { type: 'rak', name: 'Rak Buku', x: 2.85, y: 1.38, z: 0, yaw: -90 },
      { type: 'sandal', name: 'Sandal Kamar', x: -0.65, y: 0.55, z: 0, yaw: -18, paint: '#e11d48' },
    ],
  },
];

function box(T, grp, color, x, y, z, w, d, h, rx = 0, ry = 0, rz = 0, rough = 0.72) {
  const m = new T.Mesh(
    new T.BoxGeometry(w, d, h),
    new T.MeshStandardMaterial({ color, roughness: rough })
  );
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

function cyl(T, grp, color, x, y, z, r, h, ax = 'z', seg = 14) {
  const m = new T.Mesh(
    new T.CylinderGeometry(r, r, h, seg),
    new T.MeshStandardMaterial({ color, roughness: 0.65 })
  );
  m.position.set(x, y, z);
  if (ax === 'z') m.rotation.x = Math.PI / 2;
  if (ax === 'x') m.rotation.z = Math.PI / 2;
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

export function buildExtraProp(T, type, paint) {
  const grp = new T.Group();
  const c = paint ?? PAINT_DEFAULTS[type];

  switch (type) {
    case 'sandal': {
      // Sepasang sandal jepit klasik — satu agak miring siap buat tersandung!
      const strap = '#f8fafc';
      for (const [ox, oy, oz, rz] of [[-0.08, 0, 0, 0.08], [0.14, 0.1, 0, -0.32]]) {
        const s = new T.Group();
        s.position.set(ox, oy, oz);
        s.rotation.z = rz;
        box(T, s, c, 0, 0, 0.018, 0.115, 0.27, 0.036, 0, 0, 0, 0.85);
        box(T, s, '#e2e8f0', 0, 0, 0.036, 0.108, 0.26, 0.008, 0, 0, 0, 0.9);
        // Tali jepit Y
        box(T, s, strap, -0.025, -0.02, 0.055, 0.018, 0.11, 0.018, 0.22, 0, -0.32);
        box(T, s, strap, 0.025, -0.02, 0.055, 0.018, 0.11, 0.018, 0.22, 0, 0.32);
        grp.add(s);
      }
      break;
    }
    case 'gerobak': {
      const wood = '#a16207';
      box(T, grp, wood, 0, 0, 0.72, 1.38, 0.74, 0.56);
      box(T, grp, c, 0, -0.36, 0.72, 1.4, 0.06, 0.54);
      box(T, grp, '#e0f2fe', 0, 0, 1.24, 1.32, 0.68, 0.48, 0, 0, 0, 0.2);
      // Rangka & atap kanopi
      for (const sx of [-0.66, 0.66]) {
        for (const sy of [-0.34, 0.34]) {
          box(T, grp, '#334155', sx, sy, 1.28, 0.05, 0.05, 1.04);
        }
      }
      box(T, grp, '#ef4444', 0, 0, 1.84, 1.62, 0.96, 0.09);
      box(T, grp, '#fef3c7', 0, -0.46, 1.76, 1.62, 0.06, 0.12);
      // Pegangan dorong
      box(T, grp, '#475569', 0.86, 0, 0.88, 0.38, 0.52, 0.045);
      // Roda
      for (const sx of [-0.48, 0.48]) {
        cyl(T, grp, '#1e293b', sx, 0.39, 0.24, 0.24, 0.08, 'y', 18);
        cyl(T, grp, '#1e293b', sx, -0.39, 0.24, 0.24, 0.08, 'y', 18);
        cyl(T, grp, '#cbd5e1', sx, 0.39, 0.24, 0.12, 0.1, 'y', 12);
        cyl(T, grp, '#cbd5e1', sx, -0.39, 0.24, 0.12, 0.1, 'y', 12);
      }
      break;
    }
    case 'kursi-plastik': {
      // 4 kaki
      for (const sx of [-0.19, 0.19]) {
        for (const sy of [-0.19, 0.19]) {
          box(T, grp, c, sx, sy, 0.22, 0.05, 0.05, 0.44);
        }
      }
      // Dudukan
      box(T, grp, c, 0, 0, 0.45, 0.46, 0.46, 0.055);
      // Sandaran
      box(T, grp, c, 0, 0.205, 0.72, 0.45, 0.05, 0.50);
      break;
    }
    case 'pagar': {
      box(T, grp, '#64748b', -0.95, 0, 0.52, 0.14, 0.14, 1.04);
      box(T, grp, '#64748b', 0.95, 0, 0.52, 0.14, 0.14, 1.04);
      box(T, grp, c, 0, 0, 0.32, 1.88, 0.07, 0.09);
      box(T, grp, c, 0, 0, 0.78, 1.88, 0.07, 0.09);
      for (let i = -4; i <= 4; i++) {
        box(T, grp, c, i * 0.19, 0, 0.52, 0.08, 0.045, 0.88);
      }
      break;
    }
    case 'tiang': {
      cyl(T, grp, c, 0, 0, 2.2, 0.09, 4.4, 'z', 10);
      box(T, grp, '#334155', 0, 0, 3.85, 1.35, 0.08, 0.09);
      box(T, grp, '#475569', 0, -0.32, 3.45, 0.12, 0.68, 0.07);
      const lamp = new T.Mesh(
        new T.BoxGeometry(0.28, 0.24, 0.08),
        new T.MeshBasicMaterial({ color: '#fef08a' })
      );
      lamp.position.set(0, -0.58, 3.38);
      grp.add(lamp);
      break;
    }
    case 'tempat-sampah': {
      cyl(T, grp, c, 0, 0, 0.34, 0.24, 0.68, 'z', 14);
      cyl(T, grp, '#1e293b', 0, 0, 0.70, 0.265, 0.08, 'z', 14);
      box(T, grp, '#475569', 0, 0, 0.77, 0.16, 0.05, 0.06);
      break;
    }
    case 'kasur': {
      // Rangka kayu
      box(T, grp, '#78350f', 0, 0, 0.16, 1.32, 2.08, 0.32);
      // Headboard
      box(T, grp, '#5c2d0e', 0, 1.0, 0.52, 1.34, 0.09, 0.78);
      // Kasur putih
      box(T, grp, '#f8fafc', 0, 0, 0.39, 1.24, 1.96, 0.18);
      // Selimut
      box(T, grp, c, 0, -0.26, 0.44, 1.26, 1.28, 0.14);
      // Bantal
      box(T, grp, '#fef3c7', -0.28, 0.68, 0.54, 0.48, 0.34, 0.14);
      box(T, grp, '#fef3c7', 0.28, 0.68, 0.54, 0.48, 0.34, 0.14);
      break;
    }
    case 'tv': {
      // Rak meja TV
      box(T, grp, '#78350f', 0, 0, 0.26, 1.24, 0.46, 0.52);
      box(T, grp, '#451a03', 0, -0.21, 0.24, 1.06, 0.05, 0.36);
      // Layar TV
      box(T, grp, c, 0, 0, 0.88, 1.06, 0.08, 0.62);
      box(T, grp, '#0ea5e9', 0, -0.044, 0.88, 0.96, 0.01, 0.52, 0, 0, 0, 0.15);
      box(T, grp, c, 0, 0, 0.54, 0.24, 0.20, 0.05);
      break;
    }
    case 'jendela': {
      box(T, grp, c, 0, 0, 1.35, 1.45, 0.12, 1.15);
      box(T, grp, '#7dd3fc', 0, -0.03, 1.35, 1.25, 0.08, 0.95, 0, 0, 0, 0.18);
      box(T, grp, '#f8fafc', 0, -0.05, 1.35, 0.06, 0.09, 0.96);
      box(T, grp, '#f8fafc', 0, -0.05, 1.35, 1.26, 0.09, 0.06);
      break;
    }
    case 'pintu': {
      box(T, grp, '#451a03', 0, 0, 1.08, 1.12, 0.16, 2.16);
      box(T, grp, c, 0, -0.03, 1.04, 0.94, 0.12, 2.02);
      cyl(T, grp, '#facc15', 0.34, -0.10, 0.98, 0.045, 0.08, 'y', 10);
      break;
    }
    default:
      box(T, grp, '#94a3b8', 0, 0, 0.25, 0.5, 0.5, 0.5);
  }
  return grp;
}

export function buildWorldSet(T, env, name, kedaiFn, modelsFn) {
  if (name === 'Kedai Sore') {
    kedaiFn(env);
    return;
  }
  if (name === 'Gang Melati') {
    // Aspal jalan & trotoar
    box(T, env, '#374151', 0, 0, -0.05, 48, 38, 0.1, 0, 0, 0, 0.92);
    // Trotoar depan bangunan
    box(T, env, '#d6d3d1', 0, 3.8, 0.06, 28, 5.2, 0.12, 0, 0, 0, 0.88);
    // Garis marka putus-putus
    for (let x = -10; x <= 10; x += 2.2) {
      box(T, env, '#fef08a', x, -0.9, 0.005, 1.1, 0.12, 0.01);
    }
    // Pagar & pohon latar
    for (const x of [-6.8, 6.8]) {
      const tr = modelsFn(T, 'pohon');
      tr.position.set(x, 4.4, 0.12);
      env.add(tr);
    }
    for (const x of [-4.5, 4.5]) {
      const lp = modelsFn(T, 'lampu');
      lp.position.set(x, 1.5, 0.12);
      env.add(lp);
    }
    return;
  }
  if (name === 'Jalan Raya') {
    box(T, env, '#272c38', 0, 0, -0.05, 56, 38, 0.1, 0, 0, 0, 0.94);
    box(T, env, '#cbd5e1', 0, 5.2, 0.08, 48, 5.8, 0.16, 0, 0, 0, 0.86);
    box(T, env, '#cbd5e1', 0, -5.2, 0.08, 48, 4.2, 0.16, 0, 0, 0, 0.86);
    // Garis tengah kuning ganda
    box(T, env, '#facc15', 0, -0.16, 0.006, 48, 0.1, 0.01);
    box(T, env, '#facc15', 0, 0.16, 0.006, 48, 0.1, 0.01);
    // Lampu jalan & pohon tepi
    for (let x = -12; x <= 12; x += 6) {
      const lp = modelsFn(T, 'lampu');
      lp.position.set(x, 2.7, 0.16);
      env.add(lp);
      const tr = modelsFn(T, 'pohon');
      tr.position.set(x + 3, 6.2, 0.16);
      env.add(tr);
    }
    return;
  }
  if (name === 'Taman Kota') {
    box(T, env, '#3f9c68', 0, 0, -0.05, 48, 38, 0.1, 0, 0, 0, 0.95);
    // Jalur batu pejalan kaki
    box(T, env, '#d6c7a9', 0, 0.2, 0.005, 36, 2.2, 0.02, 0, 0, 0, 0.9);
    // Pohon rindang melingkar di latar
    for (const [x, y] of [[-7.2, 4.2], [-4.2, 5.1], [-1.0, 5.6], [2.4, 5.0], [5.8, 4.1], [8.0, 3.6]]) {
      const tr = modelsFn(T, 'pohon');
      tr.position.set(x, y, 0);
      env.add(tr);
    }
    return;
  }
  if (name === 'Kamar Kos') {
    // Lantai keramik hangat
    box(T, env, '#d4b48f', 0, 0, -0.05, 10, 8, 0.1, 0, 0, 0, 0.65);
    // Dinding belakang & samping
    box(T, env, '#e8dcc8', 0, 2.6, 1.85, 8.2, 0.18, 3.7, 0, 0, 0, 0.85);
    box(T, env, '#dfd0b8', -4.0, 0.1, 1.85, 0.18, 5.2, 3.7, 0, 0, 0, 0.85);
    box(T, env, '#dfd0b8', 4.0, 0.1, 1.85, 0.18, 5.2, 3.7, 0, 0, 0, 0.85);
    // Lis lantai & jendela
    box(T, env, '#78350f', 0, 2.5, 0.1, 8.2, 0.06, 0.2);
    const win = buildExtraProp(T, 'jendela');
    win.position.set(-0.2, 2.49, 0.55);
    env.add(win);
    const door = buildExtraProp(T, 'pintu');
    door.position.set(2.9, 2.49, 0);
    env.add(door);
    return;
  }
  // Lapangan atau Kosong (bawaan v3.0)
  box(T, env, name === 'Lapangan' ? '#51a89a' : '#a3a8ba', 0, 0, -0.05, 48, 38, 0.1, 0, 0, 0, 0.9);
  if (name === 'Lapangan') {
    for (const x of [-7, -4, 3, 6]) {
      const tree = modelsFn(T, 'pohon');
      tree.position.set(x, 3.7, 0);
      env.add(tree);
    }
    for (const y of [-3, 2]) {
      const stripe = new T.Mesh(new T.BoxGeometry(13, 0.06, 0.004), new T.MeshBasicMaterial({ color: '#fbf5cb' }));
      stripe.position.y = y;
      env.add(stripe);
    }
  }
}
