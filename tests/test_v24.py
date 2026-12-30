import copy
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
for name in ('auto-qc','auto-fix','render-optimizer'):
    sys.path.insert(0,str(ROOT/'skills'/name/'scripts'))
from audit24 import inspect,validate
from koreksi import repair
from cache24 import fingerprint,key,save,slot,valid
from gambar import spans,scan_video


class Audit(unittest.TestCase):
    def setUp(self):
        self.plan={'frames':3,'fps':24,'margin':[.1,.1,.1,.1],
                   'shots':[{'id':'A','start':0,'end':2,'focus':['Jalu']},
                            {'id':'B','start':2,'end':3,'focus':['Jalu']}]}
        self.rows=[dict(frame=i,fokus=['Jalu'],kotak={'Jalu':[.2,.2,.8,.8]},tembus=[]) for i in range(3)]

    def test_timeline(self):
        validate(json.loads((ROOT/'examples/v24/shot.json').read_text()))
        for change in ({'id':'A'},{'start':1},{'start':3},{'end':4},{'bottom':-1},
                       {'zoom':float('nan')},{'focus':[]}):
            p=copy.deepcopy(self.plan)
            p['shots'][1].update(change)
            with self.assertRaises(ValueError):
                validate(p)
        with self.assertRaises(ValueError):
            inspect(self.plan,self.rows[:2])
        self.rows[0]['frame']=1
        with self.assertRaises(ValueError):
            inspect(self.plan,self.rows)

    def test_perbaikan_konsisten_per_shot(self):
        self.rows[0]['kotak']['Jalu']=[.1,.1,.9,.9]
        self.rows[1]['kotak']['Jalu']=[-.03,.12,.84,.91]
        self.rows[1]['fokus'].append('subtitle')
        self.rows[1]['kotak']['subtitle']=[.2,.8,.8,.95]
        initial=copy.deepcopy(self.plan)
        before=inspect(self.plan,self.rows)
        self.assertEqual(before['failed'],2)
        self.assertEqual(len(before['issues']),3)
        fixed,edits=repair(self.plan,before)
        self.assertEqual(self.plan,initial)
        self.assertEqual(fixed['shots'][1],self.plan['shots'][1])
        self.assertEqual(len(edits),1)
        settings=fixed['shots'][0]
        for row in self.rows[:2]:
            row['kotak']['Jalu']=[.5+(v-.5)*settings['zoom'] for v in row['kotak']['Jalu']]
        self.rows[1]['kotak']['subtitle'][3]-=settings['bottom']-.06
        after=inspect(fixed,self.rows)
        self.assertEqual(after['failed'],0)
        self.assertEqual(repair(fixed,after),(fixed,[]))

    def test_hilang_dan_tembus_tidak_ditutup_koreksi(self):
        self.rows[0]['fokus']=[]
        self.rows[1]['kotak'].clear()
        self.rows[2]['tembus']=[{'a':'Jalu','b':'pintu'}]
        report=inspect(self.plan,self.rows)
        self.assertEqual([e['kind'] for e in report['issues']],['hilang','hilang','tembus'])
        self.assertEqual(repair(self.plan,report),(self.plan,[]))

    def test_koordinat_rusak_dan_perubahan_berlebihan(self):
        self.rows[1]['kotak']['Jalu'][0]=-5
        self.assertEqual(repair(self.plan,inspect(self.plan,self.rows)),(self.plan,[]))
        self.rows[1]['kotak']['Jalu'][0]=float('nan')
        with self.assertRaises(ValueError):
            inspect(self.plan,self.rows)

    def test_hitam_dan_diam(self):
        report=spans([b'XX',b'XX',b'XX',b'YY',b'\0\0',b'\0\0',b'ZZ',b'ZZ',b'ZZ'],3)
        self.assertEqual(report['review'],[dict(kind='diam',start=0,end=3),
                                          dict(kind='hitam',start=4,end=6),
                                          dict(kind='diam',start=6,end=9)])
        with self.assertRaises(ValueError):
            spans([],3)

    @unittest.skipUnless(shutil.which('ffmpeg'),'Perlu FFmpeg')
    def test_deteksi_video_hitam_riil(self):
        with tempfile.TemporaryDirectory() as folder:
            video=Path(folder)/'black.mkv'
            subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','color=black:s=96x54:r=6:d=1',
                            '-c:v','ffv1',str(video)],check=True)
            self.assertEqual(scan_video(video,3),dict(frames=6,review=[dict(kind='hitam',start=0,end=6)]))

    def test_cache_hanya_mengganti_shot_terkait(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)/'source'
            root.mkdir()
            asset=root/'a.mjs'
            asset.write_text('1')
            scene=fingerprint(root)
            def slots(shots):
                return [slot(Path(tmp),scene,s,f) for s in shots for f in range(s['start'],s['end'])]
            first=slots(self.plan['shots'])
            for p in first:
                save(p,b'contoh')
            self.assertTrue(all(valid(p) for p in first))
            self.plan['shots'][1]['zoom']=.83
            second=slots(self.plan['shots'])
            self.assertEqual([valid(p) for p in second],[True,True,False])
            first[0].write_bytes(b'putus')
            self.assertFalse(valid(first[0]))
            self.assertTrue(valid(first[1]))
            asset.write_text('2')
            self.assertNotEqual(scene,fingerprint(root))
            self.assertNotEqual(key([scene,640,360]),key([scene,1280,720]))


class Browser(unittest.TestCase):
    def test_ekspor_sebagian(self):
        import os
        browser=os.environ.get('QC_CHROMIUM')
        if not browser:
            self.skipTest('Atur QC_CHROMIUM untuk integrasi Playwright')
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder)
            scene=root/'scene'
            scene.mkdir()
            (scene/'index.html').write_text("""<!doctype html><link rel="icon" href="data:,">
            <body><script>
            window.animationInfo={fps:6,frames:6,width:160,height:90};
            window.qcFrame=(frame,s,paint)=>{
              const d=.44*(s.zoom??1);
              if(paint){
                document.body.style.background='rgb('+Math.round(300*d)+',90,'+frame*35+')';
                return frame;
              }
              return {frame,fokus:['x'],kotak:{x:[.5-d,.25,.5+d,.75]},tembus:[]};
            };
            window.isReady=true;
            </script>""",encoding='utf8')
            cfg={'fps':6,'frames':6,'margin':[.1]*4,'shots':[
                dict(id='satu',start=0,end=4,focus=['x']),
                dict(id='dua',start=4,end=6,focus=['x'],zoom=.8)]}
            plan=root/'scene.json'
            cache=root/'cache'
            def call(name,*flags,status=0):
                plan.write_text(json.dumps(cfg))
                dest=root/name
                p=subprocess.run([sys.executable,str(ROOT/'tools/qc_v24.py'),str(scene),
                     '--plan',str(plan),'--browser',browser,'--size','160x90','--cache',str(cache),
                     '--out',str(dest),'--silent','--render',*flags],capture_output=True,text=True)
                self.assertEqual(p.returncode,status,p.stderr)
                self.assertEqual((dest/'film.mp4').exists(),status==0)
                if status==0:
                    return json.loads((dest/'render.json').read_text())['rendered']
            call('gagal',status=2)
            self.assertEqual(call('a','--fix'),6)
            cfg=json.loads((root/'a/shot.json').read_text())
            cfg['shots'][1]['zoom']=.79
            self.assertEqual(call('b'),2)
            next(cache.rglob('00000002.png')).write_bytes(b'putus')
            self.assertEqual(call('c'),1)
            self.assertEqual((root/'b/film.mp4').read_bytes(),(root/'c/film.mp4').read_bytes())
