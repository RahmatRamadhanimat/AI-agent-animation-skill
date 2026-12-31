"""Render peron atau planet secara lokal dengan mesin render repositori."""
from pathlib import Path
import argparse
import runpy
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'kit'))
import anim

SCENES = {'peron': ('low-poly', 4.8), 'planet': ('kurzgesagt', 4.0)}


def render(args):
    name, duration = SCENES[args.scene]
    skill = ROOT / 'skills' / name
    builder = runpy.run_path(str(skill / 'build.py'))
    spec = anim.load_spec(Path(__file__).with_name(args.scene + '.json'), builder['DEFAULTS'])
    builder['check'](spec)
    three = name == 'low-poly'
    anim.check_setup(three)
    duration += spec.get('hold', 0)
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / 'page'
        anim.prepare(skill / 'template.html', spec, duration, work, three)
        index = work / 'index.html'
        # Hubungkan waktu absolut per frame ke masing-masing mesin.
        seek = ("window.dispatchEvent(new CustomEvent('hf-seek',{detail:{time:t}}))"
                if three else "window.__timelines.main.seek(t, false)")
        bridge = """<script>
window.addEventListener('load', async () => {
  await document.fonts.ready;
  window.setAnimationTime = t => { %s };
  window.isReady = true;
});
</script>""" % seek
        index.write_text(index.read_text(encoding='utf8').replace('</body>', bridge + '</body>'), encoding='utf8')
        cmd = [sys.executable, ROOT / 'skills/produksi-animasi/scripts/render.py',
               work, '--out', args.out, '--fps', str(anim.FPS)]
        if args.browser:
            cmd += ['--browser', args.browser]
        if args.preview:
            cmd += ['--preview', *map(str, args.preview)]
        else:
            cmd += ['--frames', str(round(duration * anim.FPS))]
        subprocess.run(cmd, check=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('scene', choices=SCENES)
    cli.add_argument('--out', type=Path, required=True)
    cli.add_argument('--browser')
    cli.add_argument('--preview', type=int, nargs='+', help='Nomor frame mulai dari nol')
    render(cli.parse_args())
