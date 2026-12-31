"""Uji lokal. Tidak memerlukan akun, model suara, atau koneksi internet."""
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import re
import runpy
import subprocess
import sys
import tempfile
from threading import Thread
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / 'skills'
TOOLS = ROOT / 'tools' / 'skills.py'
plan = runpy.run_path(str(SKILLS/'bang-story/scripts/rencana.py'))['susun']
audit = runpy.run_path(str(SKILLS/'periksa-animasi/scripts/cek.py'))['audit']
blender = runpy.run_path(str(SKILLS/'blender-roblox/scripts/sinkron.py'))['baca']
suara = runpy.run_path(str(SKILLS/'voicestudio/scripts/suara.py'))['call']


class Koleksi(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.data = json.loads((ROOT/'examples/warung.json').read_text(encoding='utf-8'))

    def cli(self,*args):
        return subprocess.run([sys.executable,str(TOOLS),'link',*args,'--dest',str(self.base)],
                              capture_output=True, text=True)

    def test_katalog(self):
        rows = list(runpy.run_path(str(TOOLS))['catalog']())
        self.assertEqual(len(rows),46)
        doc = (ROOT/'README.md').read_text(encoding='utf8')
        self.assertIn('46 skill dalam katalog, termasuk 1 nama alternatif',doc)
        for name,desc,path in rows:
            self.assertIn('skills/'+name+'/SKILL.md',doc)
            self.assertTrue(desc.strip())
            self.assertNotIn('claude',(path/'SKILL.md').read_text(encoding='utf8').lower())

    def test_sumber(self):
        refs = json.loads((ROOT/'sources.lock.json').read_text(encoding='utf8'))
        self.assertEqual(len(refs),6)
        doc = (ROOT/'SUMBER.md').read_text(encoding='utf8')
        for row in refs.values():
            self.assertRegex(row['commit'],r'^[a-f0-9]{40}$')
            self.assertIn(row['repo']+'/tree/'+row['commit'],doc)

    def test_tautan(self):
        files = [ROOT/n for n in ('README.md','AGENTS.md','SUMBER.md','docs/render.md','docs/v23.md','docs/v24.md','docs/v25.md','docs/v26.md','docs/v27.md','docs/v28.md','docs/v29.md')]
        for path in files + list(SKILLS.glob('*/SKILL.md')):
            for href in re.findall(r'\]\(([^)\s]+)\)',path.read_text(encoding='utf8')):
                if not re.match(r'https?:|mailto:|#',href):
                    self.assertTrue((path.parent/href.split('#')[0]).exists(),(path,href))

    def test_pemasangan_aman(self):
        self.assertEqual(self.cli('roblox','--dry-run').returncode,0)
        self.assertFalse((self.base/'roblox').exists())
        target = self.base/'roblox'
        target.write_text('asli')
        self.assertNotEqual(self.cli('roblox').returncode,0)
        self.assertEqual(target.read_text(),'asli')
        self.assertNotEqual(self.cli('../abc').returncode,0)

    def test_alias(self):
        try:
            (self.base/'uji').symlink_to(SKILLS, target_is_directory=True)
        except OSError:
            self.skipTest('Tautan simbolis tidak tersedia')
        for _ in range(2):
            self.assertEqual(self.cli('zach-3d-films').returncode,0)
        for name in ['zach-3d-films','zach-d-films']:
            self.assertEqual((self.base/name).resolve(),SKILLS/name)

    def test_rencana(self):
        plan(self.data,self.base)
        self.assertEqual(json.loads((self.base/'sampel.json').read_text()),[0,37,74,75,112,149,150,195,239])
        self.assertIn('00:00:00,233 --> 00:00:02,033',(self.base/'dialog.srt').read_text(encoding='utf8'))
        self.assertEqual(len((self.base/'shot.csv').read_text(encoding='utf-8-sig').splitlines()),4)

    def test_urutan_salah(self):
        for group,key,value in [('shot','awal',79),('dialog','awal',30),('dialog','tokoh','X')]:
            data = json.loads(json.dumps(self.data))
            data[group][1][key] = value
            with self.assertRaises(ValueError):
                plan(data,self.base)

    def test_batas(self):
        path = self.base/'posisi.jsonl'
        margin = [0.1]*4
        row = dict(frame=0,fokus=['mata'],kotak={'mata':[.2,.2,.4,.4]},tembus=[])
        path.write_text(json.dumps(row))
        audit(path,1,margin)
        with self.assertRaises(ValueError):
            audit(path,2,margin)
        for mod in (dict(kotak={}),dict(frame=1),dict(tembus=['baju-meja']),
                    dict(kotak={'mata':[.1,.2,.4,.4]})):
            path.write_text(json.dumps({**row,**mod}))
            with self.assertRaises(ValueError):
                audit(path,1,margin)

    def test_server_lokal(self):
        class Handler(BaseHTTPRequestHandler):
            def log_message(self,*args):
                pass
            def do_GET(self):
                data = {'/list_armatures':b'["Rig A"]','/export_animation/Rig+A':b'BINARY',
                        '/health':b'{"ok":true}'}.get(self.path)
                self.send_response(200 if data else 404)
                mime = 'application/octet-stream' if data==b'BINARY' else 'application/json'
                self.send_header('Content-Type',mime)
                self.end_headers()
                if data:
                    self.wfile.write(data)
        with HTTPServer(('127.0.0.1',0),Handler) as server:
            port = server.server_port
            thread = Thread(target=server.serve_forever,daemon=True)
            thread.start()
            try:
                self.assertEqual(blender(port),['Rig A'])
                self.assertEqual(blender(port,'Rig A'),b'BINARY')
                with self.assertRaises(ValueError):
                    blender(port,'Rig B')
                self.assertTrue(json.loads(suara(port,'/health'))['ok'])
            finally:
                server.shutdown()
                thread.join()


if __name__=='__main__':
    unittest.main()
