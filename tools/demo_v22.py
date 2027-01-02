"""Siapkan dialog Kedai Sore, ekspresi wajah dan master WAV dari empat take lokal."""
import argparse
from pathlib import Path
import shutil
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / 'skills'
EXAMPLE = ROOT / 'examples/v22'
sys.path.insert(0, str(ROOT/'tools'))
sys.path.insert(0, str(SKILLS/'auto-lipsync/scripts'))
from demo_v21 import prepare as stage
from sinkron import assemble, inputs
from arahan import prepare
from identitas import load


def build(out, source=EXAMPLE, automatic=False, *, quiet=False, koleksi=False):
    if out.exists() or out.is_symlink():
        raise FileExistsError('Tujuan sudah terisi. Pilih nama baru.')
    plan=prepare(source/'dialog.json',source/'pemeran.json',source/'suara.lock.json')
    takes=inputs(plan,source/'clips', use_marks=not automatic)
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as folder:
        page=Path(folder)/'demo'
        assemble(plan,takes,load(source/'takes.json'),Path(folder)/'audio')
        stage(page)
        for file in (Path(folder)/'audio').iterdir():
            shutil.copy2(file,page)
        for filename in ('adegan.mjs','index.html'):
            shutil.copy2(EXAMPLE/filename,page)
        shutil.copy2(SKILLS/'facial-expression/scripts/wajah.mjs',page)
        shutil.copy2(SKILLS/'produksi-animasi/scripts/gaya.mjs',page)
        shutil.copy2(SKILLS/'natural-motion/scripts/adaptor.mjs',page)
        shutil.copy2(SKILLS/'character-dna/scripts/variasi.mjs',page)
        if koleksi:
            html=page/'index.html'
            html.write_text(html.read_text(encoding='utf8').replace(
                '<html lang="id">','<html lang="id" data-koleksi="1">'),encoding='utf8')
        page.rename(out)
    if not quiet:
        print('Siap',out/'index.html',plan['frames'],'frame')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v22')
    p.add_argument('--otomatis',action='store_true',help='Abaikan semua koreksi bentuk mulut')
    p.add_argument('--koleksi',action='store_true',help='Pakai desain per gaya untuk Jalu dan Nara')
    args=p.parse_args()
    try:
        build(args.out,automatic=args.otomatis,koleksi=args.koleksi)
    except (OSError,ValueError,TypeError,KeyError) as ex:
        p.error(str(ex))
