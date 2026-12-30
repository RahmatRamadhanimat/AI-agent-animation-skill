import importlib.util
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
import wave

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
HAS_DEPS=shutil.which('node') and importlib.util.find_spec('numpy')


@unittest.skipUnless(HAS_DEPS,'Perlu Node dan NumPy')
class Director(unittest.TestCase):
    def test_demo_dan_audio_sama(self):
        from demo_v26 import build
        from demo_v22 import build as original
        with tempfile.TemporaryDirectory() as tmp:
            src,dst=[Path(tmp)/s for s in ('lama','baru')]
            original(src,quiet=True)
            build(dst)
            with self.assertRaises(FileExistsError):
                build(dst)
            for name in ('audio_master.wav','dialog.srt','lipsync.json','jalu.json','nara.json'):
                self.assertEqual((src/name).read_bytes(),(dst/name).read_bytes())
            with wave.open(str(dst/'audio_master.wav')) as w:
                self.assertEqual(w.getnframes()*24,w.getframerate()*180)
            shots=json.loads((dst/'shot.json').read_text())['shots']
            self.assertEqual([s['start'] for s in shots],[0,22,67,107,134,166])
            self.assertEqual(shots[-1]['end'],180)
            self.assertEqual(shots[2]['focus'],['nara'])
            for name in ('akting','cahaya','sutradara','rencana','proyeksi','bentur','properti'):
                self.assertTrue((dst/(name+'.mjs')).is_file())

    @unittest.skipUnless(os.getenv('QC_CHROMIUM'),'Atur QC_CHROMIUM untuk uji WebGL')
    def test_acak_dan_kontak(self):
        from demo_v26 import build
        from qc_v24 import serve,scan
        from playwright.sync_api import sync_playwright
        with tempfile.TemporaryDirectory() as tmp:
            dst=Path(tmp)/'film'
            build(dst)
            plan=json.loads((dst/'shot.json').read_text())
            with serve(dst) as base,sync_playwright() as pw:
                browser=pw.chromium.launch(headless=True,executable_path=os.environ['QC_CHROMIUM'],
                                           args=['--enable-webgl','--enable-unsafe-swiftshader'])
                try:
                    page=browser.new_page(viewport={'width':640,'height':360})
                    errors=[]
                    page.on('pageerror',lambda error:errors.append(str(error)))
                    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
                    page.goto(base+'/index.html?clean=1')
                    page.wait_for_function('window.isReady===true',timeout=60000)
                    page.evaluate('async()=>{await document.fonts.ready}')
                    rows,report=scan(page,plan)
                    self.assertEqual(report['failed'],0,report['issues'][:3])
                    self.assertEqual(sum('harga' in r['fokus'] for r in rows),22)
                    def image(f):
                        page.evaluate('f=>window.setAnimationTime(f/24)',f)
                        return page.screenshot(timeout=90000)
                    first=image(94)
                    self.assertNotEqual(first,image(120))
                    self.assertEqual(first,image(94))
                    self.assertEqual(errors,[])
                finally:
                    browser.close()
