import {test} from 'node:test';
import assert from 'node:assert/strict';
import {solveIK,plant,leap,reachBall,toss,fall,trip} from '../skills/character-physics/scripts/fisika.mjs';
import {box,bake,sweep} from '../skills/collision-guard/scripts/bentur.mjs';
import {articulate} from '../skills/character-physics/scripts/ruas.mjs';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';

const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const state=x=>({hip:[x,.5],tilt:0,feet:[[x,0],[x-.1,.03]],
  arms:[{upper:.11,lower:.6},{upper:-.09,lower:.08}],
  legs:[{upper:.1,lower:-.1},{upper:.4,lower:-.57}]});

test('IK menjaga panjang pada lipatan penuh, kedua arah dan sasaran di luar jangkauan',()=>{
  for(const [a,b] of [[1,1],[.5,.12],[.13,.42]])for(const goal of [[0,0],[.2,.2],[-.7,-.1],[2,2]]){
    for(const sign of [-1,1]){
      const s=solveIK([0,0],goal,a,b,sign);
      close(dist(s.joint,[0,0]),a);close(dist(s.end,s.joint),b);
      close(s.miss,dist(s.end,goal));
      assert.ok(Number.isFinite(s.lower));
    }
  }
  assert.throws(()=>solveIK([0,0],[0,0],1,0));
});
test('Pijakan pada dua ketinggian dan tolakan yang tidak terjangkau',()=>{
  for(const k of [.74,1,1.3]){
    const feet=[[-.12,0],[.1,.08]];
    const p=plant(0,feet,k,.02);
    for(const [i,leg] of p.legs.entries()){
      close(leg.end[0],feet[i][0]);close(leg.end[1],feet[i][1]+.09*k);
      assert.ok(leg.upper>leg.lower);
    }
  }
  assert.throws(()=>plant(0,[[1,0],[0,0]]));
  assert.throws(()=>plant(0,[[0,0],[0,1]]));
});
test('Puncak lompat mengikuti gravitasi, kaki kembali ke bidang semula',()=>{
  const spec={start:1,end:2,from:-2,to:3};
  assert.deepEqual(leap(.5,spec),[-2,0]);
  assert.deepEqual(leap(2.1,spec),[3,0]);
  close(leap(1.5,spec)[1],9.81/8);
});
test('Telapak menyentuh permukaan bola dan melaporkan jarak yang kurang',()=>{
  const a=reachBall([0,.92],[.29,1.12],.11);
  close(a.miss,0);close(dist(a.hand,a.end),.11);
  close(reachBall([0,0],[1,0],.125).miss,.5);
});
test('Lemparan terputus dari tangan pada waktu lepas, pantulan tercatat',()=>{
  const spec={pick:5,release:15,center:f=>[f/10,0,1],size:[.2,.2,.2],fps:24,frames:72,
    velocity:[2,0,2],solids:[box('lapangan',[0,0,-.2],[20,10,.4])]};
  const {samples,events}=toss(bake,spec);
  assert.deepEqual(samples[0],samples[5]);
  assert.deepEqual(samples[15],[1.5,0,1]);
  assert.ok(samples[16][0]<1.6&&samples[16][2]>1);
  assert.ok(samples.every(p=>p[2]>=.1-1e-6));
  assert.equal(events[0].id,'lapangan');
  assert.throws(()=>toss(bake,{...spec,release:3}));
});
test('Impuls menghasilkan putaran, benturan dan pose diam yang deterministik',()=>{
  const cfg={...state(0),fps:24,frames:96,velocity:[-.55,1.68],spin:3.68};
  const a=fall(cfg);
  assert.deepEqual(a,fall(cfg));assert.ok(a.events.length);
  assert.ok(a.poses[10].tilt>1);
  assert.ok(a.poses.every(p=>p.hip[1]>=.13-1e-8));
  assert.deepEqual(a.poses.at(-1),a.poses.at(-8));
  assert.throws(()=>fall({...cfg,substeps:0}));
});
test('Tersandung saat melintasi penghalang tipis, aman bila melompatinya',()=>{
  const solids=[box('palang',[0,.125,.08],[.02,.25,.16])];
  const states=[state(-.28),state(.21)];
  const r=trip(sweep,{states,solids,fps:5});
  assert.equal(r.kind,'tersandung');assert.equal(r.foot,'kiri');
  assert.ok(r.at>0&&r.at<.2);assert.ok(r.poses[1].tilt<0);
  for(const s of states)s.feet[0][1]=.32;
  assert.equal(trip(sweep,{states,solids}),null);
});
test('Adaptor telapak tetap mendatar saat lutut menekuk dan arah badan berlawanan dengan impuls',()=>{
  const root=new T.Group(),hips=new T.Group(),rig={root,hips,scale:1,ch:{meshes:[]}};
  root.add(hips);
  for(const id of ['leg_L','leg_R','arm_L','arm_R']){
    const pivot=new T.Group(),m=new T.Mesh(new T.BoxGeometry(.2,.2,.5));
    hips.add(pivot);pivot.add(m);rig[id]=pivot;rig.ch.meshes.push(m);
  }
  const control=articulate(T,rig);
  const p={...state(0),tilt:.5,...plant(0,[[-.1,0],[.18,0]])};
  control.apply(p);
  close(control.links[0].shoe.localToWorld(new T.Vector3(0,0,-.09)).z,0);
  close(control.links[1].shoe.localToWorld(new T.Vector3(0,0,-.09)).x,.18);
  assert.ok(hips.localToWorld(new T.Vector3(0,0,.3)).x<0);
  assert.throws(()=>articulate(T,rig));
});
