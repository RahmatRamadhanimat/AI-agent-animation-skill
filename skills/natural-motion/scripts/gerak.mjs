// Semua waktu dalam detik absolut. Dunia Z ke atas, depan lokal -Y, sudut radian.
const mix = (a,b,t) => a+(b-a)*t;
const rad = Math.PI;
const clamp = x => Math.min(1,Math.max(0,x));
export function ease(t,a,b) {
  if (![t,a,b].every(Number.isFinite) || b <= a) throw new RangeError('Rentang waktu tidak valid');
  const x = clamp((t-a)/(b-a));
  return x*x*(3-2*x);
}
const xy = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);

// Satu interval langkah menggerakkan satu kaki. Titik pijak kaki lain tetap di dunia.
// Langkah awal dan akhir setengah panjang agar kedua kaki sejajar saat berhenti.
export function travel(t,{from,to,start,end,scale=1,run=false,steps}={}) {
  if (!xy(from) || !xy(to) || !Number.isFinite(scale) || scale <= 0)
    throw new TypeError('Periksa koordinat dan skala');
  const dx = to[0]-from[0], dy = to[1]-from[1], d = Math.hypot(dx,dy);
  if (d < 1e-6) throw new RangeError('Gunakan pose diam bila posisi tidak berubah');
  const count = steps ?? Math.max(2,Math.ceil(d/((run ? 0.36 : 0.26)*scale))+1);
  if (!Number.isInteger(count) || count < 2 || d/(count-1) > .42*scale)
    throw new RangeError('Jumlah langkah kurang untuk jarak ini');
  ease(t,start,end);
  const cycles = clamp((t-start)/(end-start))*count;
  const i = Math.min(count-1,Math.floor(cycles)), u = cycles-i;
  const stride = d/(count-1);
  const support = i*stride;
  const swing = mix(Math.max(0,i-1), Math.min(count-1,i+1), ease(u,0,1))*stride;
  const rise = Math.sin(rad*u)**2;
  const flight = run ? .045*rise : 0;
  // Tubuh terus bergerak melewati pergantian kaki. Hanya awal dan akhir yang melambat.
  const pos = i===0 ? .5*u*u*stride : i===count-1 ? d-.5*(1-u)**2*stride :
    (i-.5+u)*stride;
  const moving = (i % 2 === 0) ? 'L' : 'R';
  const foot = side => {
    const along = side===moving ? swing : support;
    return {along, angle: -Math.asin((along-pos)/(.5*scale)),
      lift: flight + (side===moving ? (run ? .114 : .065)*rise : 0)};
  };
  const L = foot('L'), R = foot('R');
  return {at:[from[0]+dx*pos/d,from[1]+dy*pos/d],yaw:Math.atan2(dx,-dy),
    L,R,flight,lean:(run ? -.16 : -.04)*ease(cycles,0,1)*ease(count-cycles,0,1)};
}

// Leher berbelok sebelum badan, dengan lintasan terpendek di sekitar ±π.
export function turn(t,from,to,start,duration=.55) {
  if (![from,to,duration].every(Number.isFinite) || duration <= 0) throw new RangeError('Sudut atau durasi tidak valid');
  const delta = Math.atan2(Math.sin(to-from), Math.cos(to-from));
  const body = delta * ease(t,start+.22*duration,start+duration);
  const gaze = delta * ease(t,start,start+.65*duration);
  return {yaw:from+body, head:Math.max(-.84,Math.min(.84,gaze-body))};
}

export function idle(at,yaw=0) {
  if (!xy(at) || !Number.isFinite(yaw)) throw new TypeError('Posisi diam tidak valid');
  return {at:[...at],yaw,L:{angle:0,lift:0},R:{angle:0,lift:0},flight:0,lean:0};
}

// Gelombang bertahap dengan antisipasi, tahan, dan peredaan.
export function wave(t,start,duration=1.5) {
  ease(t,start,start+duration);
  const u=clamp((t-start)/duration);
  const weight=ease(u,.08,.34)*(1-ease(u,.72,1));
  const anticipation=ease(u,0,.08)*(1-ease(u,.08,.32));
  return {forward:-.25*weight+.14*anticipation,
    outward:weight*(2.23+.24*Math.sin(9*rad*u))};
}

// Adaptor rig Bang. Setiap properti yang ditulis selalu dipulihkan untuk seek mundur.
export function pose(rig,t,state,{head=0,nod=0,waveL,waveR,seat=0,breath=1}={}) {
  if (![t,head,nod,seat,breath].every(Number.isFinite) || seat<0) throw new RangeError('Pose tidak valid');
  const phase=t*3.3+(rig.identity?.seed ?? 0);
  const chest=.006*breath*Math.sin(phase);
  const base=seat>0 ? .125+seat/rig.scale : .5;
  rig.root.position.set(...state.at,0);
  rig.root.rotation.set(0,0,state.yaw);
  rig.hips.position.set(0,0,base+state.flight+chest);
  rig.hips.rotation.set(state.lean,0,0);
  rig.neck.rotation.set(nod+.012*Math.sin(phase-.3)*breath,0,head);
  // Koreksi pivot kaki satu blok agar tepi bawah sepatu menyentuh tanah.
  for (const [side,sign,w] of [['L',1,waveL],['R',-1,waveR]]) {
    const foot=state[side], lp=rig['leg_'+side], arm=rig['arm_'+side];
    const a=seat>0 ? -Math.PI/2 : foot.angle;
    const bottom=.5*Math.cos(a)+.125*Math.abs(Math.sin(a));
    const delta=bottom+(seat>0 ? seat/rig.scale : foot.lift)-rig.hips.position.z;
    lp.position.set(sign*.125,Math.sin(state.lean)*delta,Math.cos(state.lean)*delta);
    lp.rotation.set(a-state.lean,0,0);
    arm.rotation.set((seat>0 ? -.42 : -.91*foot.angle)+(w?.forward ?? 0),
      -sign*(.065+(w?.outward ?? 0)),0);
  }
  rig.motion?.apply(state,seat);
}

// Ikat properti Three.js ke tangan hanya di antara dua waktu kontak.
// poseAt(t) mengatur rig tanpa memanggil pengikat ini. Induk properti harus tetap.
export function carry(prop,hand,pickup,release,poseAt) {
  if (!prop.parent || ![pickup,release].every(Number.isFinite) || pickup < 0 ||
      release <= pickup || typeof poseAt !== 'function')
    throw new RangeError('Periksa induk dan waktu pengangkatan');
  const parent=prop.parent;
  if (prop.matrixAutoUpdate) prop.updateMatrix();
  const rest=prop.matrix.clone();
  poseAt(pickup);
  prop.updateWorldMatrix(true,false);
  hand.updateWorldMatrix(true,false);
  const grip=hand.matrixWorld.clone().invert().multiply(prop.matrixWorld);
  const inParent=()=>{
    hand.updateWorldMatrix(true,false);
    parent.updateWorldMatrix(true,false);
    return parent.matrixWorld.clone().invert().multiply(hand.matrixWorld).multiply(grip);
  };
  poseAt(release);
  const drop=inParent();
  prop.matrixAutoUpdate=false;
  const sample=t=>{
    if (!Number.isFinite(t) || prop.parent!==parent) throw new RangeError('Waktu atau induk berubah');
    prop.matrix.copy(t<pickup ? rest : t>=release ? drop : inParent());
    prop.matrix.decompose(prop.position,prop.quaternion,prop.scale);
    prop.matrixWorldNeedsUpdate=true;
  };
  poseAt(0);
  sample(0);
  return sample;
}
