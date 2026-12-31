"""Render galeri gaya secara lokal dengan mesin render repositori."""
from pathlib import Path
import argparse
import json
import shutil
import runpy
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'kit'))
import anim

SCENES = {
    'warung': ('cartoon-world', 5),
    'teduh': ('bang-animation-flatink', None),
    'lava': ('roblox', 4.4),
    'cabang': ('dan-koe', 1.43),
    'ufuk': ('anthropic', 4.4),
    'tangga': ('minimalistic-graphics', 1.6),
    'pantul': ('zach-d-films', None),
    'ponsel': ('breakdown', 4.2),
    'tibet': ('vox', 4.4),
    'pondok': ('minecraft', 4.0),
    'roti': ('sims', 4.4),
    'blok': ('graph', 4.0),
    'peron': ('low-poly', 4.8),
    'planet': ('kurzgesagt', 4.0),
    'nenek': ('ps2', 4.4),
    'rute': ('map-route', 4.0),
    'kapten': ('stick-figure', None),
}


def prepare_flatink(path, work):
    spec = json.loads(path.read_text(encoding='utf8'))
    duration = float(spec['seconds'])
    for key in ('arrival', 'share'):
        start, end = spec[key]
        if not 0 <= start < end <= duration:
            raise ValueError(f'Periksa waktu gerak {key} di teduh.json.')
    work.mkdir(parents=True)
    shutil.copyfile(path.with_suffix('.js'), work / 'teduh.js')
    html = """<!doctype html><html lang="id"><meta charset="utf-8">
<style>body{margin:0}canvas{display:block}</style><body>
<canvas width="1080" height="1920"></canvas>
<script>const cue=%s;</script><script src="teduh.js"></script></body></html>"""
    (work / 'index.html').write_text(html % json.dumps(spec), encoding='utf8')
    return duration, 'window.draw(t)'


def prepare_stick(skill, path, work):
    # Sisipkan adegan lokal setelah definisi pemeran dan set bawaan.
    spec = json.loads(path.read_text(encoding='utf8'))
    duration = float(spec['seconds'])
    if not 3.8 <= duration <= 5:
        raise ValueError('Durasi kapten harus 3,8–5 detik.')
    words = []
    for line, (a, b, text) in enumerate(spec['captions']):
        if not 0 <= a < b <= duration or (words and a < words[-1]['e']):
            raise ValueError('Waktu teks kapten tidak valid.')
        words.append(dict(line=line, w=text, s=a, e=b))
    shutil.copytree(skill / 'engine/template/web', work)
    # Gunakan kanvas yang cocok untuk pembacaan tiap frame di Chromium tanpa GPU.
    main = work / 'main.js'
    main.write_text(main.read_text(encoding='utf8').replace(
        "getContext('2d')", "getContext('2d', {willReadFrequently:true})"), encoding='utf8')
    (work / 'words.js').write_text('const WORDS=' + json.dumps(words) + ';', encoding='utf8')
    with (work / 'shots.js').open('a', encoding='utf8') as f:
        f.write('\n' + path.with_suffix('.js').read_text(encoding='utf8'))
        f.write(f'\nSHOTS[0].end={duration};\n')
    return duration, "window.renderFrame(Math.round(t * 30))"


def prepare_zach(skill, path, work):
    anim.check_setup(True)
    engine = skill / 'engine'
    spec = json.loads(path.read_text(encoding='utf8'))
    duration = float(spec['seconds'])
    end = 0
    for start, text, stop in spec['captions']:
        if not end <= start < stop <= duration or not isinstance(text, str):
            raise ValueError('Periksa teks atau urutan waktu di pantul.json.')
        end = stop
    src = work / 'src'
    shutil.copytree(engine / 'src', src)
    shutil.copyfile(path.with_suffix('.js'), src / 'shots.js')
    (src / 'galeri.js').write_text('export default ' + json.dumps(spec), encoding='utf8')
    three = anim.KIT / 'node_modules/three'
    dep = work / 'node_modules/three'
    anim.link(three / 'build/three.module.js', dep / 'build/three.module.js')
    shutil.copytree(three / 'examples/jsm', dep / 'examples/jsm')
    font = 'montserrat-latin-800-normal.woff2'
    anim.link(anim.KIT / 'fonts' / font, work / font)
    html = (engine / 'index.html').read_text(encoding='utf8')
    html = html.replace('node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff2', font)
    html = html.replace('</head>', """<style>
#stage{width:1080px;height:1920px}#hud{display:none}
#cap{top:1340px;font-size:68px;-webkit-text-stroke:2px #111;paint-order:stroke fill}
</style></head>""")
    (work / 'index.html').write_text(html, encoding='utf8')
    main = src / 'main.js'
    code = main.read_text(encoding='utf8').split('// interactive preview:')[0]
    code = code.replace('const W = 720, H = 1280;', 'const W = 1080, H = 1920;')
    main.write_text(code + """window.galleryReady = document.fonts.load("700 68px Cap");
""", encoding='utf8')
    return duration, "window.renderAt(t)"


