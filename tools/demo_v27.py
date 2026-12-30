"""Siapkan pustaka lokal beserta inventaris dan salinan aset berversi."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from demo_v21 import ROOT, SKILLS, prepare

SOURCE = ROOT / 'examples/v27'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build(out, scene=SOURCE/'gang.json', lock=None):
    if out.exists() or out.is_symlink():
        raise FileExistsError('Gunakan folder baru')
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        dest = Path(tmp)/'film'
        prepare(dest)
        for name in ('index.html','adegan.mjs'):
            shutil.copy2(SOURCE/name, dest)
        for name in ('kedai.mjs','kamera.mjs'):
            (dest/name).unlink()
        for file in ('aset.mjs','model.mjs'):
            shutil.copy2(SKILLS/'asset-library/scripts'/file,dest)
        shutil.copy2(SKILLS/'collision-guard/scripts/bentur.mjs',dest)
        shutil.copy2(scene,dest/'gang.json')
        cmd = """import {catalog,plan} from './aset.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const items=plan(JSON.parse(readFileSync('gang.json','utf8')));
writeFileSync('inventaris.json',JSON.stringify({catalog,items},null,2));"""
        subprocess.run(['node','--input-type=module','-e',cmd],cwd=dest,check=True)
        files = {p.relative_to(dest).as_posix(): digest(p) for p in sorted(dest.rglob('*'))
                 if p.is_file() and p.name not in ('index.html','adegan.mjs','gang.json','inventaris.json')}
        if lock:
            old=json.loads(lock.read_text(encoding='utf8'))
            if old!=files:
                changed=sorted(k for k in old.keys()|files.keys() if old.get(k)!=files.get(k))
                raise ValueError('Pustaka berubah pada '+', '.join(changed))
        (dest/'aset.lock.json').write_text(json.dumps(files,indent=2)+'\n',encoding='utf8')
        dest.rename(out)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v27')
    p.add_argument('--scene',type=Path,default=SOURCE/'gang.json')
    p.add_argument('--lock',type=Path)
    args=p.parse_args()
    build(args.out,args.scene,args.lock)
    print('Siap',args.out)
