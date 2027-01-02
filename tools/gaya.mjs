#!/usr/bin/env node
// Salin proyek rex-1 ke direktori baru. Tidak memuat browser atau memanggil layanan suara.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {styleId,visualStyles,withStyle} from '../skills/produksi-animasi/scripts/gaya.mjs';

const [src,out,...choices]=process.argv.slice(2);
try{
  if(src==='--list')console.table(visualStyles);
  else{
    if(!src||!out)throw Error('Gunakan node tools/gaya.mjs proyek.json folder-baru [gaya ...]');
    const base=JSON.parse(await readFile(src,'utf8'));
    if(base?.version!=='rex-1'||!Array.isArray(base.objects)||!Array.isArray(base.shots)||
       !Array.isArray(base.lines)||!Number.isSafeInteger(base.frames)||base.frames<=0)
      throw Error('Perlu proyek rex-1 dengan objek, shot, dialog dan durasi.');
    styleId(base.visualStyle);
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
