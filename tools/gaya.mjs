#!/usr/bin/env node
// Salin proyek rex-1 ke direktori baru. Tidak memuat browser atau memanggil layanan suara.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {styleId,visualStyles,withStyle} from '../skills/produksi-animasi/scripts/gaya.mjs';

import {presets,validateWardrobe} from '../skills/character-dna/scripts/variasi.mjs';
import {rigLabels,dimensionsFor} from '../skills/natural-motion/scripts/adaptor.mjs';

const [src,out,...choices]=process.argv.slice(2);
try{
  if(src==='--list'){console.table(visualStyles);console.table(rigLabels)}
  else{
    if(!src||!out)throw Error('Gunakan node tools/gaya.mjs proyek.json folder-baru [gaya ...] [--rig profil] [--koleksi]');
    const base=JSON.parse(await readFile(src,'utf8'));
    if(base?.version!=='rex-1'||!Array.isArray(base.objects)||!Array.isArray(base.shots)||
       !Array.isArray(base.lines)||!Number.isSafeInteger(base.frames)||base.frames<=0)
      throw Error('Perlu proyek rex-1 dengan objek, shot, dialog dan durasi.');
    styleId(base.visualStyle);
    for(const actor of base.objects){
      dimensionsFor(actor.rigSpec,base.visualStyle);
      validateWardrobe(actor.wardrobe);
    }
    const pack=choices.indexOf('--koleksi');
    if(pack!==-1){
      choices.splice(pack,1);
      let index=0;
      for(const actor of base.objects)if(actor.type==='tokoh'){
        actor.wardrobe={...presets(index++%2),...actor.wardrobe};
      }
    }
    const flag=choices.indexOf('--rig');
    if(flag!==-1){
      const [,profile]=choices.splice(flag,2);
      if(!profile)throw Error('Isi nama profil sesudah --rig.');
      dimensionsFor({profile},base.visualStyle);
      for(const actor of base.objects)if(actor.type==='tokoh')actor.rigSpec={profile};
    }
    const ids=choices.length?[...new Set(choices.map(id=>styleId(id)))]:Object.keys(visualStyles);
    await mkdir(out);
    for(const id of ids){
      const dest=join(out,id+'.json');
      await writeFile(dest,JSON.stringify(withStyle(base,id))+'\n',{flag:'wx'});
      console.log(dest);
    }
  }
}catch(e){
  console.error(e.message);
  process.exitCode=1;
}
