import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';
import {inspect} from '../skills/world-builder/scripts/dunia.mjs';
import {relocate} from '../skills/auto-fix/scripts/denah.mjs';
import {project} from '../skills/auto-qc/scripts/proyeksi.mjs';

const src=JSON.parse(await readFile(new URL('../examples/v23/denah.json',import.meta.url),'utf8'));
const camera=new T.PerspectiveCamera(90,1,.1,20);
camera.updateMatrixWorld();
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);

test('Proyeksi mengikuti induk, zoom dan gerak melintasi margin',()=>{
  const root=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(2,2,2));
  root.add(mesh);
  root.position.z=-3;
  const rect=project(T,camera,mesh);
  rect.forEach((v,i)=>near(v,i<2?.25:.75));
  camera.zoom=1.5;
  camera.updateProjectionMatrix();
  near(project(T,camera,mesh)[0],.125);
  root.position.x=3;
  assert.ok(project(T,camera,mesh)[2]>1);
  camera.zoom=1;
  camera.updateProjectionMatrix();
});
test('Sembunyi, dekat lensa, di belakang kamera atau di luar rentang',()=>{
  const root=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(2,2,2));
  root.add(mesh);
  for(const z of [-1,3,-23]){
    root.position.z=z;
    assert.equal(project(T,camera,mesh),null);
  }
  root.position.z=-4;
  root.visible=false;
  assert.equal(project(T,camera,mesh),null);
});
test('Perbaiki pot yang melayang dan menabrak rak dengan gerak terbatas',()=>{
  const input=structuredClone(src);
  const pot=input.furniture.find(o=>o.id==='monstera');
  pot.center[1]+=.16;
  pot.center[2]+=.06;
  const baseline=structuredClone(input);
  assert.ok(inspect(input).length>=2);
  const {plan,changes}=relocate(input,'monstera');
  assert.deepEqual(inspect(plan),[]);
  assert.deepEqual(input,baseline);
  assert.ok(changes[0].distance<.15);
  assert.deepEqual(plan.furniture.filter(f=>f.id!=='monstera'),src.furniture.filter(f=>f.id!=='monstera'));
  assert.deepEqual(relocate(plan,'monstera').changes,[]);
  assert.throws(()=>relocate(input,'monstera',.02),/kandidat/);
});
test('Jangan menghilangkan isi zona atau mengubah properti tak terkait',()=>{
  const p=structuredClone(src);
  p.furniture.shift();
  assert.throws(()=>relocate(p,'monstera'),/kandidat/);
  assert.throws(()=>relocate(p,'meja'),/ditemukan/);
});
