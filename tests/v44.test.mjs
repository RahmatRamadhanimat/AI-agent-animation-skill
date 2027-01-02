import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';
import {rigLabels,dimensionsFor,bindRig,rigSwitcher,footAt,poseBridge} from '../skills/natural-motion/scripts/adaptor.mjs';
import {idle,travel,pose} from '../skills/natural-motion/scripts/gerak.mjs';
import {articulate} from '../skills/character-physics/scripts/ruas.mjs';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,JSON.stringify({a,b}));
function make(){
  const root=new T.Group(),hips=new T.Group(),neck=new T.Group();
  root.add(hips);hips.add(neck);neck.position.z=.504;
  const rig={root,hips,neck,scale:1,ch:{meshes:[]}};
  for(const side of ['L','R'])for(const type of ['arm','leg']){
    const arm=type==='arm',pivot=new T.Group(),w=arm?.2:.25;
    hips.add(pivot);rig[type+'_'+side]=pivot;
    pivot.position.set((side==='L'?1:-1)*(arm?.35:.125),0,arm?.375:0);
    const mesh=new T.Mesh(new T.BoxGeometry(w,w,.5),new T.MeshBasicMaterial());
    mesh.position.z=arm?-.125:-.25;pivot.add(mesh);rig.ch.meshes.push(mesh);
  }
  return rig;
}

test('Profil lama tetap klasik, profil otomatis mengikuti gaya dan angka manual',()=>{
  assert.ok(dimensionsFor().classic);
  for(const [style,profile] of Object.entries({roblox:'klasik','low-poly':'atlet',minecraft:'voxel','cartoon-world':'mungil',flatink:'ramping'})){
    const d=dimensionsFor({profile:'otomatis',head:1.12},style);
    assert.equal(d.profile,profile);assert.equal(d.head,1.12);
  }
  for(const spec of [null,[],{profile:'toString'},{width:.1},{leg:null},{head:Infinity},{arm:'1'},{extra:1}])
    assert.throws(()=>dimensionsFor(spec));
  assert.throws(()=>footAt(dimensionsFor({leg:.75}),1.3),/Langkah/);
});

test('Titik pijak kaki dan jarak langkah tetap sama setelah pemetaan ulang',()=>{
  for(const profile of Object.keys(rigLabels)){
    const rig=make(),d=bindRig(rig,{profile},'flatink');
    for(const t of [0,.2,.65,.8,1.25,1.5,2,.2]){
      const state=travel(t,{from:[0,0],to:[0,-1.1],start:0,end:2});
      pose(rig,t,state);
      for(const side of ['L','R']){
        const leg=rig['leg_'+side];
        const at=leg.localToWorld(new T.Vector3(0,0,-.5*d.leg));
        close(at.y,-state[side].along);
        close(new T.Box3().setFromObject(leg).min.z,state[side].lift);
      }
    }
    pose(rig,1,idle([0,0]),{seat:.42});
    rig.root.updateMatrixWorld(true);
    close(new T.Box3().setFromObject(rig.leg_R).min.z,.42);
  }
});

test('Ayunan, panjang lengan dan siluet pulih tanpa akumulasi',()=>{
  const rig=make(),change=rigSwitcher(rig);
  const state=travel(.27,{from:[0,0],to:[0,-1],start:0,end:1});
  const read=profile=>{
    change({profile});pose(rig,.27,state);
    return [rig.neck.scale.x,rig.arm_L.rotation.x,rig.arm_L.children[0].scale.z];
  };
  const classic=read('klasik'),mini=read('mungil');
  assert.notEqual(classic[1],mini[1]);
  for(let i=0;i<12;i++){
    read('ramping');assert.deepEqual(read('mungil'),mini);
  }
  assert.deepEqual(read('klasik'),classic);
});

test('Sendi lutut, pergelangan dan bahu mengikuti ukuran rig setelah ragdoll',()=>{
  const rig=make(),body=articulate(T,rig);
  const d=bindRig(rig,{profile:'atlet'});
  const list=[{upper:.3,lower:.6},{upper:0,lower:0}];
  body.apply({hip:[0,.5],tilt:0,legs:list,arms:list,freeFeet:true});
  close(rig.arm_L.position.x,d.shoulder);
  close(rig.leg_L.position.x,d.hip);
  close(body.links[0].joint.position.z,-.205*d.leg);
  close(body.links[2].joint.position.z,-.1875*d.arm);
});

test('Pemetaan rig luar menghormati rotasi acuan dan menolak tulang ambigu',()=>{
  const a=make(),b={arm:new T.Group(),head:new T.Group()};
  a.arm_R.rotation.x=.15;b.arm.rotation.x=-.35;
  b.arm.scale.setScalar(2);
  const apply=poseBridge(a,b,{arm_R:'arm',neck:'head'});
  a.arm_R.rotation.x=.55;a.neck.rotation.z=.4;
  apply();apply();
  close(b.arm.rotation.x,.05);close(b.head.rotation.z,.4);close(b.arm.scale.x,2);
  for(const map of [{},{bad:'arm'},{arm_L:'arm',arm_R:'arm'},{neck:'none'}])
    assert.throws(()=>poseBridge(a,b,map));
  assert.throws(()=>poseBridge(a,a,{arm_L:'arm_L'}));
});

test('Varian CLI mempertahankan sumber dan memerlukan profil yang sah',async t=>{
  const {spawnSync}=await import('node:child_process');
  const {mkdtempSync,readFileSync,rmSync,existsSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const {fileURLToPath}=await import('node:url');
  const root=fileURLToPath(new URL('../',import.meta.url));
  const d=mkdtempSync(join(tmpdir(),'profil-'));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  const dir=join(d,'out'),src=join(root,'examples/studio/Dua-Postur.json');
  const run=profile=>spawnSync(process.execPath,[join(root,'tools/gaya.mjs'),src,dir,'flatink','--rig',profile]);
  const before=readFileSync(src,'utf8');
  assert.notEqual(run('../asal').status,0);
  assert.equal(existsSync(dir),false);
  assert.equal(run('otomatis').status,0);
  const actual=JSON.parse(readFileSync(join(dir,'flatink.json')));
  const expected=JSON.parse(before);
  expected.visualStyle='flatink';
  for(const o of expected.objects)if(o.actor)o.rigSpec={profile:'otomatis'};
  assert.deepEqual(actual,expected);
  assert.equal(readFileSync(src,'utf8'),before);
});