def prepare(scene, work):
    name, duration = SCENES[scene]
    skill = ROOT / 'skills' / name
    path = Path(__file__).with_name(scene + '.json')
    if name == 'cartoon-world':
        work.mkdir(parents=True)
        engine = skill / 'engine'
        if not (engine / 'node_modules/esbuild').is_dir():
            raise RuntimeError(f'Jalankan npm ci di {engine} lebih dahulu.')
        subprocess.run(['node', '-e', """require('esbuild').buildSync({
            entryPoints:['src/gallery.ts'], bundle:true, minify:true, outfile:process.argv[1]
        })""", str(work / 'cartoon.js')], cwd=engine, check=True)
        (work / 'index.html').write_text(
            '<!doctype html><html lang="id"><meta charset="utf-8"><body style="margin:0">'
            '<script src="cartoon.js"></script></body></html>', encoding='utf8')
        return duration, 'window.draw(t)'
    if name == 'bang-animation-flatink':
        return prepare_flatink(path, work)
    if name == 'zach-d-films':
        return prepare_zach(skill, path, work)
    if name == 'stick-figure':
        return prepare_stick(skill, path, work)
    builder = runpy.run_path(str(skill / 'build.py'))
    spec = anim.load_spec(path, builder['DEFAULTS'])
    builder['check'](spec)
    three = name in ('low-poly', 'ps2', 'map-route', 'minecraft', 'sims', 'breakdown', 'vox', 'roblox')
    anim.check_setup(three)
    # Dua animasi garis selesai sesuai jumlah percabangan atau anak tangga.
    if name in ('dan-koe', 'minimalistic-graphics'):
        duration += builder['payoff'](spec)
    duration += spec.get('hold', 0)
    anim.prepare(skill / 'template.html', spec, duration, work, three)
    seek = ("window.dispatchEvent(new CustomEvent('hf-seek',{detail:{time:t}}))"
            if three or name == 'anthropic' else "window.__timelines.main.seek(t, false)")
    return duration, seek


def render(args):
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / 'page'
        duration, seek = prepare(args.scene, work)
        index = work / 'index.html'
        # Hubungkan waktu absolut per frame ke masing-masing mesin.
        bridge = """<script>
window.addEventListener('load', async () => {
  if (window.renderFrame) await document.fonts.load('700 72px Poppins');
  if (window.__hf?.buildReady?.breakdown) await window.__hf.buildReady.breakdown;
  if (window.galleryReady) await window.galleryReady;
  await document.fonts.ready;
  window.setAnimationTime = t => { %s };
  window.isReady = true;
});
</script>""" % seek
        index.write_text(index.read_text(encoding='utf8').replace('</body>', bridge + '</body>'), encoding='utf8')
        size, fps = ('1920x1080', 25) if args.scene == 'warung' else ('1080x1920', anim.FPS)
        cmd = [sys.executable, ROOT / 'skills/produksi-animasi/scripts/render.py',
               work, '--out', args.out, '--fps', str(fps), '--size', size]
        if args.browser:
            cmd += ['--browser', args.browser]
        if args.preview:
            cmd += ['--preview', *map(str, args.preview)]
        else:
            cmd += ['--frames', str(round(duration * fps))]
        subprocess.run(cmd, check=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('scene', choices=SCENES)
    cli.add_argument('--out', type=Path, required=True)
    cli.add_argument('--browser')
    cli.add_argument('--preview', type=int, nargs='+', help='Nomor frame mulai dari nol')
    render(cli.parse_args())
