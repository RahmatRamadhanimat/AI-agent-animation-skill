// Node 18+. Simpan data profil dan sidik berkas pembuat rig untuk satu produksi.
import {realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {profile} from './profil.mjs';

const load = async path => JSON.parse(await readFile(path, 'utf8'));
const lib = new URL('../../bang-animation-roblox/assets/starter/lib/',import.meta.url);

export async function snapshot(files) {
  if (!files.length) throw new Error('Sertakan minimal satu profil JSON');
  const cast = {};
  for (const file of files) {
    const p = profile(await load(file));
    if (Object.hasOwn(cast,p.id)) throw new Error('ID ganda ' + p.id);
    cast[p.id] = p;
  }
  const rig = {};
  const paths = ['avatar.js','hair.js','kit.js','codetex.js','three/three.core.js',
    'three/three.module.js','three/addons/geometries/RoundedBoxGeometry.js'];
  for (const path of [...paths,'profil.mjs']) {
    const source = new URL(path, path==='profil.mjs' ? import.meta.url : lib);
    rig[path] = createHash('sha256').update(await readFile(source)).digest('hex');
  }
  return {format:1,rig,cast};
}

export function changes(a,b,path='') {
  if (a === b) return [];
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return [path];
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].flatMap(k => changes(a[k],b[k],path ? path+'.'+k : k));
}

async function main([mode,target,...files]) {
  if (!target || !['kunci','periksa'].includes(mode))
    throw new Error('Gunakan kunci atau periksa, diikuti berkas kunci dan daftar profil');
  const data = await snapshot(files);
  if (mode === 'kunci') {
    await writeFile(target, JSON.stringify(data,null,2)+'\n', {flag:'wx'});
  } else {
    const diff = changes(await load(target),data);
    if (diff.length) throw new Error('Perubahan identitas atau rig\n'+diff.join('\n'));
  }
  console.log(mode, target, 'OK', Object.keys(data.cast).join(', '));
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url)
  main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode=1; });
