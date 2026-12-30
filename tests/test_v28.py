"""Periksa integrasi fisika dan waktu efek suara dari folder demo baru."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))


@unittest.skipUnless(shutil.which('node'),'Perlu Node')
class Physics(unittest.TestCase):
    def test_kontak_dan_audio(self):
        from demo_v28 import build
        with tempfile.TemporaryDirectory() as folder:
            a,b=Path(folder)/'a',Path(folder)/'b'
            build(a)
            build(b)
            with self.assertRaises(FileExistsError):
                build(a)
            for name in ('kontak.json','efek.wav','aksi.mjs','jalu.json'):
                self.assertEqual((a/name).read_bytes(),(b/name).read_bytes())
            cues=json.loads((a/'kontak.json').read_text())
            self.assertEqual([i['frame'] for i in cues['events'][:2]],[116,144])
            self.assertEqual(cues['impact'],128)
            with wave.open(str(a/'efek.wav')) as w:
                self.assertEqual(w.getnframes()*cues['fps'],w.getframerate()*cues['frames'])
                for event in (20,104,116,128,144,175):
                    w.setpos(event*w.getframerate()//cues['fps'])
                    self.assertTrue(any(w.readframes(750)))

    def test_palang_dua_lokasi(self):
        from demo_v28 import build
        with tempfile.TemporaryDirectory() as folder:
            dst=Path(folder)/'latihan'
            build(dst)
            ok,hit=json.loads(subprocess.check_output(['node',str(dst/'palang.mjs')]))
            self.assertEqual(ok['status'],'aman')
            self.assertEqual(hit['status'],'tersandung')
            self.assertEqual(hit['frame'],41)
            self.assertLess(hit['sudutSetelahDelapanFrame'],0)

    @unittest.skipUnless(os.getenv('QC_CHROMIUM'),'Atur QC_CHROMIUM untuk uji WebGL')
    def test_rig_dan_seek(self):
        from demo_v28 import build
        from qc_v24 import serve
        from playwright.sync_api import sync_playwright
        with tempfile.TemporaryDirectory() as folder:
            out=Path(folder)/'demo'
            build(out)
            with serve(out) as base,sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.environ['QC_CHROMIUM'],
                    args=['--enable-webgl','--enable-unsafe-swiftshader'])
                try:
                    p=browser.new_page(viewport={'width':480,'height':270})
                    errors=[]
                    p.on('pageerror',lambda e:errors.append(str(e)))
                    p.goto(base+'/index.html?clean=1')
                    p.wait_for_function('window.isReady===true',timeout=60000)
                    p.evaluate('window.setAnimationTime(62/24)')
                    first=p.screenshot()
                    metrics=p.evaluate('window.audit()')
                    rows=metrics['rows']
                    self.assertEqual(len(rows),192)
                    self.assertGreater(min(r['lowest'] for r in rows),-.0001)
                    self.assertGreater(min(r['clearance'] for r in rows),-.0001)
                    self.assertLess(max(abs(r['gap']) for r in rows[20:105]),.0001)
                    for r in rows[:129]:
                        for shoe,z in zip(r['shoes'],r['expected']):
                            self.assertAlmostEqual(shoe,z,places=5)
                    self.assertLess(max(max(r['shoes']) for r in rows[151:]),.005)
                    self.assertGreater(min(rows[62]['shoes']),.48)
                    p.evaluate('window.setAnimationTime(180/24)')
                    self.assertNotEqual(first,p.screenshot())
                    p.evaluate('window.setAnimationTime(62/24)')
                    self.assertEqual(first,p.screenshot())
                    self.assertEqual(errors,[])
                finally:
                    browser.close()
