"""Periksa bangun ulang, HTML luring, navigasi dan kendali pengguna."""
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


class World(unittest.TestCase):
    def test_ekspor(self):
        from demo_v29 import build,pack
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            out=root/'tur'
            build(out)
            with self.assertRaises(FileExistsError):
                build(out)
            with wave.open(str(out/'efek.wav')) as w:
                self.assertEqual(w.getnframes(),11*w.getframerate())
                self.assertTrue(any(w.readframes(w.getframerate())))
            for name in ('pertama','kedua'):
                pack(root/name)
            self.assertEqual((root/'pertama').read_bytes(),(root/'kedua').read_bytes())
            with self.assertRaises(FileExistsError):
                pack(root/'pertama')

    @unittest.skipUnless(shutil.which('node'),'Perlu Node')
    def test_rute(self):
        from demo_v29 import build
        with tempfile.TemporaryDirectory() as tmp:
            dest=Path(tmp)/'set'
            build(dest)
            js="""import {script,frames,fps,street} from './rute.mjs';
            import {readFileSync} from 'node:fs';
            const plan=script(JSON.parse(readFileSync('jalu.json')).scale);
            const byMode={};
            for(let f=0;f<frames;f++){
              const pose=plan.sample(f);
              if(pose.car&&!street.clear(pose.car.at))throw Error('Di luar jalan');
              byMode[pose.mode]=(byMode[pose.mode]??0)+1;
            }
            console.log(JSON.stringify([frames/fps,byMode,plan.check()]));"""
            report=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=dest))
            self.assertEqual(report,[11,{'bed':48,'walk':72,'stairs':48,'ride':96},[]])

    @unittest.skipUnless(os.getenv('QC_CHROMIUM'),'Atur QC_CHROMIUM untuk uji WebGL')
    def test_luring(self):
        from demo_v29 import pack
        from playwright.sync_api import sync_playwright
        with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
            path=Path(tmp)/'film.html'
            pack(path)
            browser=pw.chromium.launch(executable_path=os.environ['QC_CHROMIUM'],
                args=['--enable-webgl','--enable-unsafe-swiftshader'])
            try:
                p=browser.new_page(viewport={'width':480,'height':430},has_touch=True)
                p.set_default_timeout(65000)
                errors=[]
                p.on('pageerror',lambda e:errors.append(str(e)[:200]))
                p.on('request',lambda r:errors.append(r.url[:100]) if r.url.startswith('http') else None)
                p.context.set_offline(True)
                p.set_content(path.read_text(encoding='utf8'))
                p.wait_for_function('window.isReady===true')
                p.evaluate('window.setAnimationTime(6)')
                first=p.locator('canvas').screenshot()
                a=p.evaluate('window.audit()')
                self.assertEqual(a['issues'],[])
                self.assertEqual(a['blocked'],0)
                self.assertLess(max(a[k] for k in ['stairError','gripError','wheelError']),1e-6)
                self.assertGreater(len(a['route']),2)
                p.tap('#room')
                p.tap('[data-part=doorOpen]')
                self.assertTrue(p.locator('[data-part=doorOpen]').evaluate("e=>e.classList.contains('selected')"))
                p.tap('#drive')
                p.keyboard.down('ArrowUp')
                p.wait_for_function("/[1-9]\\d* km/.test(document.querySelector('#status').textContent)")
                p.keyboard.up('ArrowUp')
                p.tap('#reset')
                p.wait_for_function("document.querySelector('#status').textContent.endsWith(' 0 km/jam')")
                p.evaluate('window.setAnimationTime(6)')
                self.assertEqual(first,p.locator('canvas').screenshot())
                self.assertEqual(errors,[])
            finally:
                browser.close()
