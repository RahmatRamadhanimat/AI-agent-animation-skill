"""Pasang demo fisika karakter ke folder lokal mandiri."""
import argparse
import shutil
import tempfile
from pathlib import Path
from demo_v21 import ROOT, SKILLS, prepare
from efek_v28 import make

SOURCE=ROOT/'examples/v28'


def build(out):
    if out.exists() or out.is_symlink():
        raise FileExistsError('Gunakan direktori baru')
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        dest=Path(tmp)/'demo'
        prepare(dest)
        for name in ('kedai.mjs','kamera.mjs','nara.json'):
            (dest/name).unlink()
        for name in ('index.html','adegan.mjs','aksi.mjs','palang.mjs'):
            shutil.copy2(SOURCE/name,dest)
        for skill,name in [('asset-library','model'),('collision-guard','bentur'),
                           ('character-physics','fisika'),('character-physics','ruas')]:
            shutil.copy2(SKILLS/skill/'scripts'/(name+'.mjs'),dest)
        make(dest)
        dest.rename(out)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v28')
    out=p.parse_args().out
    build(out)
    print('Siap',out)
