import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Object3D,PerspectiveCamera,Vector3} from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';
import {profile,spawn} from '../skills/character-dna/scripts/profil.mjs';
import {changes,snapshot} from '../skills/character-dna/scripts/cek.mjs';
import {travel,idle,turn,wave,pose,carry} from '../skills/natural-motion/scripts/gerak.mjs';
import {cameraPlan,checkSide,applyCamera} from '../skills/cinematic-camera/scripts/kamera.mjs';

const aPath=new URL('../examples/v21/jalu.json',import.meta.url);
const bPath=new URL('../examples/v21/nara.json',import.meta.url);
const raw=JSON.parse(await readFile(aPath,'utf8'));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' != '+y);
const route={from:[0,1],to:[1.5,1],start:1,end:4,steps:7};
const eyes=[[-.8,0,1.17],[.8,0,1.09]];

test('Profil bersifat tetap, validasi ketat dan perubahan tersimpan per atribut',()=>{
  const p=profile(raw);
  assert.throws(()=>{p.hair.top='flat';},TypeError);
  assert.throws(()=>profile({...raw,pose:1}),/pose/);
  assert.throws(()=>profile({...raw,scale:NaN}),/scale/);
  assert.throws(()=>profile({...raw,skin:'#123'}),/skin/);
  assert.throws(()=>profile({...raw,face:{}}),/face.brows/);
  const q=structuredClone(raw);
  q.outfit.top='#112233';
  assert.deepEqual(changes(p,q),['outfit.top']);
});

test('Pembuat karakter meneruskan identitas yang sama ke rig di dua episode',()=>{
  const kit={buildAvatar:(id,spec)=>({id,spec})};
  const ct=new Proxy({},{get:()=>spec=>spec});
  const first=spawn(kit,ct,raw);
  const next=spawn(kit,ct,structuredClone(raw));
  assert.deepEqual(first,next);
  assert.equal(next.spec.hair.color,raw.hair.color);
  assert.equal(next.spec.outfit.front.color,raw.outfit.top);
  assert.equal(next.spec.faces.glasses,raw.face.glasses);
});

test('Kunci menerima urutan pemeran berbeda dan menolak ID ganda serta perubahan mesin',async()=>{
  const x=await snapshot([aPath,bPath]);
  const y=await snapshot([bPath,aPath]);
  assert.deepEqual(changes(x,y),[]);
  y.rig['avatar.js']='diubah';
  assert.deepEqual(changes(x,y),['rig.avatar.js']);
  await assert.rejects(snapshot([aPath,aPath]),/ganda/);
});

test('Langkah mencapai tujuan, tanpa geser titik tumpu dan tanpa riwayat frame',()=>{
  assert.deepEqual(travel(0,route).at,route.from);
  assert.deepEqual(travel(5,route).at,route.to);
  const first=travel(2.14,route);
  travel(3.6,route);
  assert.deepEqual(travel(2.14,route),first);
  for(let step=0;step<7;step++){
    const side=step%2?'L':'R';
    for(const f of [.16,.39,.65,.88]) {
      const sample=travel(1+(step+f)*3/7,route);
      near(sample.at[0]-.5*Math.sin(sample[side].angle),step*.25);
      near(sample[side].lift,0);
    }
  }
  assert.ok(travel(1.18,{...route,run:true}).flight>0);
  assert.throws(()=>travel(2,{...route,steps:2}),/langkah/);
  assert.throws(()=>travel(2,{...route,end:1}),/waktu/);
});

function makeRig() {
  const root=new Object3D(), hips=new Object3D();
  root.add(hips);
  const rig={root,hips,scale:1};
  for(const key of ['leg_L','leg_R','arm_L','arm_R','neck']){
    rig[key]=new Object3D();
    rig[key].rotation.order='ZYX';
    hips.add(rig[key]);
  }
  return rig;
}

