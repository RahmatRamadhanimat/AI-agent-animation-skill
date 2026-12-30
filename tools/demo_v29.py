"""Siapkan set, kontrol dan demo V2.9 dalam folder mandiri."""
import argparse
import base64
import json
from kemas import bundle
from pathlib import Path
import shutil
import tempfile
from efek_v29 import make
from demo_v21 import ROOT,SKILLS,prepare

SOURCE=ROOT/'examples/v29'


def build(out):
    if out.exists() or out.is_symlink():
        raise FileExistsError('Pilih folder baru')
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        dest=Path(tmp)/'demo'
        prepare(dest)
        for name in ('kedai.mjs','kamera.mjs','nara.json'):
            (dest/name).unlink()
        for name in ('index.html','adegan.mjs','rute.mjs'):
            shutil.copy2(SOURCE/name,dest)
        for skill,name in [('asset-library','model'),('character-physics','fisika'),
                           ('character-physics','ruas'),('world-interaction','kendali'),
                           ('world-interaction','ruang')]:
            shutil.copy2(SKILLS/skill/'scripts'/(name+'.mjs'),dest)
        make(dest)
        dest.rename(out)


def pack(dest):
    names=['adegan.mjs','rute.mjs','kendali.mjs','ruang.mjs','model.mjs',
           'gerak.mjs','profil.mjs','fisika.mjs','ruas.mjs',
           'lib/avatar.js','lib/codetex.js','lib/hair.js','lib/kit.js',
           'lib/three/three.module.js','lib/three/three.core.js',
           'lib/three/addons/geometries/RoundedBoxGeometry.js']
    with tempfile.TemporaryDirectory() as tmp:
        src=Path(tmp)/'demo'
        build(src)
        data={'jalu':json.loads((src/'jalu.json').read_text(encoding='utf8')),
              'audio':'data:audio/wav;base64,'+base64.b64encode((src/'efek.wav').read_bytes()).decode()}
        bundle(src,dest,names,data,'demoData')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    mode=p.add_mutually_exclusive_group()
    mode.add_argument('--out',type=Path,default=ROOT/'local/demo-v29')
    mode.add_argument('--html',type=Path,help='Kemas satu HTML sebagai pengganti folder')
    args=p.parse_args()
    if args.html:
        pack(args.html)
    else:
        build(args.out)
    print('Siap',args.html or args.out)
