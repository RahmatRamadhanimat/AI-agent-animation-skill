"""Siapkan contoh audit di direktori baru tanpa mengubah set sebelumnya."""
import argparse
from pathlib import Path
import shutil
import tempfile
from demo_v23 import build as build23, ROOT


def build(out):
    if out.exists() or out.is_symlink():
        raise FileExistsError(out)
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as folder:
        scene=Path(folder)/'demo'
        build23(scene)
        shutil.copy2(ROOT/'skills/auto-qc/scripts/proyeksi.mjs',scene)
        with (scene/'adegan.mjs').open('a',encoding='utf8') as f:
            f.write('\n'+(ROOT/'examples/v24/jembatan.mjs').read_text(encoding='utf8'))
        scene.rename(out)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v24')
    dest=p.parse_args().out
    build(dest)
    print('Siap',dest)
