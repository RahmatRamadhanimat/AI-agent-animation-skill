"""Kemas demo V2.7 beserta lisensi menjadi satu HTML yang bisa dibuka luring."""
import argparse
import json
from pathlib import Path
from kemas import bundle
from tempfile import TemporaryDirectory
from demo_v27 import build, SOURCE


def pack(dest, scene=SOURCE/'gang.json', lock=None):
    # Daftar tetap agar file lain dalam proyek tidak ikut dipublikasikan.
    paths=['adegan.mjs','aset.mjs','model.mjs','bentur.mjs','gerak.mjs','profil.mjs',
           'lib/avatar.js','lib/codetex.js','lib/hair.js','lib/kit.js',
           'lib/three/three.module.js','lib/three/three.core.js',
           'lib/three/addons/geometries/RoundedBoxGeometry.js']
    with TemporaryDirectory() as tmp:
        src=Path(tmp)/'film'
        build(src,scene,lock)
        data={k:json.loads((src/(k+'.json')).read_text(encoding='utf8')) for k in ['gang','jalu','nara']}
        bundle(src,dest,paths,data,'gangData')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--scene',type=Path,default=SOURCE/'gang.json')
    p.add_argument('--lock',type=Path)
    args=p.parse_args()
    pack(args.out,args.scene,args.lock)
    print('Siap',args.out)
