import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';
import {direct} from '../skills/cinematic-director/scripts/sutradara.mjs';
import {actorTrack,grip} from '../skills/emotional-acting/scripts/akting.mjs';
import {lighting,relight} from '../skills/mood-lighting/scripts/cahaya.mjs';
import {cameraPlan,checkSide} from '../skills/cinematic-camera/scripts/kamera.mjs';
import {sampleFace} from '../skills/facial-expression/scripts/wajah.mjs';
import {readFile} from 'node:fs/promises';

const duo=['jalu','nara'];
const base=JSON.parse(await readFile(new URL('../examples/v22/dialog.json',import.meta.url)));
const lines=base.lines.map(c=>({...c,mouth:Array.from({length:c.end-c.start},(_,i)=>i%2?['MBP',0]:['OU',.8])}));
const dialog={...base,lines};

test('Kamera mengikuti pembicara, meliput semua frame dan tetap di sisi sumbu yang sama',()=>{
  const cuts=direct(dialog,duo,{minimum:10,tail:13});
  assert.deepEqual(cuts.map(s=>s.kind),['pair','reaction-a','reaction-b','reaction-a','reaction-b','pair']);
  const camera=cameraPlan(cuts,dialog.frames);
  const a=[-.8,0,1.05],b=[.8,0,1.14];
  for(let f=0;f<dialog.frames;f++){
    assert.equal(cuts.filter(s=>s.start<=f&&s.end>f).length,1);
    assert.ok(checkSide(a,b,camera(f,a,b).position)>0);
  }
  for(const line of dialog.lines)
    assert.ok(cuts.find(s=>s.start<=line.start&&line.start<s.end).focus.includes(line.role));
});
test('Sisipan reaksi dan sudut bahu tidak menggeser sumber audio',()=>{
  const before=structuredClone(dialog);
  const cuts=direct(dialog,duo,{cues:{'01-jalu':{subject:'nara',at:14,shoulder:true}}});
  assert.equal(cuts[1].kind,'over-a');
  assert.deepEqual(cuts[1].focus,['nara']);
  assert.deepEqual(dialog,before);
  assert.deepEqual(direct({...dialog,lines:[]},duo).map(s=>s.kind),['pair']);
});
test('Dialog cepat tidak membuat shot sangat pendek',()=>{
  const quick={fps:24,frames:50,lines:[2,5,13,21,22,48].map((start,i)=>({id:'q'+i,start,end:start+1,role:duo[i%2]}))};
  const cuts=direct(quick,duo,{minimum:10});
  assert.ok(cuts.every(s=>s.end-s.start>=10));
  assert.throws(()=>direct(dialog,duo,{cues:{salah:{}}}));
  assert.throws(()=>direct(dialog,duo,{cues:{'01-jalu':{at:10000}}}));
  assert.throws(()=>direct(dialog,['nara','nara']));
  assert.throws(()=>direct({...dialog,lines:[lines[2],lines[0]]},duo));
});
test('Pendengar mengangguk setelah pemicu dan tidak ikut berbicara',()=>{
  const listener=actorTrack(sampleFace,dialog,'nara',{side:-1,blinks:[47]});
  assert.equal(listener(24).response,0);
  assert.ok(listener(33).listening&&listener(33).response>.8&&listener(33).nod>0);
  assert.equal(listener(47).face.blink,1);
  for(let f=24;f<78;f++)assert.equal(listener(f).face.gap,0);
  assert.ok(!listener(85).listening&&listener(85).speaking);
});
test('Gerak alis mendahului badan, transisi mempertahankan bibir dan bisa dicari ulang',()=>{
  const play=actorTrack(sampleFace,dialog,'jalu',{beats:[{at:30,end:75,mood:'kaget',down:.32}]});
  assert.ok(play(31).face.eyes>1);
  assert.equal(play(31).lean,0);
  assert.ok(play(36).lean>.15);
  const first=play(43);
  for(let f=dialog.frames-1;f>=0;f--){
    const p=play(f),v=sampleFace(dialog,'jalu',f);
    assert.equal(p.face.gap,v.gap);
    assert.equal(p.face.shape,v.shape);
    assert.ok(Math.abs(p.nod)<=.32&&Math.abs(p.tilt)<=.21);
  }
  assert.equal(play(43).face.gap,0);
  assert.deepEqual(first,play(43));
  assert.throws(()=>play(-1));
  assert.throws(()=>actorTrack(sampleFace,dialog,'jalu',{beats:[{at:2,end:1,mood:'netral'}]}));
});
test('Pegangan mengikuti ruang telapak di bawah induk dengan transformasi berbeda',()=>{
  const world=new T.Group(),body=new T.Group(),arm=new T.Group(),surface=new T.Group(),card=new T.Group();
  world.rotation.x=-Math.PI/2;
  body.position.set(-1,.5,3);body.scale.setScalar(.84);
  body.rotation.z=.71;arm.position.set(.3,-.2,1.1);
  surface.rotation.z=-.42;surface.position.set(1,1,1);
  world.add(body,surface);body.add(arm);surface.add(card);
  const anchor=[-.088,0,-.34];
  const hold=grip(T,arm,card,anchor);
  for(let f=0;f<90;f++){
    arm.rotation.x=-1.7*Math.sin(f/30);
    assert.ok(hold(.5,f/50,.13)<1e-9);
    const expected=arm.localToWorld(new T.Vector3(...anchor));
    assert.ok(expected.distanceTo(card.getWorldPosition(new T.Vector3()))<1e-9);
  }
  world.add(card);
  assert.throws(()=>hold());
});
test('Warna lampu bercampur dalam ruang linear tanpa memutasi preset',()=>{
  const track=lighting(T,[{at:0,mood:'sore'},{at:20,mood:'tegang'},{at:40,mood:'sore'}]);
  const warm=track(0),cold=track(20),mid=track(10);
  assert.deepEqual(warm,track(55));
  assert.deepEqual(mid.keyColor,warm.keyColor.clone().lerp(cold.keyColor,.5));
  const lights={key:new T.DirectionalLight(),rim:new T.DirectionalLight(),fill:new T.HemisphereLight(),renderer:{}};
  relight(cold,lights);
  assert.equal(lights.renderer.toneMappingExposure,cold.exposure);
  cold.keyColor.set(0);
  assert.notEqual(track(20).keyColor.getHex(),0);
  assert.deepEqual(lights.key.color,track(20).keyColor);
  assert.throws(()=>lighting(T,[{at:2,mood:'sore'}]));
  assert.throws(()=>lighting(T,[{at:0,mood:'sore'},{at:0,mood:'malam'}]));
  assert.throws(()=>lighting(T,[{at:0,mood:'hilang'}]));
});
