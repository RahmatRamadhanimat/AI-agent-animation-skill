import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../skills/bang-animation-roblox/assets/starter/lib/three/three.module.js';
import {build,plan,dress,catalog,auditSet} from '../skills/asset-library/scripts/aset.mjs';
import {profile} from '../skills/character-dna/scripts/profil.mjs';
import {overlaps} from '../skills/collision-guard/scripts/bentur.mjs';

const read=path=>JSON.parse(readFileSync(new URL('../examples/'+path,import.meta.url),'utf8'));
const scene=(...items)=>({version:1,items});
const base={id:'alas',asset:'meja',at:[0,2,0],yaw:Math.PI/2};
const cup={id:'satu',asset:'kopi',on:'alas',slot:'kiri'};

test('Semua aset mandiri punya volume, tidak kosong dan berada di tanah kecuali jalan',()=>{
  assert.equal(new Set(catalog.map(i=>i.id)).size,20);
  for(const {id,group} of catalog){
    if(['pakaian','tokoh'].includes(group))continue;
    const pack=build(T,scene({id,asset:id,at:[0,0,0]}));
    const [b]=auditSet(T,pack,overlaps).boxes;
    assert.ok(b.size.every(x=>x>0&&Number.isFinite(x)),id);
    if(id!=='jalan')assert.ok(Math.abs(b.center[2]-b.size[2]/2)<1e-6,id);
  }
});
test('Palet untuk dua pemeran mempertahankan data identitas dan profil sumber',()=>{
  for(const id of ['jalu','nara']){
    const p=profile(read('v21/'+id+'.json'));
    for(const palette of catalog.filter(x=>x.group==='pakaian')){
      const next=profile(dress(p,palette.id));
      assert.deepEqual({...next,outfit:p.outfit},read('v21/'+id+'.json'));
    }
    assert.throws(()=>dress(p,'lampu'));
  }
});
test('Set menolak referensi menggantung, nama ganda dan slot berebut sebelum dirakit',()=>{
  for(const invalid of [scene(cup),scene(base,base),scene(base,cup,{...cup,id:'lain'}),
    scene({...base,paint:'#fff000'}),scene({...base,outfit:'nila'}),
    scene({...base,asset:'toString'}),scene({...base,asset:'nila'}),scene({...base,at:[NaN,0,0]}),
    scene(base,{...cup,slot:'constructor'}),scene(base,{...cup,at:[1,0,0]}),
    scene({...base,asset:'skuter',paint:'#oops'}),{version:2,items:[base]}])
    assert.throws(()=>plan(invalid));
});
test('Kopi mengikuti meja saat induk berputar, berpindah dan dideklarasikan belakangan',()=>{
  const source=scene(cup,base);
  const pack=build(T,source),m=pack.nodes.get('alas'),k=pack.nodes.get('satu');
  const point=()=>k.getWorldPosition(new T.Vector3());
  assert.ok(point().distanceTo(new T.Vector3(0,1.66,.78))<1e-6);
  m.rotation.z=0;m.position.x=2;
  assert.ok(point().distanceTo(new T.Vector3(1.66,2,.78))<1e-6);
  assert.deepEqual(auditSet(T,pack,overlaps).issues,[]);
  assert.equal(source.items[0].at,undefined);
  assert.equal(source.items[1].at[0],0);
});
test('Mengubah cat dan geometri satu kendaraan tidak mempengaruhi kembarannya',()=>{
  const item={id:'a',asset:'angkot',at:[0,0,0],paint:'#123456'};
  const {nodes}=build(T,scene(item,{...item,id:'b',at:[2,0,0]}));
  const painted=id=>nodes.get(id).children.find(m=>m.material.color.getHexString()==='123456');
  const a=painted('a'),b=painted('b');
  assert.notEqual(a.geometry,b.geometry);
  a.material.color.set('#ff00ff');
  assert.equal(b.material.color.getHexString(),'123456');
});
test('Benda di bawah kanopi lolos, bila didorong menembus etalase audit menangkapnya',()=>{
  const pack=build(T,scene({id:'warung',asset:'warung',at:[0,0,0]},
    {id:'stok',asset:'rak',at:[0,-.6,0]}));
  const first=auditSet(T,pack,overlaps);
  assert.equal(overlaps(first.boxes).length,1);
  assert.equal(first.issues.length,0);
  pack.nodes.get('stok').position.y=0;
  assert.ok(auditSet(T,pack,overlaps).issues[0].depth>.01);
});
test('Set contoh tetap konsisten bila urutan input dibalik',()=>{
  const episode=read('v27/gang.json');
  const index=data=>Object.fromEntries(plan(data).map(row=>[row.id,row]));
  assert.deepEqual(index(episode),index(scene(...episode.items.slice().reverse())));
});
