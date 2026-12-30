// Cari posisi legal terdekat untuk satu properti. Pertahankan semua anggota zona.
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {inspect,layout} from '../../world-builder/scripts/dunia.mjs';

export function relocate(plan,id,limit=.25){
  if(!Number.isFinite(limit)||limit<=0)throw new RangeError('Batas perpindahan tidak valid');
  const before=inspect(plan);
  const copy=structuredClone(plan);
  const item=copy.furniture.find(f=>f.id===id);
  if(!item)throw new Error('Properti tidak ditemukan '+id);
  const {center,size}=item;
  const zones=([x,y])=>copy.zones.filter(({bounds:[x0,y0,x1,y1]})=>
    x>=x0&&x<x1&&y>=y0&&y<y1).map(z=>z.id).join('\0');
  const initial=zones(center);
  if(!before.length)return {plan:copy,before,changes:[]};
  const {width,back,depth}=copy.room;
  const xs=new Set([center[0],-(width-size[0])/2,(width-size[0])/2]);
  const ys=new Set([center[1],back-depth+size[1]/2,back-size[1]/2]);
  for(const b of [...copy.furniture,...(copy.clear??[])]){
    if(b===item)continue;
    for(const sign of [-1,1]){
      xs.add(b.center[0]+sign*((size[0]+b.size[0])/2+.001));
      ys.add(b.center[1]+sign*((size[1]+b.size[1])/2+.001));
    }
  }
  const candidates=[];
  for(const x of xs)for(const y of ys){
    const position=[x,y,size[2]/2];
    const distance=Math.hypot(...position.map((v,i)=>v-center[i]));
    if(distance<=limit+1e-9&&zones(position)===initial)candidates.push({position,distance});
  }
  for(const {position,distance} of candidates.sort((a,b)=>a.distance-b.distance)){
    item.center=position;
    if(!inspect(copy).length){
      layout(copy);
      return {plan:copy,before,changes:[{id,from:center,to:position,distance}]};
    }
  }
  throw new Error('Tidak ada kandidat aman. Tinjau denah secara manual.');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [source,id,out,limit='.25']=process.argv.slice(2);
  if(!source||!id||!out)throw new Error('Masukkan berkas sumber, ID dan tujuan baru');
  const {plan,...report}=relocate(JSON.parse(await readFile(source,'utf8')),id,Number(limit));
  await writeFile(out,JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify(report));
}
