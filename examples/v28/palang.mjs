// Uji dua lokasi tanpa mengubah denah atau merender video.
import {readFileSync} from 'node:fs';
import {action,impact,fps} from './aksi.mjs';
import {trip} from './fisika.mjs';
import {box,sweep} from './bentur.mjs';
const {scale}=JSON.parse(readFileSync(new URL('jalu.json',import.meta.url)));
const states=action(scale).states.slice(0,impact+1);
const report=[-.41,-1.25].map(x=>{
  const solids=[box('palang',[x,0,.1305],[.082,1.1,.261])];
  const r=trip(sweep,{states,scale,fps,solids});
  return {x,status:r?.kind??'aman',frame:r?.frame,kaki:r?.foot,detik:r?.at,
    sudutSetelahDelapanFrame:r?.poses?.[8].tilt};
});
console.log(JSON.stringify(report,null,2));
