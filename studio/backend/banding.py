"""Bandingkan satu rentang frame horizontal dalam lima gaya dengan satu trek audio."""
import argparse
import base64
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

from render import build

LABELS = {'roblox': 'Roblox', 'low-poly': 'Low Poly', 'minecraft': 'Minecraft / voxel',
          'cartoon-world': 'Cartoon World', 'flatink': 'Flatink'}


def montage(root, start, count, video):
    """Setiap sel 448 x 252. Label berada di luar gambar dan subtitle."""
    cmd = ['ffmpeg', '-v', 'error', '-nostdin', '-n', '-filter_complex_threads', '2']
    for name in LABELS:
        cmd += ['-framerate', '24', '-start_number', str(start), '-i', str(root/name/'%03d.jpg')]
    cmd += ['-f', 'f32le', '-ar', '48000', '-ac', '1', '-ss', str(start/24), '-i', str(root/'mix.f32')]
    graph = ['color=c=0x111320:s=960x940:r=24[base]']
    text = []

    def label(x, y, size, color, words):
        text.append(f"drawtext=font='DejaVu Sans\\:style=Bold':fontsize={size}:"
                    f"fontcolor=0x{color}:x={x}:y={y}:text='{words}'")

    label(44, 58, 17, '97A3FF', 'REX   /   STUDIO     4.3')
    label(40, 103, 47, 'FFFFFF', 'Satu adegan.')
    label(40, 162, 47, '79F2CC', 'Lima gaya.')
    label(44, 246, 18, 'C9CDDF', 'Jalu  +  Nara      /      Kedai Sore')
    last = 'base'
    for i, name in enumerate(LABELS.values(), 1):
        x, y = 22 + 468*(i % 2), 20 + 306*(i//2)
        graph.append(f'[{last}][{i-1}:v]overlay={x}:{y}:shortest=1[o{i}]')
        last = f'o{i}'
        label(x, y+264, 17, '79F2CC', f'{i:02d}')
        label(x+38, y+263, 18, 'F5F6FF', name)
    graph.append(f'[{last}]'+','.join(text)+'[out]')
    cmd += ['-filter_complex', ';'.join(graph), '-map', '[out]', '-map', '5:a', '-t', str(count/24),
            '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
            '-b:a', '128k', '-movflags', '+faststart', str(video)]
    subprocess.run(cmd, check=True)
    data = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-count_frames',
                      '-show_streams', '-of', 'json', str(video)]))
    streams = {s['codec_type']: s for s in data['streams']}
    if (int(streams['video']['nb_read_frames']) != count or
            abs(float(streams['audio']['duration'])-count/24) > .025):
        raise ValueError('Durasi perbandingan tidak sesuai.')


def capture(root, args):
    from playwright.sync_api import sync_playwright
    pagefile = root/'studio.html'
    build(pagefile)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.browser,
                                     args=['--enable-webgl', '--enable-unsafe-swiftshader'])
        try:
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)[:240]))
            page.context.set_offline(True)
            page.set_content(pagefile.read_text(encoding='utf8'), timeout=90000)
            page.wait_for_function('window.isReady', timeout=90000)
            if args.project:
                if args.project.stat().st_size > 96000000:
                    raise ValueError('Proyek di atas 96 MB.')
                page.evaluate('p=>studio.load(JSON.parse(p))', args.project.read_text(encoding='utf8'))
            meta = page.evaluate('studio.project()')
            if meta.get('aspect', '16:9') != '16:9' or args.start+args.frames > meta['frames']:
                raise ValueError('Pilih rentang dalam durasi proyek 16:9.')
            master = page.evaluate('studio.sound()')
            (root/'mix.f32').write_bytes(base64.b64decode(master, validate=True))
            for name in LABELS:
                print('Render', name, flush=True)
                (root/name).mkdir()
                page.evaluate('id=>studio.load(studio.withStyle(studio.project(),id))', name)
                page.evaluate('studio.size(448)')
                if page.evaluate('studio.sound()') != master:
                    raise ValueError('Trek audio berubah.')
                for f in range(args.start, args.start+args.frames):
                    data = page.evaluate('f=>studio.frame(f)', f)
                    if errors:
                        raise RuntimeError(errors[0])
                    (root/name/f'{f:03d}.jpg').write_bytes(base64.b64decode(data, validate=True))
        finally:
            browser.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('project', type=Path, nargs='?', help='JSON rex-1 atau kosong untuk demo kedai.')
    cli.add_argument('--browser')
    cli.add_argument('--start', type=int, default=81)
    cli.add_argument('--frames', type=int, default=96)
    cli.add_argument('--out', type=Path, required=True)
    args = cli.parse_args()
    if args.start < 0 or args.frames < 1 or args.out.exists() or args.out.suffix.lower() != '.mp4':
        cli.error('Pilih rentang positif dari F0 atau sesudahnya dan nama MP4 baru.')
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        capture(root, args)
        montage(root, args.start, args.frames, root/'hasil.mp4')
        with args.out.open('xb') as dest, (root/'hasil.mp4').open('rb') as src:
            shutil.copyfileobj(src, dest)
