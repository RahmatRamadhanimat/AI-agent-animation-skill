"""Verifikasi kemasan dan penggunaan ulang set pada Chromium tanpa internet."""
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))


@unittest.skipUnless(shutil.which('node'),'Perlu Node')
class Assets(unittest.TestCase):
    def test_lock_lintas_episode(self):
        from demo_v27 import build, SOURCE
        with tempfile.TemporaryDirectory() as tmp:
            a,b,failed=[Path(tmp)/n for n in ('awal','lanjut','gagal')]
            build(a)
            with self.assertRaises(FileExistsError):
                build(a)
            new=json.loads((SOURCE/'gang.json').read_text())
            next(x for x in new['items'] if x['id']=='pembeli')['outfit']='senja'
            changed=Path(tmp)/'episode.json'
            changed.write_text(json.dumps(new))
            lock=a/'aset.lock.json'
            build(b,changed,lock)
            self.assertNotEqual((a/'inventaris.json').read_bytes(),(b/'inventaris.json').read_bytes())
            self.assertEqual(lock.read_bytes(),(b/'aset.lock.json').read_bytes())
            hashes=json.loads(lock.read_text())
            hashes['model.mjs']='0'*64
            lock.write_text(json.dumps(hashes))
            with self.assertRaisesRegex(ValueError,'model.mjs'):
                build(failed,changed,lock)
            self.assertFalse(failed.exists())

    @unittest.skipUnless(os.getenv('QC_CHROMIUM'),'Atur QC_CHROMIUM untuk uji WebGL')
    def test_tur_dan_galeri_luring(self):
        from galeri_v27 import pack
        from playwright.sync_api import sync_playwright
        with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
            out=Path(tmp)/'galeri.html'
            pack(out)
            with self.assertRaises(FileExistsError):
                pack(out)
            browser=pw.chromium.launch(executable_path=os.environ['QC_CHROMIUM'],
                args=['--enable-webgl','--enable-unsafe-swiftshader'])
            try:
                p=browser.new_page(viewport={'width':384,'height':360})
                errors=[]
                p.on('pageerror',lambda err:errors.append(str(err)[:200]))
                p.on('request',lambda r:errors.append(r.url[:200]) if r.url.startswith('http') else None)
                p.context.set_offline(True)
                p.set_content(out.read_text(encoding='utf8'))
                p.wait_for_function('window.isReady===true',timeout=45000)
                self.assertEqual(p.evaluate('window.auditTour()'),{'frames':192,'report':[]})
                p.evaluate('window.setAnimationTime(6.9)')
                first=p.locator('canvas').screenshot()
                ids=p.locator('option').evaluate_all('list=>list.map(x=>x.value).filter(Boolean)')
                self.assertEqual(len(ids),20)
                for asset in ids:
                    pack_data=p.evaluate('id=>{window.showAsset(id);return window.audit()}',asset)
                    self.assertEqual(len(pack_data['boxes']),1,asset)
                p.evaluate("window.showAsset('');window.setAnimationTime(6.9)")
                self.assertEqual(first,p.locator('canvas').screenshot())
                self.assertFalse(errors,errors)
            finally:
                browser.close()
