import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {collection,lookFor,presets,validateWardrobe} from '../skills/character-dna/scripts/variasi.mjs';
import {visualStyles} from '../skills/produksi-animasi/scripts/gaya.mjs';
import {dimensionsFor} from '../skills/natural-motion/scripts/adaptor.mjs';

const sample=JSON.parse(readFileSync(new URL('../examples/studio/Lima-Tampilan.json',import.meta.url)));
test('Dua paket per gaya, rekaman dan identitas dasar tetap utuh',()=>{
  assert.deepEqual(Object.keys(collection),Object.keys(visualStyles));
  const d=structuredClone(sample);
  for(const [i,person] of d.objects.filter(o=>o.actor).entries()){
    assert.deepEqual(person.wardrobe,presets(i));
    for(const id of Object.keys(collection)){
      const {actor,look,spec}=lookFor(person,id);
      assert.deepEqual(look,collection[id][i].values);
      assert.equal(actor.outfit.top,look.primary);
      assert.equal(actor.id,person.actor.id);
      dimensionsFor(spec,id);
      look.extra='pita';
    }
  }
  assert.deepEqual(d,sample);
  assert.throws(()=>presets(-1));
});
test('Profil umum diwarisi kecuali bila gaya memiliki pengaturan sendiri',()=>{
  const o={...sample.objects[0],rigSpec:{profile:'atlet',head:1.12},wardrobe:{flatink:{build:'mungil'}}};
  assert.equal(lookFor(o).actor,o.actor);
  assert.equal(lookFor(o).spec,o.rigSpec);
  assert.equal(lookFor(o).look,null);
  assert.deepEqual(lookFor(o,'flatink').spec,{profile:'mungil'});
  delete o.wardrobe;
  assert.equal(lookFor(o,'flatink').actor,o.actor);
});
test('Tolak data variasi rusak atau nama properti bawaan',()=>{
  for(const x of [null,[],{minecraft:null},{roblox:1},{vox:{}},JSON.parse('{"__proto__":{}}')])
    assert.throws(()=>validateWardrobe(x));
  for(const x of [{build:'alien'},{hair:'constructor'},{accent:'#fff'},{shirt:[]},{x:1},{eyes:'binar '},{extra:'__proto__'}])
    assert.throws(()=>validateWardrobe({flatink:x}));
});
test('CLI mengisi gaya kosong, mempertahankan rancangan lama dan menolak data rusak sebelum menulis',()=>{
  const folder=mkdtempSync(join(tmpdir(),'koleksi-'));
  try{
    const src=join(folder,'src.json'),out=join(folder,'out');
    const d=structuredClone(sample);
    d.objects[0].wardrobe={roblox:{primary:'#654321'}};
    delete d.objects[1].wardrobe;
    writeFileSync(src,JSON.stringify(d));
    const run=dir=>spawnSync(process.execPath,[fileURLToPath(new URL('../tools/gaya.mjs',import.meta.url)),
      src,dir,'flatink','--koleksi','--rig','otomatis'],{encoding:'utf8'});
    const result=run(out);
    assert.equal(result.status,0,result.stderr);
    const saved=JSON.parse(readFileSync(join(out,'flatink.json')));
    assert.deepEqual(saved.objects[0].wardrobe,{...presets(0),roblox:{primary:'#654321'}});
    assert.deepEqual(saved.objects[1].wardrobe,presets(1));
    assert.deepEqual(saved.lines,d.lines);
    assert.deepEqual(JSON.parse(readFileSync(src)),d);
    d.objects[0].wardrobe.roblox.hair='?';
    writeFileSync(src,JSON.stringify(d));
    assert.notEqual(run(out+'2').status,0);
    assert.ok(!existsSync(out+'2'));
  }finally{rmSync(folder,{recursive:true,force:true})}
});
