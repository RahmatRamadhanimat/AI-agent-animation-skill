"""Uji fitur opsional. Jalankan dari akar repo dengan Chromium Playwright."""
import os
import shutil
import subprocess
from pathlib import Path
import sys
import tempfile
import unittest

STUDIO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(STUDIO))
from install import build


class Studio(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name)/'Rex.html'
        build(self.path)

    def test_kemas(self):
        page = self.path.read_text(encoding='utf8')
        self.assertIn('data:text/javascript;base64,', page)
        self.assertIn('Vanilagy', page)
        self.assertNotIn('src="adegan.mjs"', page)
        with self.assertRaises(FileExistsError):
            build(self.path)

    @unittest.skipUnless(shutil.which('ffprobe'), 'Perlu ffprobe untuk memeriksa paket MP4')
    def test_waktu_audio_mp4(self):
        """Mencegah dua paket Opus memakai waktu yang sama di sekitar 4,5 detik."""
        from playwright.sync_api import sync_playwright
        from qc_v24 import serve
        with serve(self.path.parent) as base, sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl', '--enable-unsafe-swiftshader'])
            p = b.new_page()
            p.goto(base+'/'+self.path.name)
            p.wait_for_function('window.isReady===true', timeout=60000)
            if not p.evaluate('''async()=>!!window.AudioEncoder && !!window.VideoEncoder &&
                    (await VideoEncoder.isConfigSupported({codec:'avc1.42001f',
                       width:512,height:288,bitrate:884736,framerate:24})).supported'''):
                self.skipTest('WebCodecs H.264 tidak tersedia')
            # Pakai audio lengkap dan gambar sederhana agar uji muxer cepat.
            with p.expect_download() as download:
                p.evaluate("""async()=>{
                    const {mp4,download}=await import('gang/media.mjs');
                    const canvas=document.createElement('canvas');
                    canvas.width=512;canvas.height=288;
                    const ctx=canvas.getContext('2d');
                    const data=new Float32Array(Uint8Array.from(atob(studio.sound()),c=>c.charCodeAt(0)).buffer);
                    const blob=await mp4(canvas,f=>ctx.fillText(''+f,10,10),data,()=>{},()=>false);
                    download(blob,'test.mp4');
                }""")
            dest=self.path.with_suffix('.mp4')
            download.value.save_as(dest)
            b.close()
        pts = subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0',
            '-show_entries','packet=pts_time','-of','csv=p=0',str(dest)], text=True)
        times = [float(t.split(',')[0]) for t in pts.splitlines() if t.strip()]
        self.assertGreater(len(times),300)
        self.assertTrue(all(b > a for a,b in zip(times,times[1:])))
        self.assertAlmostEqual(times[-1],7.5,delta=.04)

    def test_editor(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page()
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:180]))
            p.on('request', lambda r: errors.append(r.url[:100]) if r.url.startswith('http') else None)
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady===true', timeout=60000)
            self.assertEqual(p.evaluate('studio.qc()'), [])
            self.assertEqual(p.evaluate('atob(studio.sound()).length'), 180*8000)
            self.assertTrue(p.evaluate('''()=>{
                const a=studio.frame(25), b=studio.frame(120);
                return a.length>5000 && a!==b && a===studio.frame(25)
            }'''))
            p.evaluate('setAnimationTime(2)')
            p.select_option('#action','sapa')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].f'),48)
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys.length'),1)
            p.click('#redo')
            p.click('#cut')
            self.assertEqual(p.evaluate('studio.project().shots[2].f'),48)
            p.click('#add')
            p.click('#add-pot')
            p.click('#add')
            p.click('#actor1')
            p.select_option('#style','bun')
            p.click('#line')
            self.assertIn('tanpa rekaman',p.evaluate('studio.qc().join(" ")'))
            p.click('[data-tab=mix]')
            p.select_option('#set','Lapangan')
            p.select_option('#look','Malam')
            p.click('#skills')
            self.assertEqual(p.locator('#library a').count(),46)
            p.click('#close')
            original=p.evaluate('JSON.stringify(studio.project())')
            with p.expect_download() as file:
                p.click('#save')
            path=self.path.with_suffix('.json')
            file.value.save_as(path)
            p.click('#new')
            p.click('#yes')
            p.wait_for_function('!studio.project().objects.length')
            with p.expect_file_chooser() as picker:
                p.click('#open')
            picker.value.set_files(str(path))
            p.wait_for_function('studio.project().objects.length===7')
            self.assertTrue(p.evaluate('s=>JSON.stringify(studio.project())===s', original))
            self.assertTrue(p.evaluate('''async()=>{
                const saved=studio.project();
                for(const invalid of [{fps:30},{shots:[]},{objects:[{...saved.objects[2],actor:{}}]}]){
                    try{await studio.load({...saved,...invalid});return false}catch{}
                }
                return JSON.stringify(saved)===JSON.stringify(studio.project());
            }'''))
            self.assertEqual(errors,[])
            b.close()


if __name__ == '__main__':
    unittest.main()
