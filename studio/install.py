"""Kemas Rex Studio ke HTML mandiri. Tidak memasang paket sistem."""
import argparse
import base64
import html
import json
from pathlib import Path
import shutil
import sys
import tempfile

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(ROOT/'tools'))
from demo_v21 import prepare, SKILLS
from kemas import bundle
from skills import catalog


def read(p):
    return json.loads(p.read_text(encoding='utf8'))


def starter():
    src=ROOT/'examples/v22'
    profiles=[read(ROOT/'examples/v21'/(k+'.json')) for k in ('jalu','nara')]
    data=read(src/'dialog.json')
    for line in data['lines']:
        clip=src/'clips'/line['id']
        line['audio']=base64.b64encode(clip.with_suffix('.wav').read_bytes()).decode()
        line['marks']=read(clip.with_suffix('.marks.json'))
        line['volume']=1
    demo=read(ROOT/'examples/studio/Salam-dan-Kopi.json')
    if demo.pop('lines')!=data['lines']:
        raise ValueError('Dialog contoh Interaksi tidak sesuai dengan klip bawaan.')
    return dict(**data,interactionDemo=demo,profiles=profiles,skills=[[name,d] for name,d,_ in catalog()])


def build(dest):
    with tempfile.TemporaryDirectory() as tmp:
        src=Path(tmp)/'page'
        prepare(src)
        modules=['gerak.mjs','profil.mjs','kedai.mjs','lib/avatar.js','lib/codetex.js',
                 'lib/hair.js','lib/kit.js','lib/three/three.module.js','lib/three/three.core.js',
                 'lib/three/addons/geometries/RoundedBoxGeometry.js']
        for skill,mod in [('asset-library','model'),('asset-library','aset'),('facial-expression','wajah'),
                          ('character-physics','fisika'),('character-physics','ruas'),
                          ('collision-guard','bentur'),('world-interaction','kendali'),
                          ('emotional-acting','akting'),('mood-lighting','cahaya'),('advanced-vfx','efek'),
                          ('cinematic-camera','kamera'),('cinematic-director','sutradara')]:
            name=mod+'.mjs'
            shutil.copy2(SKILLS/skill/'scripts'/name,src)
            modules.append(name)
        for name in ('adegan.mjs','proyek.mjs','panggung.mjs','media.mjs','gizmo.mjs','penyimpanan.mjs','aksesori.mjs','karakter.mjs','ruang.mjs','animasi.mjs','dunia.mjs','sinematik.mjs','suara.mjs','mixer.mjs','dinamika.mjs','film.mjs','lakon.mjs','panel-akting.mjs','naskah.mjs','panel-naskah.mjs','interaksi.mjs','panel-interaksi.mjs'):
            shutil.copy2(HERE/'frontend'/name,src)
            modules.append(name)
        shutil.copy2(SKILLS/'produksi-animasi'/'scripts'/'gaya.mjs',src)
        modules.append('gaya.mjs')
        shutil.copy2(SKILLS/'natural-motion'/'scripts'/'adaptor.mjs',src)
        modules.append('adaptor.mjs')
        shutil.copy2(SKILLS/'character-dna'/'scripts'/'variasi.mjs',src)
        modules.append('variasi.mjs')
        shutil.copy2(HERE/'vendor/mp4-muxer.mjs',src)
        modules.append('mp4-muxer.mjs')
        template=(HERE/'frontend/index.html').read_text(encoding='utf8')
        css=(HERE/'frontend/studio.css').read_text(encoding='utf8')
        license_text=(HERE/'vendor/LICENSE').read_text(encoding='utf8')
        page=template.replace('/* CSS */',css).replace('<!-- LICENSE -->',html.escape(license_text))
        (src/'index.html').write_text(page,encoding='utf8')
        bundle(src,dest,modules,starter(),'studioData')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=ROOT/'local/Rex-Studio.html')
    dest=p.parse_args().out
    if dest.suffix.lower()!='.html':
        p.error('Gunakan nama berakhiran .html')
    try:
        build(dest)
    except FileExistsError:
        p.error('File sudah ada. Pilih nama baru dengan --out.')
    print('Siap',dest)
