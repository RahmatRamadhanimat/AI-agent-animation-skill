// Data identitas stabil. Pose, waktu dan emosi hidup di timeline terpisah.
const color = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const oneOf = (...options) => v => options.includes(v);
const schema = {
  id: v => typeof v === 'string' && /^[a-z][a-z0-9-]{0,62}$/.test(v),
  revision: v => Number.isSafeInteger(v) && v > 0,
  rig: oneOf('bang-block-v1'),
  seed: v => Number.isInteger(v) && v >= 1 && v <= 2147483647,
  scale: v => Number.isFinite(v) && v >= 0.25 && v <= 4,
  skin: color,
  hair: {
    color, top: oneOf('messy','flat','spiky','curly','quiff','mohawk','bun'),
    fringe: oneOf('none','straight','side','spiky','curtain','swoop'),
    tie: oneOf('none','ponytail','pigtails','braid')
  },
  face: {
    brows: oneOf('normal','thick','thin','flat','none'),
    freckles: v => typeof v === 'boolean',
    glasses: oneOf('none','round','square')
  },
  outfit: {top:color, pants:color, shoes:color, badge:oneOf('none','bolt')}
};

function read(value, rule, path) {
  if (typeof rule === 'function') {
    if (!rule(value)) throw new TypeError('Nilai tidak valid di ' + path);
    return value;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new TypeError('Objek diperlukan di ' + path);
  for (const key of Object.keys(value))
    if (!Object.hasOwn(rule,key)) throw new TypeError('Atribut asing di ' + path + '.' + key);
  const clean = {};
  for (const [key, field] of Object.entries(rule))
    clean[key] = read(value[key], field, path + '.' + key);
  return Object.freeze(clean);
}

export const profile = raw => read(raw, schema, 'profil');

// Terima createAvatarKit(engine) dan namespace dari codetex.js milik starter.
export function spawn(kit, ct, data) {
  const p = profile(data);
  const {top:color, pants:denim, shoes:shoe, badge} = p.outfit;
  const outfit = {
    front: ct.hoodieFront({color, badge, size:512, seed:p.seed}),
    back: ct.hoodieBack({color, size:512, seed:p.seed+1}),
    sleeve: ct.sleeve({color, w:256, h:512, seed:p.seed+2}),
    leg: ct.jeansSneakers({denim, shoe, stripe:color, w:256, h:512, seed:p.seed+3})
  };
  const rig = kit.buildAvatar(p.id, {
    skin:p.skin, hair:{...p.hair}, scale:p.scale, seed:p.seed, outfit,
    faces:ct.faceSheet({...p.face, cell:256})
  });
  rig.identity = p;
  return rig;
}
