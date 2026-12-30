"""Salin demo dan dependensi lokal ke folder mandiri untuk render.py."""
import argparse
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / 'skills'


def prepare(out):
    lib = SKILLS / 'bang-animation-roblox/assets/starter/lib'
    out.mkdir(parents=True,exist_ok=False)
    for name in ('index.html','adegan.mjs','kedai.mjs','jalu.json','nara.json'):
        shutil.copy2(ROOT / 'examples/v21' / name,out / name)
    for skill, module in [('character-dna','profil'),('natural-motion','gerak'),('cinematic-camera','kamera')]:
        shutil.copy2(SKILLS / skill / 'scripts' / (module+'.mjs'),out)
    shutil.copytree(lib / 'three',out / 'lib/three')
    for name in ('avatar.js','codetex.js','hair.js','kit.js'):
        shutil.copy2(lib / name,out / 'lib')
    shutil.copy2(SKILLS / 'bang-animation-roblox/LICENSE',out / 'lib')
    return out/'index.html'


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/demo-v21')
    try:
        print(prepare(p.parse_args().out))
    except FileExistsError:
        p.error('Tujuan sudah terisi. Pakai --out dengan nama folder baru.')
