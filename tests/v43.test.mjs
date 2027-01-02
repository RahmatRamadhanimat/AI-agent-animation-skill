import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {styleId,visualStyles,withStyle,createVisualLayer} from '../skills/produksi-animasi/scripts/gaya.mjs';

const cli=fileURLToPath(new URL('../tools/gaya.mjs',import.meta.url));
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
const source={version:'rex-1',frames:100,objects:[{id:'nara',keys:[{f:0,yaw:40}]}],
  shots:[{f:0}],lines:[{audio:'AAA=',text:'Halo!'}],interactions:[{touch:55}]};

test('Gaya lama, nama asing dan salinan independen',()=>{
  assert.equal(styleId(),'roblox');
  for(const id of [null,'','__proto__','toString','../x',['roblox'],1])
    assert.throws(()=>styleId(id),RangeError);
  for(const id of Object.keys(visualStyles)){
    const next=withStyle(source,id);
    assert.deepEqual(next,{...source,visualStyle:id});
    next.objects[0].keys[0].yaw=91;
    assert.equal(source.objects[0].keys[0].yaw,40);
  }
});

test('Pulihkan bahan jika proses render gagal',()=>{
  const layer=createVisualLayer({Color:class{},MeshBasicMaterial:class{dispose(){}}});
  const original={color:{clone:()=>({lerp(){}})}};
  const mesh={isMesh:true,material:original};
  const noop={updateMatrixWorld(){}};
  const data={scene:noop,camera:noop,actors:[],env:{traverseVisible(fn){fn(mesh)}}};
  assert.throws(()=>layer.render('flatink',data,()=>{
    assert.notEqual(mesh.material,original);
    throw Error('uji gagal render');
  }),/uji gagal render/);
  assert.equal(mesh.material,original);
  layer.reset();
});

test('CLI membuat lima varian dan menjaga keluaran lama',t=>{
  const dir=mkdtempSync(join(tmpdir(),'gaya-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'asal.json'),out=join(dir,'varian');
  writeFileSync(file,JSON.stringify(source));
  assert.notEqual(run(file,out,'flatink','asing').status,0);
  assert.equal(existsSync(out),false);
  assert.equal(run(file,out).status,0);
  assert.notEqual(run(file,out).status,0);
  assert.deepEqual(JSON.parse(readFileSync(file)),source);
  for(const id of Object.keys(visualStyles))
    assert.deepEqual(JSON.parse(readFileSync(join(out,id+'.json'))),withStyle(source,id));
});
