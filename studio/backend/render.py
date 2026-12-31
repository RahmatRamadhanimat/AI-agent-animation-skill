"""Ekspor proyek Rex Studio ke MP4 lokal melalui Chromium dan FFmpeg."""
import argparse
import base64
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from install import build


ASPECTS = {'16:9': (16, 9), '9:16': (9, 16), '1:1': (1, 1), '4:5': (4, 5)}


def dimensions(width, aspect='16:9'):
    aw, ah = ASPECTS.get(aspect, (16, 9))
    w = max(64, round(width / 2) * 2)
    h = max(64, round((w * ah / aw) / 2) * 2)
    return w, h


def verify(video, width, frames, aspect='16:9'):
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-of', 'json', str(video)
    ]))
    streams = {s['codec_type']: s for s in info['streams']}
    v, a = streams['video'], streams['audio']
    exp_w, exp_h = dimensions(width, aspect)
    if (int(v['nb_read_frames']) != frames or v['width'] != exp_w or v['height'] != exp_h
            or v['codec_name'] != 'h264' or a['codec_name'] != 'aac'
            or any(abs(float(s['duration']) - frames/24) > .045 for s in (v, a))):
        raise ValueError('Video atau audio tidak sesuai proyek.')


def render(args):
    from playwright.sync_api import sync_playwright
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        html, audio, video = root/'studio.html', root/'audio.raw', root/'hasil.mp4'
        build(html)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=args.browser,
                                         args=['--enable-webgl', '--enable-unsafe-swiftshader'])
            try:
                page = browser.new_page()
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)[:240]))
                page.context.set_offline(True)
                page.set_content(html.read_text(encoding='utf8'), timeout=90000)
                page.wait_for_function('window.isReady===true', timeout=60000)
                if args.project:
                    if args.project.stat().st_size > 96000000:
                        raise ValueError('Ukuran proyek di atas 96 MB.')
                    page.evaluate('s=>studio.load(JSON.parse(s))', args.project.read_text(encoding='utf8'))
                for note in page.evaluate('studio.qc()'):
                    print('Periksa', note)
                meta = page.evaluate('studio.project()')
                count = meta['frames']
                aspect = meta.get('aspect', '16:9')
                page.evaluate('([w, a])=>studio.size(w, a)', [args.width, aspect])
                audio.write_bytes(base64.b64decode(page.evaluate('studio.sound()'), validate=True))
                if audio.stat().st_size != count * 8000:
                    raise ValueError('Panjang audio tidak sesuai.')
                cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-f', 'image2pipe', '-framerate', '24',
                       '-c:v', 'mjpeg', '-i', 'pipe:0', '-f', 'f32le', '-ar', '48000', '-ac', '1',
                       '-i', str(audio), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(video)]
                with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
                    for f in range(count):
                        raw = page.evaluate('f=>studio.frame(f)', f)
                        if errors:
                            raise RuntimeError(errors[0])
                        proc.stdin.write(base64.b64decode(raw, validate=True))
                        if (f+1) % 24 == 0 or f+1 == count:
                            print('Frame', f+1, '/', count, flush=True)
                if proc.returncode:
                    raise RuntimeError('FFmpeg gagal.')
            finally:
                browser.close()
        verify(video, args.width, count, aspect)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open('xb') as dest, video.open('rb') as src:
            shutil.copyfileobj(src, dest)
        print('Selesai', args.out)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('project', type=Path, nargs='?', help='JSON rex-1. Kosong untuk Kopi Bikin Melek.')
    cli.add_argument('--browser', help='Lokasi Chromium. Kosong untuk Chromium Playwright.')
    cli.add_argument('--out', type=Path, required=True)
    cli.add_argument('--width', type=int, choices=(360, 512, 540, 720, 768, 960, 1024, 1080, 1280, 1920), default=1280)
    args = cli.parse_args()
    if args.out.exists() or args.out.suffix.lower() != '.mp4':
        cli.error('Gunakan nama MP4 baru.')
    render(args)