test('Tepi bawah sepatu pada rig Three.js sesuai elevasi setiap frame jalan dan lari',()=>{
  const rig=makeRig();
  for(const run of [false,true])for(let f=0;f<=144;f++){
    const t=f/30, state=travel(t,{...route,run});
    pose(rig,t,state);
    for(const side of ['L','R']){
      const points=[-.125,.125].map(y=>rig['leg_'+side].localToWorld(new Vector3(0,y,-.5)));
      near(Math.min(...points.map(p=>p.z)),state[side].lift);
    }
  }
});

test('Kepala mendahului badan, putaran singkat, duduk, dan gestur pulih',()=>{
  const initial=turn(.1,0,1,0,1);
  assert.ok(initial.head>0 && initial.yaw===0);
  near(turn(1,3,-3,0,1).yaw,2*Math.PI-3);
  const rig=makeRig(), state=idle([0,0]);
  pose(rig,.5,state,{waveL:wave(.5,0),seat:.43,breath:0});
  near(rig.hips.position.z,.555);
  near(rig.leg_L.rotation.x,-Math.PI/2);
  assert.ok(rig.arm_L.rotation.y < -1.8);
  pose(rig,0,state,{breath:0});
  near(rig.hips.position.z,.5);
  near(rig.arm_L.rotation.y,-.065);
  near(rig.leg_L.rotation.x,0);
});

test('Benda tidak melompat saat diangkat, dilepas atau diputar mundur',()=>{
  const set=new Object3D(), prop=new Object3D(), hand=new Object3D();
  set.add(prop,hand);
  set.rotation.x=-Math.PI/2;
  prop.position.set(3,0,1);
  const key=t=>hand.position.set(3,0,t);
  const sample=carry(prop,hand,1,2,key);
  for(const t of [1.5,3,0,1,2,1.5]){
    key(t);
    sample(t);
    near(prop.position.z,Math.min(2,Math.max(1,t)));
    near(prop.position.x,3);
  }
});

test('Transisi kamera tepat di batas frame. Urutan layar dan sumbu tetap',()=>{
  const plan=cameraPlan([{start:0,end:5,kind:'pair'},{start:5,end:12,kind:'over-a',push:.1},
    {start:12,end:20,kind:'over-b'},{start:20,end:25,kind:'reaction-a'},
    {start:25,end:32,kind:'reaction-b'}],32);
  assert.equal(plan(4,...eyes).kind,'pair');
  assert.equal(plan(5,...eyes).kind,'over-a');
  assert.ok(plan(11,...eyes).focus < plan(5,...eyes).focus);
  const bokeh={uniforms:{focus:{value:0}}};
  for(const aspect of [16/9,9/16]) for(let f=0;f<32;f++) {
    const camera=new PerspectiveCamera(37,aspect,.01,50);
    const s=plan(f,...eyes,{aspect});
    assert.ok(checkSide(...eyes,s.position)>0);
    applyCamera(camera,s,bokeh);
    near(bokeh.uniforms.focus.value,s.focus);
    const [a,b]=eyes.map(([x,y,z])=>new Vector3(x,z,-y).project(camera));
    if(s.kind==='pair')assert.ok(a.x<b.x);
    const subjects=s.kind==='pair'?[a,b]:[s.kind==='over-a'||s.kind==='reaction-b'?b:a];
    for(const p of subjects)assert.ok(Math.abs(p.x)<.9 && Math.abs(p.y)<.9 && Math.abs(p.z)<1);
  }
  assert.throws(()=>plan(32,...eyes),/Frame/);
  assert.throws(()=>checkSide(...eyes,[0,1,1]),/sumbu/);
  assert.throws(()=>checkSide(...eyes,[1,0,1]),/sumbu/);
});

test('Kamera menolak celah, tumpang tindih, subjek berimpit dan durasi salah',()=>{
  for(const start of [7,9])
    assert.throws(()=>cameraPlan([{start:0,end:8,kind:'pair'},{start,end:10,kind:'over-b'}],10),/batas/);
  assert.throws(()=>cameraPlan([{start:0,end:1,kind:'pair'}],3),/lengkap/);
  assert.throws(()=>checkSide(eyes[0],eyes[0],[1,-1,0]),/Sumbu/);
});
