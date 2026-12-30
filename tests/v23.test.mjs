import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.core.js';
import {inspect,layout} from '../skills/world-builder/scripts/dunia.mjs';
import {box,penetration,overlaps,sweep,move,bake,boundsIn} from '../skills/collision-guard/scripts/bentur.mjs';
import {debris,sampleImpact,spark} from '../skills/advanced-vfx/scripts/efek.mjs';

const plan=JSON.parse(await readFile(new URL('../examples/v23/denah.json',import.meta.url),'utf8'));
const {solids}=layout(plan);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const cube=box('kubus',[0,0,.5],[1,1,1]);
const wall=box('tipis',[2,0,1],[.02,9,3]);

test('Denah lengkap, koridor bebas dan zona yang kehilangan properti',()=>{
  assert.deepEqual(inspect(plan),[]);
  assert.equal(solids.length,13);
  assert.deepEqual(overlaps(solids),[]);
  const p=structuredClone(plan);
  p.furniture.shift();
  assert.throws(()=>layout(p),/panggung kekurangan table/);
  const blocked=structuredClone(plan);
  blocked.furniture[0].center[1]=1.3;
  assert.throws(()=>layout(blocked),/meja dan lorong/);
});
test('Toko dan perabot bertabrakan, barang melayang dan menembus dinding',()=>{
  const p=structuredClone(plan);
  p.shops[1].x=p.shops[0].x;
  p.furniture[1].center=[0,0,1.25];
  p.furniture[2].center[0]=4;
  const errors=inspect(p).join(' ');
  for(const pattern of [/Bangunan bertabrakan/,/Tumpang tindih/,/Tidak menapak/,/Di luar ruangan/])
    assert.match(errors,pattern);
  p.zones[0].id=p.furniture[0].id;
  assert.throws(()=>layout(p),/ganda/);
});
test('Kontak bidang diperbolehkan. Koreksi terkecil memisahkan kotak',()=>{
  const other=box('dua',[0,.94,.5],[1,1,1]);
  const hit=penetration(other,cube);
  assert.equal(hit.axis,1);
  other.center[1]+=hit.correction[1];
  assert.equal(penetration(other,cube),null);
  assert.throws(()=>overlaps([other,other]),/ganda/);
  assert.throws(()=>box('x',[0,0,0],[1,1,0]));
});
test('Laju tinggi melintasi dinding tipis, lalu meluncur atau memantul',()=>{
  near(sweep(cube,[50,0,0],wall).t,1.49/50);
  const slide=move(cube,[50,2,0],1,[wall]);
  near(slide.body.center[0],1.49);
  near(slide.body.center[1],2);
  assert.equal(sweep(slide.body,[-2,0,0],wall),null);
  assert.equal(sweep(slide.body,[0,-2,0],wall),null);
  const bounce=move(cube,[50,0,0],.06,[wall],{bounce:.5});
  near(bounce.velocity[0],-25);
  near(bounce.hits[0].point[0],1.99);
  assert.throws(()=>sweep(cube,[1,0,0],cube),/awal/);
});
test('Kontak di tepi meja menempatkan sumber efek di permukaan meja',()=>{
  const edge=box('tepi',[.85,0,2],[1,1,1]);
  const floor=box('meja',[0,0,.5],[1,1,1]);
  const [hit]=move(edge,[0,0,-3],1,[floor]).hits;
  assert.deepEqual(hit.point,[.5,0,1]);
});
test('Dua dinding di sudut menghentikan kedua sumbu secara serentak',()=>{
  const wall2=box('samping',[0,2,1],[9,.02,3]);
  const out=move(cube,[10,10,0],.25,[wall,wall2]);
  assert.deepEqual(out.velocity,[0,0,0]);
  assert.equal(out.hits.length,2);
  near(out.body.center[0],1.49);near(out.body.center[1],1.49);
});
test('Es menyentuh meja pada frame 98 dan berhenti tanpa getaran tambahan',()=>{
  const body=box('es',[0,0,2.28646],[.7,.7,.7]);
  const args={body,solids,frames:204,fps:24,start:86,substeps:10,bounce:.47,friction:.12,sleep:.32};
  const result=bake(args);
  assert.deepEqual(result,bake(args));
  assert.deepEqual(result.events.map(e=>e.frame),[98,110,115,117]);
  for(const hit of result.events){
    near(hit.point[2],.70);
    assert.equal(hit.id,'meja');
  }
  for(const center of result.samples)assert.deepEqual(overlaps([...solids,{...body,center}]),[]);
  near(result.samples.at(-1)[2],1.05);
  assert.throws(()=>bake({...args,body:cube}),/awal/);
});
test('Batas objek mengikuti rotasi dan skala induk dalam koordinat set',()=>{
  const root=new T.Group(), child=new T.Group(), object=new T.Mesh(new T.BoxGeometry(1,2,3));
  root.rotation.x=-Math.PI/2;
  root.add(child);child.add(object);
  child.rotation.z=Math.PI/2;child.scale.x=2;object.position.x=2;
  const bounds=boundsIn(T,root,child,'kargo');
  near(bounds.center[1],4);near(bounds.size[1],2);near(bounds.size[0],2);
  object.visible=false;
  assert.throws(()=>boundsIn(T,root,child,'kargo'),/kosong/);
});
test('Efek dapat diputar mundur, mengikuti kekuatan benturan dan berhenti',()=>{
  const hit={at:4,speed:5};
  const p=debris(41,8);
  assert.deepEqual(p,debris(41,8));
  assert.notDeepEqual(p,debris(42,8));
  assert.throws(()=>debris(0,4097));
  const now=sampleImpact(hit,4.1);
  assert.equal(spark(p[0],sampleImpact(hit,3.9)),null);
  assert.equal(spark(p[0],sampleImpact(hit,6)),null);
  assert.ok(spark(p[0],now).size>0);
  assert.ok(now.flash>sampleImpact({...hit,speed:1},4.1).flash);
  assert.deepEqual(now,sampleImpact(hit,4.1));
});
