"""Cegah cuplikan galeri tertukar, rusak, atau kehilangan resep render."""
import ast
import json
from pathlib import Path
import re
import shutil
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]
CODE = ROOT / 'examples' / 'gaya'
MEDIA = ROOT / 'docs' / 'gaya'


def daftar_adegan():
    # Baca katalog tanpa membutuhkan Playwright, Node.js atau dependensi mesin.
    tree = ast.parse((CODE / 'render.py').read_text(encoding='utf8'))
    for node in tree.body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'SCENES':
            return ast.literal_eval(node.value)
    raise ValueError('Katalog SCENES tidak ditemukan')


class Galeri(unittest.TestCase):
    def test_poster_dan_tautan(self):
        readme = (ROOT / 'README.md').read_text(encoding='utf8')
        guide = (CODE / 'README.md').read_text(encoding='utf8')
        pairs = re.findall(r'\(docs/gaya/(\w+)\.jpg\)\]\([^)]*/docs/gaya/(\w+)\.mp4\)', readme)
        scenes = daftar_adegan()
        self.assertCountEqual(pairs, [(name, name) for name in scenes])
        for ext in ['jpg', 'mp4']:
            self.assertEqual({p.stem for p in MEDIA.glob('*.' + ext)}, set(scenes))
        for name, (skill, _) in scenes.items():
            with self.subTest(name=name):
                self.assertIn(f'(skills/{skill}/SKILL.md)', readme)
                self.assertIn(f'render.py {name} --out output/{name}.mp4', guide)
                self.assertIn(f'ffmpeg -i output/{name}.mp4 ', guide)
                self.assertTrue((ROOT / 'skills' / skill / 'SKILL.md').is_file())
                with (MEDIA / (name + '.jpg')).open('rb') as f:
                    self.assertEqual(f.read(2), b'\xff\xd8')

    @unittest.skipUnless(shutil.which('ffprobe'), 'Memerlukan ffprobe')
    def test_format_dan_nomor_frame(self):
        guide = (CODE / 'README.md').read_text(encoding='utf8')
        for name in daftar_adegan():
            with self.subTest(name=name):
                probe = subprocess.check_output([
                    'ffprobe', '-v', 'error', '-of', 'json', '-show_streams', MEDIA / (name + '.mp4')
                ])
                video, = json.loads(probe)['streams']
                whf = (1920, 1080, '25/1') if name == 'warung' else (1080, 1920, '30/1')
                self.assertEqual((video['width'], video['height'], video['avg_frame_rate']), whf)
                self.assertEqual((video['codec_name'], video['pix_fmt']), ('h264', 'yuv420p'))
                recipe = next(s for s in guide.splitlines() if s.startswith(f'ffmpeg -i output/{name}.mp4 '))
                number = int(re.search(r',([0-9]+)\)', recipe)[1])
                self.assertLess(number, int(video['nb_frames']))
