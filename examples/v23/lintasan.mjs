// Dipanggil sekali oleh Node. Adegan dan pembuat audio membaca berkas yang sama.
import {readFile,writeFile} from 'node:fs/promises';
import {layout} from './dunia.mjs';
import {box,bake,overlaps} from './bentur.mjs';

const read=async file=>JSON.parse(await readFile(new URL(file,import.meta.url),'utf8'));
const plan=await read('denah.json'), timeline=await read('lipsync.json');
const {fps,frames}=timeline;
const {solids,areas}=layout(plan);
const body=box('es',[0,0,2.28646],[.70,.70,.70]);
const result=bake({body,solids,frames,fps,start:86,bounce:.47,substeps:10,
  friction:.12,sleep:.32});
if(!result.events.length || result.events[0].id!=='meja')
  throw new Error('Es tidak mengenai meja');
const actors=[box('jalu',[-1.34,.03,.79],[1.17,1.15,1.58]),box('nara',[1.34,.03,.79],[1.17,1.15,1.58])];
for(const [frame,center] of result.samples.entries()){
  const issues=overlaps([...solids,...actors,{...body,center}]);
  if(issues.length)throw new Error('Tembus pada frame '+frame+': '+JSON.stringify(issues));
}
const manifest={...result,body,areas,actors,portalStart:2.59};
await writeFile(new URL('gerak-es.json',import.meta.url),JSON.stringify(manifest)+'\n',{flag:'wx'});
console.log('Kontak meja',result.events.map(h=>h.frame),'•',result.frames,'frame');
