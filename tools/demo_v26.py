"""Bangun demo penyutradaraan dialog dari rig V2.1 dan suara V2.2."""
from pathlib import Path
import argparse
import shutil
import subprocess
import tempfile
from demo_v22 import build as dialogue,ROOT,SKILLS

SOURCE=ROOT/'examples/v26'


def build(out):
    if out.exists() or out.is_symlink():
        raise FileExistsError('Gunakan folder kosong yang baru')
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        dest=Path(tmp)/'film'
        dialogue(dest,quiet=True)
        for skill,mod in [('emotional-acting','akting'),('mood-lighting','cahaya'),
                          ('cinematic-director','sutradara'),('auto-qc','proyeksi'),
                          ('collision-guard','bentur')]:
            shutil.copy2(SKILLS/skill/'scripts'/(mod+'.mjs'),dest)
        for name in ('adegan.mjs','properti.mjs','rencana.mjs'):
            shutil.copy2(SOURCE/name,dest)
        cmd="""import {plan} from './rencana.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const t=JSON.parse(readFileSync('lipsync.json','utf8'));
writeFileSync('shot.json',JSON.stringify(plan(t),null,2));"""
        subprocess.run(['node','--input-type=module','-e',cmd],cwd=dest,check=True)
        dest.rename(out)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v26')
    dest=p.parse_args().out
    build(dest)
    print('Siap',dest)
