import {test} from 'node:test';
import assert from 'node:assert/strict';
import {climb,drive,ease,floorPlan,pathTrack,rest,rider,swingClear} from '../skills/world-interaction/scripts/kendali.mjs';
import {roomBounds,obstacles,hinge,kart} from '../skills/world-interaction/scripts/ruang.mjs';
import {plant,solveIK} from '../skills/character-physics/scripts/fisika.mjs';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);

test('Jalur kos mengitari meja, tidak bisa menembus pintu tertutup',()=>{
  const a=[-2.35,-.34],b=[1.46,-2.79];
  const open=floorPlan(roomBounds,obstacles(true),.6132);
  const closed=floorPlan(roomBounds,obstacles(false),.6132);
  assert.ok(!open.clear(a,b));
  assert.throws(()=>closed.route(a,b),/terhubung/);
  const route=open.route(a,b);
  assert.ok(route.length>2);
  route.slice(1).forEach((p,i)=>assert.ok(open.clear(route[i],p)));
  const track=pathTrack(route);
  assert.deepEqual(track.sample(0).point,a);
  const end=track.sample(track.length+1).point;
  near(end[0],b[0]);near(end[1],b[1]);
});
test('Batas denah, lintasan nol dan halangan tipis di tengah langkah',()=>{
  const m=floorPlan([-2,-2,2,2],[[-.001,-2,.001,2]],.25);
  assert.equal(m.clear([-1,0],[1,0]),false);
  assert.equal(m.clear([-1.99,0]),false);
  assert.throws(()=>m.route([0,0],[1,1]));
  assert.throws(()=>floorPlan([0,0,1,1],[],.5));
  assert.deepEqual(pathTrack([[1,0],[1,0]]).sample(99),{point:[1,0],yaw:0});
});
test('Engsel memeriksa busur antara dua posisi yang sama-sama aman',()=>{
  const people=[{at:[1.44,-2.57],r:.18}];
  assert.ok(swingClear({...hinge,to:0},people));
  assert.ok(swingClear({...hinge,from:hinge.to},people));
  assert.ok(!swingClear(hinge,people));
  assert.ok(swingClear(hinge,[{at:[-2,0],r:.57}]));
});
test('Sol tidak memotong bibir anak tangga dan satu kaki selalu bertumpu',()=>{
  const opts={origin:-.91,count:4,tread:.36,rise:.114,scale:1.04};
  for(let f=0;f<=500;f++){
    const a=climb(plant,f/500,opts);
    const support=a.feet[a.support];
    near(support[1],Math.round((support[0]-opts.origin)/opts.tread)*opts.rise);
    for(const [i,[x,z]] of a.feet.entries()){
      near(a.legs[i].end[1],z+.09*opts.scale);
      for(let j=1;j<=opts.count;j++)
        if(x+.125*opts.scale>opts.origin+(j-.5)*opts.tread)
          assert.ok(z+1e-8>=opts.rise*j);
    }
  }
  assert.throws(()=>climb(plant,.5,{tread:.12}));
});
test('Panggul tetap menempel saat duduk dan sasaran tangan pengemudi terjangkau',()=>{
  const sleep=rest(1.04,.415,0),sit=rest(1.04,.415,1);
  assert.deepEqual(sleep.hip,sit.hip);
  near(sit.hip[1],.545);near(sit.tilt,0);
  assert.ok(sleep.tilt>1.3);
  const p=rider(solveIK,1.04);
  near(p.arms[0].end[0],.35);near(p.arms[0].end[1],.97);
  assert.throws(()=>rider(solveIK,1.04,{grip:[.92,.97]}));
  assert.throws(()=>ease(0,1,0));
});
test('Rem batas dan mundur bekerja setelah menabrak penghalang',()=>{
  const world=floorPlan([-8,-4,8,4],[[1.8,-3,2.1,3]],1);
  let v={distance:0,yaw:0,at:[0,0],speed:0};
  for(let i=0;i<60;i++)v=drive(v,{gas:1,steer:0},.05,world);
  assert.ok(v.at[0]>.7&&v.at[0]<=.8);
  assert.equal(v.blocked,true);
  const stop=v.at[0];
  for(let i=0;i<12;i++)v=drive(v,{gas:-1,steer:1},.05,world);
  assert.ok(v.at[0]<stop&&v.yaw<0);
  assert.throws(()=>drive(v,{gas:1,steer:0},1,world));
});
test('Roda berputar sesuai jarak dan hanya poros depan membelok',()=>{
  const scene=new T.Group(),car=kart(T,scene,1.04);
  car.apply({at:[0,0],distance:Math.PI*.224,turn:.4,yaw:.2});
  for(const {pivot,spin,front} of car.wheels){
    near(pivot.rotation.z,front?.4:0);
    near(spin.rotation.y,Math.PI);
  }
});
