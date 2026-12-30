"""Siapkan Kedai Sore, lintasan es dan audio di folder mandiri. Python 3.10+, NumPy dan Node.js 18+."""
from pathlib import Path
import argparse
import shutil
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[1]
SKILLS=ROOT/'skills'
EXAMPLE=ROOT/'examples/v23'
sys.path.insert(0,str(ROOT/'tools'))
sys.path.insert(0,str(SKILLS/'advanced-vfx/scripts'))
from demo_v22 import build as with_voices
from dentum import mix
from identitas import load


def build(out,source=EXAMPLE):
    if out.exists() or out.is_symlink():
        raise FileExistsError('Tujuan sudah terisi')
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        page=Path(tmp)/'set'
        with_voices(page,source,quiet=True)
        for skill,script in [('world-builder','dunia'),('collision-guard','bentur'),('advanced-vfx','efek')]:
            shutil.copy2(SKILLS/skill/'scripts'/(script+'.mjs'),page)
        for name in ('adegan.mjs','index.html','denah.json','lintasan.mjs','properti.mjs'):
            shutil.copy2(source/name,page)
        (page/'kedai.mjs').unlink()
        subprocess.run(['node',str((page/'lintasan.mjs').resolve())],check=True)
        mix(page/'audio_master.wav',load(page/'gerak-es.json'))
        page.rename(out)
    return out/'index.html'


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v23')
    try:
        print('Siap',build(p.parse_args().out))
    except (OSError,ValueError,TypeError,KeyError,subprocess.CalledProcessError) as e:
        p.error(str(e))
