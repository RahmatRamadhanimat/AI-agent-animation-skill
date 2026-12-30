import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleFace} from '../skills/facial-expression/scripts/wajah.mjs';

const cue = {fps:24,frames:10,lines:[
  {role:'jalu',start:1,end:4,emotion:'ramah',mouth:[['MBP',0],['A',1],['IE',.74]]},
  {role:'nara',start:5,end:7,emotion:'kaget',mouth:[['OU',.78],['REST',0]]}
]};

test('Hanya pembicara yang menggerakkan bibir',()=>{
  for(let i=0;i<10;i++){
    const a=sampleFace(cue,'jalu',i),b=sampleFace(cue,'nara',i);
    assert.equal(a.gap>0, i===2||i===3);
    assert.equal(b.gap>0,i===5);
  }
  assert.equal(sampleFace(cue,'jalu',1).shape,'MBP');
  assert.equal(sampleFace(cue,'jalu',4).shape,'REST');
});
test('Alis, arah mata dan kedipan tidak mengubah bukaan bibir',()=>{
  const x=sampleFace(cue,'jalu',2);
  const y=sampleFace(cue,'jalu',2,{mood:'kaget',blinks:[2],look:2});
  assert.equal(y.gap,x.gap);
  assert.ok(y.eyes>x.eyes);
  assert.equal(y.blink,1);
  assert.equal(y.look,1);
  assert.equal(sampleFace(cue,'nara',5).mood,'kaget');
});
test('Lompat waktu identik dan data salah ditolak',()=>{
  const first=sampleFace(cue,'nara',5);
  sampleFace(cue,'jalu',1);
  assert.deepEqual(sampleFace(cue,'nara',5),first);
  assert.throws(()=>sampleFace(cue,'jalu',10),RangeError);
  assert.throws(()=>sampleFace(cue,'jalu',2,{mood:'acak'}),RangeError);
});
