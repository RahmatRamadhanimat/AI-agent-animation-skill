// Kamera Z-up untuk dua orang. Urutan a,b tetap sepanjang percakapan.
const add = (p,d,k) => p.map((v,i)=>v+d[i]*k);
const minus = (a,b) => a.map((v,i)=>v-b[i]);
const distance = (a,b) => Math.hypot(...minus(a,b));
const vec = p => Array.isArray(p) && p.length===3 && p.every(Number.isFinite);
const presets = ['pair','over-a','over-b','reaction-a','reaction-b'];

function axis(a,b) {
  if (!vec(a) || !vec(b)) throw new TypeError('Posisi mata harus tiga angka');
  const [x,y]=minus(b,a), len=Math.hypot(x,y);
  if (len<1e-5) throw new RangeError('Sumbu dialog tidak terdefinisi');
  return {u:[x/len,y/len,0], normal:[y/len,-x/len,0], len};
}

export function checkSide(a,b,position,side=1) {
  if (!vec(position) || ![-1,1].includes(side)) throw new TypeError('Posisi atau sisi kamera tidak valid');
  const {normal}=axis(a,b);
  const d=minus(position,a).reduce((s,x,i)=>s+x*normal[i],0);
  if (d*side<=1e-4) throw new RangeError('Kamera menyentuh atau melintasi sumbu dialog');
  return d;
}

export function cameraPlan(shots,frames) {
  if (!Number.isSafeInteger(frames) || frames<1 || !Array.isArray(shots)) throw new TypeError('Timeline tidak valid');
  let next=0;
  const plan=shots.map(s=>{
    if (s.start!==next || !Number.isInteger(s.end) || s.end<=s.start || !presets.includes(s.kind))
      throw new RangeError('Periksa jenis shot dan batas frame '+next);
    const push=s.push ?? 0;
    if (!Number.isFinite(push) || Math.abs(push)>.3) throw new RangeError('Gerak kamera terlalu besar');
    next=s.end;
    return {...s,push};
  });
  if (next!==frames) throw new RangeError('Durasi shot tidak lengkap');
  return (frame,a,b,{aspect=16/9,side=1}={})=>{
    if (!Number.isInteger(frame) || frame<0 || frame>=frames || !Number.isFinite(aspect) || aspect<=0)
      throw new RangeError('Frame atau rasio tidak valid');
    const s=plan.find(x=>frame<x.end);
    const t=(frame-s.start)/Math.max(1,s.end-s.start-1);
    const dolly=1-s.push*t*t*(3-2*t);
    const {u,normal,len}=axis(a,b);
    const n=normal.map(x=>x*side);
    let target, position, fov, focus;
    if (s.kind==='pair') {
      fov=37;
      target=add(a,minus(b,a),.5);
      const half=Math.max(1.10,(len*.5+.85)/aspect);
      target[2]=Math.max(.74,(a[2]+b[2])*.5-.4);
      const dist=half/Math.tan(fov*Math.PI/360);
      position=add(target,n,dist*dolly);
      position[2]+=.52;
      focus=target;
    } else {
      const over=s.kind.startsWith('over');
      const leadB=s.kind==='over-a'||s.kind==='reaction-b';
      const lead=leadB?b:a, other=leadB?a:b, dir=leadB?-1:1;
      const widen=Math.max(1,1.05/aspect);
      focus=lead;
      fov=over ? 34 : 32.5;
      const along=(over ? len+.96 : 1.06)*dolly;
      const depth=(over ? .72 : .88)*dolly;
      position=add(add(lead,u,along*dir*widen),n,depth*widen);
      position[2]=(over ? other[2] : lead[2])+.075;
      target=add(lead,u,(over ? .32 : .11)*dir);
      target[2]-=over ? .115 : .005;
    }
    checkSide(a,b,position,side);
    return {kind:s.kind,position,target,fov,focus:distance(position,focus)};
  };
}

// Grup set Bang diputar -π/2 pada sumbu X agar cocok dengan Three.js.
export function applyCamera(camera,shot,bokeh=null) {
  const [x,y,z]=shot.position, [tx,ty,tz]=shot.target;
  camera.position.set(x,z,-y);
  camera.up.set(0,1,0);
  camera.fov=shot.fov;
  camera.lookAt(tx,tz,-ty);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  if (bokeh) bokeh.uniforms.focus.value=shot.focus;
}
